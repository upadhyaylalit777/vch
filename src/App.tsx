import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Index from "./pages/Index";
import ActivityDetails from "./pages/ActivityDetails";
import UserProfile from "./pages/UserProfile";
// Volunteer pages
import VolunteerDashboard from "./pages/volunteer/VolunteerDashboard";
import VolunteerActivityDetails from "./pages/volunteer/ActivityDetails";
import MyRegistrations from "./pages/volunteer/MyRegistrations";
// NGO pages
import NgoDashboard from "./pages/ngo/NgoDashboard";
import ActivityForm from "./pages/ngo/ActivityForm";
import ManageRegistrations from "./pages/ngo/ManageRegistrations";

import { Authentication } from "./pages/Authentication";
import NotFound from "./pages/NotFound";
import { AuthProvider, useAuth } from "./contexts/AuthContext";

const queryClient = new QueryClient();

// Protected route component
interface ProtectedRouteProps {
  element: React.ReactNode;
  requiredRole?: 'VOLUNTEER' | 'NGO' | 'ADMIN';
}

const ProtectedRoute = ({ element, requiredRole }: ProtectedRouteProps) => {
  const { isAuthenticated, user, loading } = useAuth();
  
  // Show loading state while checking authentication
  if (loading) {
    return <div className="flex items-center justify-center h-screen">Loading...</div>;
  }
  
  // If not authenticated, redirect to login
  if (!isAuthenticated) {
    return <Navigate to="/auth" replace />;
  }
  
  // If role is required and user doesn't have it, redirect to appropriate dashboard
  if (requiredRole && user?.role !== requiredRole) {
    if (user?.role === 'VOLUNTEER') {
      return <Navigate to="/volunteer-dashboard" replace />;
    } else if (user?.role === 'NGO') {
      return <Navigate to="/ngo-dashboard" replace />;
    } else {
      return <Navigate to="/admin-dashboard" replace />;
    }
  }
  
  // If authenticated and has required role (or no role required), render the element
  return <>{element}</>;
};

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<Index />} />
      <Route path="/activity/:id" element={<ActivityDetails />} />
      <Route path="/auth" element={<Authentication />} />
      
      {/* Protected routes */}
      <Route path="/profile" element={<ProtectedRoute element={<UserProfile />} />} />
      {/* Volunteer routes */}
      <Route path="/volunteer/dashboard" element={<ProtectedRoute element={<VolunteerDashboard />} requiredRole="VOLUNTEER" />} />
      <Route path="/volunteer/activity/:id" element={<ProtectedRoute element={<VolunteerActivityDetails />} requiredRole="VOLUNTEER" />} />
      <Route path="/volunteer/registrations" element={<ProtectedRoute element={<MyRegistrations />} requiredRole="VOLUNTEER" />} />
      
      {/* NGO routes */}
      <Route path="/ngo/dashboard" element={<ProtectedRoute element={<NgoDashboard />} requiredRole="NGO" />} />
      <Route path="/ngo/activity/create" element={<ProtectedRoute element={<ActivityForm />} requiredRole="NGO" />} />
      <Route path="/ngo/activity/edit/:id" element={<ProtectedRoute element={<ActivityForm />} requiredRole="NGO" />} />
      <Route path="/ngo/activity/:id/registrations" element={<ProtectedRoute element={<ManageRegistrations />} requiredRole="NGO" />} />
      <Route path="/admin-dashboard" element={<ProtectedRoute element={<div>Admin Dashboard</div>} requiredRole="ADMIN" />} />
      
      {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
