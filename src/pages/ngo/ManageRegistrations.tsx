import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSupabase } from '@/hooks/useSupabase';
import { useAuth } from '@/contexts/AuthContext';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { ApiError } from '@/components/ui/error-message';
import { Button } from '@/components/ui/button';
import { ArrowLeft, CheckCircle, XCircle, Clock } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface Activity {
  id: string;
  title: string;
  description: string;
  location: string;
  start_date: string;
  end_date: string;
  author_id: string;
}

interface Registration {
  id: string;
  activity_id: string;
  volunteer_id: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  created_at: string;
  users: {
    id: string;
    full_name: string;
    email: string;
  };
}

export default function ManageRegistrations() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { userProfile } = useAuth();
  
  const { 
    fetchOne, 
    fetchData, 
    update,
    loading, 
    error, 
    setError 
  } = useSupabase();
  
  const [activity, setActivity] = useState<Activity | null>(null);
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      loadActivity();
      loadRegistrations();
    }
  }, [id]);

  const loadActivity = async () => {
    if (!id) return;
    
    const { data, error } = await fetchOne<Activity>('activities', id);
    
    if (error) {
      setError(error);
      return;
    }
    
    if (data) {
      // Verify that the current user is the author of this activity
      if (data.author_id !== userProfile?.id) {
        setError({ message: 'You do not have permission to manage registrations for this activity' });
        setTimeout(() => navigate('/ngo/dashboard'), 2000);
        return;
      }
      
      setActivity(data);
    }
  };

  const loadRegistrations = async () => {
    if (!id) return;
    
    const { data, error } = await fetchData<Registration>('registrations', {
      filters: [{ column: 'activity_id', value: id }],
      relationships: ['users(id,full_name,email)'],
      order: { column: 'created_at', ascending: false }
    });
    
    if (error) {
      setError(error);
      return;
    }
    
    if (data) {
      setRegistrations(data);
    }
  };

  const handleUpdateStatus = async (registrationId: string, newStatus: 'APPROVED' | 'REJECTED' | 'PENDING') => {
    setUpdatingId(registrationId);
    setSuccess(null);
    setError(null);
    
    try {
      const { error } = await update('registrations', registrationId, { status: newStatus });
      
      if (error) throw error;
      
      // Update local state
      setRegistrations(prev => 
        prev.map(reg => 
          reg.id === registrationId ? { ...reg, status: newStatus } : reg
        )
      );
      
      setSuccess(`Registration status updated to ${newStatus.toLowerCase()}`);
      
      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      console.error('Error updating registration status:', err);
      setError({ message: 'Failed to update registration status. Please try again.' });
    } finally {
      setUpdatingId(null);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'APPROVED':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
            <CheckCircle className="w-3 h-3 mr-1" /> Approved
          </span>
        );
      case 'REJECTED':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
            <XCircle className="w-3 h-3 mr-1" /> Rejected
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
            <Clock className="w-3 h-3 mr-1" /> Pending
          </span>
        );
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading && !activity) {
    return <LoadingSpinner fullScreen text="Loading registrations..." />;
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <Button 
        variant="outline" 
        onClick={() => navigate('/ngo/dashboard')} 
        className="mb-6"
      >
        <ArrowLeft className="mr-2 h-4 w-4" /> Back to Dashboard
      </Button>
      
      {activity && (
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">{activity.title}</h1>
          <p className="text-gray-600">Manage volunteer registrations for this activity</p>
        </div>
      )}
      
      {error && <ApiError error={error} className="mb-6" />}
      
      {success && (
        <Alert className="mb-6 bg-green-50 border-green-200">
          <AlertDescription className="text-green-800">{success}</AlertDescription>
        </Alert>
      )}
      
      {registrations.length > 0 ? (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Volunteer
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Registration Date
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {registrations.map(registration => (
                  <tr key={registration.id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex flex-col">
                        <div className="text-sm font-medium text-gray-900">
                          {registration.users?.full_name || 'Unknown Volunteer'}
                        </div>
                        <div className="text-sm text-gray-500">
                          {registration.users?.email || 'No email'}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatDate(registration.created_at)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(registration.status)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        <Button
                          size="sm"
                          variant={registration.status === 'APPROVED' ? 'default' : 'outline'}
                          className={registration.status === 'APPROVED' ? '' : 'text-green-600 hover:text-green-700'}
                          onClick={() => handleUpdateStatus(registration.id, 'APPROVED')}
                          disabled={updatingId === registration.id || registration.status === 'APPROVED'}
                        >
                          Approve
                        </Button>
                        
                        <Button
                          size="sm"
                          variant={registration.status === 'REJECTED' ? 'default' : 'outline'}
                          className={registration.status === 'REJECTED' ? '' : 'text-red-600 hover:text-red-700'}
                          onClick={() => handleUpdateStatus(registration.id, 'REJECTED')}
                          disabled={updatingId === registration.id || registration.status === 'REJECTED'}
                        >
                          Reject
                        </Button>
                        
                        {registration.status !== 'PENDING' && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleUpdateStatus(registration.id, 'PENDING')}
                            disabled={updatingId === registration.id}
                          >
                            Reset to Pending
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="text-center py-12 bg-gray-50 rounded-lg border">
          <p className="text-xl text-gray-500">No registrations yet</p>
          <p className="text-gray-400 mt-2">When volunteers register for this activity, they will appear here</p>
        </div>
      )}
    </div>
  );
}