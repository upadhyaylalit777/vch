import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSupabase } from '@/hooks/useSupabase';
import { useAuth } from '@/contexts/AuthContext';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { ApiError } from '@/components/ui/error-message';
import { Button } from '@/components/ui/button';
import { PlusCircle, Edit, Trash2, Calendar, MapPin, Users } from 'lucide-react';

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
  _count?: { registrations: number };
}

export default function NgoDashboard() {
  const navigate = useNavigate();
  const { userProfile } = useAuth();
  const { 
    fetchData, 
    remove: deleteActivity,
    loading, 
    error 
  } = useSupabase<Activity>();
  
  const [activities, setActivities] = useState<Activity[]>([]);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    if (userProfile) {
      loadActivities();
    }
  }, [userProfile]);

  const loadActivities = async () => {
    if (!userProfile) return;
    
    const { data } = await fetchData('activities', {
      filters: [{ column: 'author_id', value: userProfile.id }],
      relationships: ['categories(name)'],
      order: { column: 'created_at', ascending: false }
    });
    
    if (data) {
      // For each activity, get the registration count
      const activitiesWithCounts = await Promise.all(data.map(async (activity) => {
        const { data: registrations } = await fetchData('registrations', {
          filters: [{ column: 'activity_id', value: activity.id }]
        });
        
        return {
          ...activity,
          _count: { registrations: registrations?.length || 0 }
        };
      }));
      
      setActivities(activitiesWithCounts);
    }
  };

  const handleCreateActivity = () => {
    navigate('/ngo/activity/create');
  };

  const handleEditActivity = (id: string) => {
    navigate(`/ngo/activity/edit/${id}`);
  };

  const handleDeleteActivity = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this activity? This action cannot be undone.')) {
      setDeletingId(id);
      
      try {
        const { error } = await deleteActivity('activities', id);
        
        if (error) throw error;
        
        // Update the local state by removing the deleted activity
        setActivities(prev => prev.filter(activity => activity.id !== id));
      } catch (error) {
        console.error('Error deleting activity:', error);
      } finally {
        setDeletingId(null);
      }
    }
  };

  const handleViewRegistrations = (id: string) => {
    navigate(`/ngo/activity/${id}/registrations`);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  if (loading && activities.length === 0) {
    return <LoadingSpinner fullScreen text="Loading your activities..." />;
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">NGO Dashboard</h1>
          <p className="text-gray-600">Manage your volunteer activities</p>
        </div>
        
        <Button onClick={handleCreateActivity} className="mt-4 sm:mt-0">
          <PlusCircle className="mr-2 h-4 w-4" /> Create New Activity
        </Button>
      </div>
      
      <ApiError error={error} />
      
      {activities.length > 0 ? (
        <div className="space-y-6">
          {activities.map(activity => (
            <div 
              key={activity.id} 
              className="bg-white rounded-lg shadow-sm border overflow-hidden"
            >
              <div className="p-6">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4">
                  <div>
                    <span className="inline-block px-2 py-1 text-xs font-semibold rounded-full bg-primary/10 text-primary mb-2">
                      {activity.categories?.name || 'General'}
                    </span>
                    <h3 className="text-xl font-semibold">{activity.title}</h3>
                  </div>
                  
                  <div className="flex items-center mt-2 sm:mt-0">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="mr-2"
                      onClick={() => handleEditActivity(activity.id)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    
                    <Button 
                      variant="outline" 
                      size="sm"
                      className="text-destructive hover:text-destructive"
                      onClick={() => handleDeleteActivity(activity.id)}
                      disabled={deletingId === activity.id}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                
                <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                  {activity.description}
                </p>
                
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
                  <div className="flex items-center">
                    <MapPin size={16} className="mr-2 text-gray-400" />
                    <span className="text-sm">{activity.location}</span>
                  </div>
                  
                  <div className="flex items-center">
                    <Calendar size={16} className="mr-2 text-gray-400" />
                    <span className="text-sm">{formatDate(activity.start_date)}</span>
                  </div>
                  
                  <div className="flex items-center">
                    <Users size={16} className="mr-2 text-gray-400" />
                    <span className="text-sm">
                      {activity._count?.registrations || 0} Registrations
                    </span>
                  </div>
                </div>
                
                <Button 
                  onClick={() => handleViewRegistrations(activity.id)}
                  variant="outline"
                  className="w-full sm:w-auto"
                >
                  Manage Registrations
                </Button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12 bg-gray-50 rounded-lg border">
          <p className="text-xl text-gray-500">You haven't created any activities yet</p>
          <p className="text-gray-400 mt-2 mb-6">Create your first activity to start recruiting volunteers</p>
          <Button onClick={handleCreateActivity}>
            <PlusCircle className="mr-2 h-4 w-4" /> Create First Activity
          </Button>
        </div>
      )}
    </div>
  );
}