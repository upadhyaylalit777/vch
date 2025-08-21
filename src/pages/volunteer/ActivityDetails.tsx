import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSupabase } from '@/hooks/useSupabase';
import { useAuth } from '@/contexts/AuthContext';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { ApiError } from '@/components/ui/error-message';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Calendar, MapPin, Clock, Users, CheckCircle, ArrowLeft } from 'lucide-react';

interface Activity {
  id: string;
  title: string;
  description: string;
  location: string;
  start_date: string;
  end_date: string;
  category_id: string;
  author_id: string;
  created_at: string;
  categories: { name: string };
  users: { full_name: string };
}

interface Registration {
  id: string;
  activity_id: string;
  volunteer_id: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  created_at: string;
}

export default function ActivityDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { userProfile } = useAuth();
  const { fetchOne, loading: activityLoading, error: activityError } = useSupabase<Activity>();
  const { 
    fetchData: fetchRegistrations, 
    insert: createRegistration,
    remove: cancelRegistration,
    loading: registrationLoading, 
    error: registrationError 
  } = useSupabase<Registration>();
  
  const [activity, setActivity] = useState<Activity | null>(null);
  const [registration, setRegistration] = useState<Registration | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      loadActivity(id);
      if (userProfile) {
        checkRegistrationStatus(id, userProfile.id);
      }
    }
  }, [id, userProfile]);

  const loadActivity = async (activityId: string) => {
    const { data } = await fetchOne('activities', activityId, {
      relationships: ['categories', 'users']
    });
    
    if (data) {
      setActivity(data);
    }
  };

  const checkRegistrationStatus = async (activityId: string, userId: string) => {
    const { data } = await fetchRegistrations('registrations', {
      filters: [
        { column: 'activity_id', value: activityId },
        { column: 'volunteer_id', value: userId }
      ]
    });
    
    if (data && data.length > 0) {
      setRegistration(data[0]);
    }
  };

  const handleRegister = async () => {
    if (!userProfile || !activity) return;
    
    try {
      const { data, error } = await createRegistration('registrations', {
        activity_id: activity.id,
        volunteer_id: userProfile.id,
        status: 'PENDING'
      });
      
      if (error) throw error;
      
      if (data) {
        setRegistration(data);
        setSuccess('You have successfully registered for this activity!');
      }
    } catch (error) {
      console.error('Error registering for activity:', error);
    }
  };

  const handleCancelRegistration = async () => {
    if (!registration) return;
    
    try {
      const { error } = await cancelRegistration('registrations', registration.id);
      
      if (error) throw error;
      
      setRegistration(null);
      setSuccess('Your registration has been cancelled.');
      
      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(null), 3000);
    } catch (error) {
      console.error('Error cancelling registration:', error);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  const goBack = () => {
    navigate(-1);
  };

  if (activityLoading) {
    return <LoadingSpinner fullScreen text="Loading activity details..." />;
  }

  if (!activity) {
    return (
      <div className="container mx-auto py-8 px-4">
        <ApiError error={activityError} />
        <div className="text-center py-12">
          <p className="text-xl text-gray-500">Activity not found</p>
          <Button onClick={goBack} className="mt-4">
            <ArrowLeft className="mr-2 h-4 w-4" /> Go Back
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <Button variant="ghost" onClick={goBack} className="mb-6">
        <ArrowLeft className="mr-2 h-4 w-4" /> Back to Activities
      </Button>
      
      <ApiError error={activityError || registrationError} />
      
      {success && (
        <Alert className="mb-6 bg-green-50 border-green-200">
          <AlertDescription className="text-green-800">
            {success}
          </AlertDescription>
        </Alert>
      )}
      
      <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
        <div className="p-6">
          <div className="flex items-center mb-4">
            <span className="inline-block px-3 py-1 text-sm font-semibold rounded-full bg-primary/10 text-primary">
              {activity.categories?.name || 'General'}
            </span>
          </div>
          
          <h1 className="text-3xl font-bold mb-4">{activity.title}</h1>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <div className="flex items-center">
              <MapPin className="mr-3 text-gray-400" />
              <div>
                <p className="text-sm text-gray-500">Location</p>
                <p className="font-medium">{activity.location}</p>
              </div>
            </div>
            
            <div className="flex items-center">
              <Calendar className="mr-3 text-gray-400" />
              <div>
                <p className="text-sm text-gray-500">Date</p>
                <p className="font-medium">{formatDate(activity.start_date)}</p>
              </div>
            </div>
            
            <div className="flex items-center">
              <Users className="mr-3 text-gray-400" />
              <div>
                <p className="text-sm text-gray-500">Organized by</p>
                <p className="font-medium">{activity.users?.full_name || 'Unknown NGO'}</p>
              </div>
            </div>
          </div>
          
          <div className="prose max-w-none mb-8">
            <h3 className="text-xl font-semibold mb-2">About this activity</h3>
            <p>{activity.description}</p>
          </div>
          
          <div className="border-t pt-6">
            {registration ? (
              <div className="flex flex-col sm:flex-row items-center justify-between">
                <div className="flex items-center mb-4 sm:mb-0">
                  <CheckCircle className="text-green-500 mr-2" />
                  <span className="font-medium">
                    {registration.status === 'PENDING' && 'Registration pending approval'}
                    {registration.status === 'APPROVED' && 'Registration approved'}
                    {registration.status === 'REJECTED' && 'Registration rejected'}
                  </span>
                </div>
                
                <Button 
                  variant="outline" 
                  onClick={handleCancelRegistration}
                  disabled={registrationLoading}
                >
                  {registrationLoading ? 'Processing...' : 'Cancel Registration'}
                </Button>
              </div>
            ) : (
              <Button 
                onClick={handleRegister} 
                disabled={registrationLoading}
                className="w-full sm:w-auto"
              >
                {registrationLoading ? 'Processing...' : 'Register Now'}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}