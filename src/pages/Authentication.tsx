import { useState, FormEvent, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Logo } from "@/components/Logo";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Mail, Lock, User, Building2, ShieldCheck, AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useAuth, UserRole } from "@/contexts/AuthContext";

export const Authentication = () => {
  const navigate = useNavigate();
  const { signIn, signUp, isAuthenticated, user, session, userProfile } = useAuth();
  const [activeTab, setActiveTab] = useState("login");
  const [loginRole, setLoginRole] = useState<UserRole | null>(null);
  
  // Form state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState<UserRole>("VOLUNTEER");
  
  // UI state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  
  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated && userProfile) {
      // Redirect based on user role
      if (userProfile.role === 'VOLUNTEER') {
        navigate('/volunteer/dashboard');
      } else if (userProfile.role === 'NGO') {
        navigate('/ngo/dashboard');
      } else if (userProfile.role === 'ADMIN') {
        navigate('/admin-dashboard');
      }
    }
  }, [isAuthenticated, userProfile, navigate]);

  const handleTabChange = (value: string) => {
    setActiveTab(value);
    setLoginRole(null); // Reset role selection when switching tabs
    setError(null);
    setSuccess(null);
  };
  
  const handleRoleSelect = (role: UserRole) => {
    setLoginRole(role);
    setError(null);
  };
  
  const handleBackToRoles = () => {
    setLoginRole(null);
    setError(null);
  };
  
  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    
    // Validate that a role is selected
    if (!loginRole) {
      setError('Please select your account type');
      return;
    }
    
    // Validate form fields
    if (!email || !password) {
      setError('Email and password are required');
      return;
    }
    
    setLoading(true);
    
    try {      
      // Sign in using AuthContext
      const { error } = await signIn(email, password);
      
      if (error) {
        throw error;
      }
      
      // Note: Redirection is handled by the useEffect above when isAuthenticated changes
    } catch (error: any) {
      setError(error.message || 'Failed to login. Please try again.');
    } finally {
      setLoading(false);
    }
  };
  
  const handleSignUp = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    
    // Validate form fields
    if (!fullName.trim()) {
      setError('Please enter your full name');
      return;
    }
    
    if (!email) {
      setError('Please enter your email');
      return;
    }
    
    if (password.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }
    
    setLoading(true);
    
    try {      
      // Sign up using AuthContext
      const { error } = await signUp(email, password, fullName, role);
      
      if (error) {
        throw error;
      }
      
      setSuccess('Account created successfully! Please check your email for verification.');
      setActiveTab('login');
      
      // Reset form fields
      setEmail('');
      setPassword('');
      setFullName('');
      setRole('VOLUNTEER');
    } catch (error: any) {
      setError(error.message || 'Failed to create account. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-slate-50">
      <div className="w-full max-w-md px-4 py-8">
        <div className="mb-8 flex justify-center">
          <Logo size="large" />
        </div>

        <Card>
          <CardContent className="pt-6">
            <Tabs 
              defaultValue="login" 
              value={activeTab} 
              onValueChange={handleTabChange}
              className="w-full"
            >
              <TabsList className="grid w-full grid-cols-2 mb-6">
                <TabsTrigger value="login">Login</TabsTrigger>
                <TabsTrigger value="signup">Sign Up</TabsTrigger>
              </TabsList>

              <TabsContent value="login" className="space-y-4">
                <h2 className="text-2xl font-bold text-center mb-6">Welcome Back!</h2>
                
                {loginRole === null ? (
                  <div className="space-y-6">
                    <p className="text-center text-muted-foreground">Select your account type to login</p>
                    
                    <div className="grid gap-4">
                      <Button 
                        variant="outline" 
                        className="flex items-center justify-start h-16 px-4 border-2" 
                        onClick={() => handleRoleSelect("VOLUNTEER")}
                      >
                        <User className="h-5 w-5 mr-3 text-primary" />
                        <div className="text-left">
                          <div className="font-medium">Volunteer</div>
                          <div className="text-xs text-muted-foreground">Login as a volunteer to find opportunities</div>
                        </div>
                      </Button>
                      
                      <Button 
                        variant="outline" 
                        className="flex items-center justify-start h-16 px-4 border-2" 
                        onClick={() => handleRoleSelect("NGO")}
                      >
                        <Building2 className="h-5 w-5 mr-3 text-primary" />
                        <div className="text-left">
                          <div className="font-medium">NGO</div>
                          <div className="text-xs text-muted-foreground">Login as an NGO to manage activities</div>
                        </div>
                      </Button>
                      
                      <Button 
                        variant="outline" 
                        className="flex items-center justify-start h-16 px-4 border-2" 
                        onClick={() => handleRoleSelect("ADMIN")}
                      >
                        <ShieldCheck className="h-5 w-5 mr-3 text-primary" />
                        <div className="text-left">
                          <div className="font-medium">Admin</div>
                          <div className="text-xs text-muted-foreground">Login as an administrator</div>
                        </div>
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="flex items-center mb-4">
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="p-0 h-auto" 
                        onClick={handleBackToRoles}
                      >
                        ← Back
                      </Button>
                      <div className="ml-auto font-medium">
                        {loginRole === "VOLUNTEER" && "Volunteer Login"}
                        {loginRole === "NGO" && "NGO Login"}
                        {loginRole === "ADMIN" && "Admin Login"}
                      </div>
                    </div>
                    
                    {error && (
                      <Alert variant="destructive" className="py-2">
                        <AlertCircle className="h-4 w-4" />
                        <AlertDescription>{error}</AlertDescription>
                      </Alert>
                    )}
                    
                    <form onSubmit={handleLogin}>
                      <div className="space-y-4">
                        <div className="relative">
                          <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                          <Input 
                            type="email" 
                            placeholder="Email" 
                            className="pl-10" 
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                          />
                        </div>
                        
                        <div className="relative">
                          <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                          <Input 
                            type="password" 
                            placeholder="Password" 
                            className="pl-10" 
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                          />
                        </div>
                        
                        <div className="flex justify-end">
                          <Link 
                            to="#" 
                            className="text-sm text-primary hover:underline"
                            onClick={() => alert('Password reset functionality will be implemented soon.')}
                          >
                            Forgot Password?
                          </Link>
                        </div>
                        
                        <Button 
                          type="submit"
                          className="w-full bg-orange-500 hover:bg-orange-600" 
                          size="lg"
                          disabled={loading}
                        >
                          {loading ? "Logging in..." : "Login"}
                        </Button>
                      </div>
                    </form>
                  </div>
                )}
                
                <div className="text-center text-sm mt-6">
                  Don't have an account?{" "}
                  <button 
                    onClick={() => handleTabChange("signup")} 
                    className="text-primary hover:underline"
                  >
                    Sign Up
                  </button>
                </div>
              </TabsContent>

              <TabsContent value="signup" className="space-y-4">
                <h2 className="text-2xl font-bold text-center mb-6">Create Your Account</h2>
                
                {success && (
                  <Alert className="py-2 bg-green-50 border-green-200 text-green-800">
                    <AlertDescription>{success}</AlertDescription>
                  </Alert>
                )}
                
                {error && (
                  <Alert variant="destructive" className="py-2">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}
                
                <form onSubmit={handleSignUp}>
                  <div className="space-y-4">
                    <div className="relative">
                      <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input 
                        type="text" 
                        placeholder="Full Name" 
                        className="pl-10" 
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        required
                      />
                    </div>
                    
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input 
                        type="email" 
                        placeholder="Email" 
                        className="pl-10" 
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                      />
                    </div>
                    
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input 
                        type="password" 
                        placeholder="Password" 
                        className="pl-10" 
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        minLength={6}
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label className="text-base">I am a...</Label>
                      <RadioGroup 
                        value={role} 
                        onValueChange={(value) => setRole(value as UserRole)} 
                        className="flex flex-col space-y-2"
                      >
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="VOLUNTEER" id="volunteer" />
                          <Label htmlFor="volunteer">Volunteer</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="NGO" id="ngo" />
                          <Label htmlFor="ngo">Representative for an NGO</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="ADMIN" id="admin" />
                          <Label htmlFor="admin">Administrator</Label>
                        </div>
                      </RadioGroup>
                    </div>
                    
                    <Button 
                      type="submit"
                      className="w-full bg-orange-500 hover:bg-orange-600" 
                      size="lg"
                      disabled={loading}
                    >
                      {loading ? "Creating Account..." : "Create Account"}
                    </Button>
                  </div>
                </form>
                
                <div className="text-center text-sm mt-6">
                  Already have an account?{" "}
                  <button 
                    onClick={() => handleTabChange("login")} 
                    className="text-primary hover:underline"
                  >
                    Login
                  </button>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};