import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSupabase } from '@/hooks/useSupabase';
import { useAuth } from '@/contexts/AuthContext';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { ApiError } from '@/components/ui/error-message';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Calendar, MapPin, Clock, CheckCircle, XCircle, AlertCircle } from 'lucide-react';

interface Registration {
  id: string;
  activity_id: string;
  volunteer_id: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  created_at: string;
  activities: {
    id: string;
    title: string;
    description: string;
    location: string;
    start_date: string;
    end_date: string;
    categories: { name: string };
    users: { full_name: string };
  };
}

export default function MyRegistrations() {
  const navigate = useNavigate();
  const { userProfile } = useAuth();
  const { 
    fetchData, 
    remove: cancelRegistration,
    loading, 
    error 
  } = useSupabase<Registration>();
  
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [success, setSuccess] = useState<string | null>(null);
  const [processingId, setProcessingId] = useState<string | null>(null);

  useEffect(() => {
    if (userProfile) {
      loadRegistrations();
    }
  }, [userProfile]);

  const loadRegistrations = async () => {
    if (!userProfile) return;
    
    const { data } = await fetchData('registrations', {
      filters: [{ column: 'volunteer_id', value: userProfile.id }],
      relationships: ['activities(id,title,description,location,start_date,end_date,categories(name),users(full_name))'],
      order: { column: 'created_at', ascending: false }
    });
    
    if (data) {
      setRegistrations(data);
    }
  };

  const handleCancelRegistration = async (registrationId: string) => {
    setProcessingId(registrationId);
    
    try {
      const { error } = await cancelRegistration('registrations', registrationId);
      
      if (error) throw error;
      
      // Update the local state by removing the cancelled registration
      setRegistrations(prev => prev.filter(reg => reg.id !== registrationId));
      setSuccess('Registration cancelled successfully');
      
      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(null), 3000);
    } catch (error) {
      console.error('Error cancelling registration:', error);
    } finally {
      setProcessingId(null);
    }
  };

  const viewActivityDetails = (activityId: string) => {
    navigate(`/volunteer/activity/${activityId}`);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'APPROVED':
        return (
          <div className="flex items-center text-green-600 bg-green-50 px-3 py-1 rounded-full">
            <CheckCircle className="h-4 w-4 mr-1" />
            <span className="text-sm font-medium">Approved</span>
          </div>
        );
      case 'REJECTED':
        return (
          <div className="flex items-center text-red-600 bg-red-50 px-3 py-1 rounded-full">
            <XCircle className="h-4 w-4 mr-1" />
            <span className="text-sm font-medium">Rejected</span>
          </div>
        );
      default:
        return (
          <div className="flex items-center text-amber-600 bg-amber-50 px-3 py-1 rounded-full">
            <AlertCircle className="h-4 w-4 mr-1" />
            <span className="text-sm font-medium">Pending</span>
          </div>
        );
    }
  };

  if (loading && registrations.length === 0) {
    return <LoadingSpinner fullScreen text="Loading your registrations..." />;
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <h1 className="text-3xl font-bold mb-2">My Registrations</h1>
      <p className="text-gray-600 mb-8">Manage your activity registrations</p>
      
      <ApiError error={error} />
      
      {success && (
        <Alert className="mb-6 bg-green-50 border-green-200">
          <AlertDescription className="text-green-800">
            {success}
          </AlertDescription>
        </Alert>
      )}
      
      {registrations.length > 0 ? (
        <div className="space-y-6">
          {registrations.map(registration => (
            <div 
              key={registration.id} 
              className="bg-white rounded-lg shadow-sm border overflow-hidden"
            >
              <div className="p-6">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4">
                  <div className="mb-2 sm:mb-0">
                    <span className="inline-block px-2 py-1 text-xs font-semibold rounded-full bg-primary/10 text-primary mb-2">
                      {registration.activities.categories?.name || 'General'}
                    </span>
                    <h3 className="text-xl font-semibold">
                      {registration.activities.title}
                    </h3>
                  </div>
                  
                  {getStatusBadge(registration.status)}
                </div>
                
                <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                  {registration.activities.description}
                </p>
                
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
                  <div className="flex items-center">
                    <MapPin size={16} className="mr-2 text-gray-400" />
                    <span className="text-sm">{registration.activities.location}</span>
                  </div>
                  
                  <div className="flex items-center">
                    <Calendar size={16} className="mr-2 text-gray-400" />
                    <span className="text-sm">{formatDate(registration.activities.start_date)}</span>
                  </div>
                  
                  <div className="flex items-center">
                    <Clock size={16} className="mr-2 text-gray-400" />
                    <span className="text-sm">By {registration.activities.users?.full_name || 'Unknown NGO'}</span>
                  </div>
                </div>
                
                <div className="flex flex-col sm:flex-row gap-3">
                  <Button 
                    variant="outline" 
                    onClick={() => viewActivityDetails(registration.activities.id)}
                  >
                    View Details
                  </Button>
                  
                  <Button 
                    variant="destructive" 
                    onClick={() => handleCancelRegistration(registration.id)}
                    disabled={processingId === registration.id}
                  >
                    {processingId === registration.id ? 'Cancelling...' : 'Cancel Registration'}
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12 bg-gray-50 rounded-lg border">
          <p className="text-xl text-gray-500">You haven't registered for any activities yet</p>
          <p className="text-gray-400 mt-2 mb-6">Browse available activities and register to get started</p>
          <Button onClick={() => navigate('/volunteer')}>Browse Activities</Button>
        </div>
      )}
    </div>
  );
}