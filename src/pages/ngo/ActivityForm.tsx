import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useSupabase } from '@/hooks/useSupabase';
import { useAuth } from '@/contexts/AuthContext';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { ApiError } from '@/components/ui/error-message';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Calendar as CalendarIcon } from 'lucide-react';
import { format } from 'date-fns';

interface Category {
  id: string;
  name: string;
}

interface ActivityFormData {
  title: string;
  description: string;
  location: string;
  start_date: string;
  end_date: string;
  category_id: string;
}

export default function ActivityForm() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { userProfile } = useAuth();
  const isEditMode = !!id;
  
  const { 
    fetchOne, 
    fetchData, 
    insert, 
    update,
    loading, 
    error, 
    setError 
  } = useSupabase();
  
  const [categories, setCategories] = useState<Category[]>([]);
  const [formData, setFormData] = useState<ActivityFormData>({
    title: '',
    description: '',
    location: '',
    start_date: format(new Date(), 'yyyy-MM-dd'),
    end_date: format(new Date(), 'yyyy-MM-dd'),
    category_id: ''
  });
  const [success, setSuccess] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadCategories();
    if (isEditMode) {
      loadActivity();
    }
  }, [id]);

  const loadCategories = async () => {
    const { data } = await fetchData<Category>('categories', {
      order: { column: 'name', ascending: true }
    });
    
    if (data) {
      setCategories(data);
      // Set default category if none selected yet
      if (data.length > 0 && !formData.category_id) {
        setFormData(prev => ({ ...prev, category_id: data[0].id }));
      }
    }
  };

  const loadActivity = async () => {
    if (!id) return;
    
    const { data, error } = await fetchOne('activities', id);
    
    if (error) {
      setError(error);
      return;
    }
    
    if (data) {
      // Format dates for input fields
      const startDate = data.start_date ? format(new Date(data.start_date), 'yyyy-MM-dd') : '';
      const endDate = data.end_date ? format(new Date(data.end_date), 'yyyy-MM-dd') : '';
      
      setFormData({
        title: data.title || '',
        description: data.description || '',
        location: data.location || '',
        start_date: startDate,
        end_date: endDate,
        category_id: data.category_id || ''
      });
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const validateForm = () => {
    if (!formData.title.trim()) {
      setError({ message: 'Title is required' });
      return false;
    }
    
    if (!formData.description.trim()) {
      setError({ message: 'Description is required' });
      return false;
    }
    
    if (!formData.location.trim()) {
      setError({ message: 'Location is required' });
      return false;
    }
    
    if (!formData.start_date) {
      setError({ message: 'Start date is required' });
      return false;
    }
    
    if (!formData.end_date) {
      setError({ message: 'End date is required' });
      return false;
    }
    
    if (!formData.category_id) {
      setError({ message: 'Category is required' });
      return false;
    }
    
    // Check if end date is after start date
    const startDate = new Date(formData.start_date);
    const endDate = new Date(formData.end_date);
    
    if (endDate < startDate) {
      setError({ message: 'End date must be after start date' });
      return false;
    }
    
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    
    if (!validateForm()) return;
    if (!userProfile) {
      setError({ message: 'You must be logged in to create or edit activities' });
      return;
    }
    
    setSubmitting(true);
    
    try {
      if (isEditMode) {
        // Update existing activity
        const { error } = await update('activities', id, formData);
        
        if (error) throw error;
        
        setSuccess('Activity updated successfully!');
        setTimeout(() => navigate('/ngo/dashboard'), 1500);
      } else {
        // Create new activity
        const activityData = {
          ...formData,
          author_id: userProfile.id
        };
        
        const { data, error } = await insert('activities', activityData);
        
        if (error) throw error;
        
        setSuccess('Activity created successfully!');
        setTimeout(() => navigate('/ngo/dashboard'), 1500);
      }
    } catch (err) {
      console.error('Error saving activity:', err);
      setError({ message: 'Failed to save activity. Please try again.' });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading && !isEditMode) {
    return <LoadingSpinner fullScreen text="Loading..." />;
  }

  return (
    <div className="container mx-auto py-8 px-4 max-w-3xl">
      <h1 className="text-3xl font-bold mb-8">
        {isEditMode ? 'Edit Activity' : 'Create New Activity'}
      </h1>
      
      {error && <ApiError error={error} className="mb-6" />}
      
      {success && (
        <Alert className="mb-6 bg-green-50 border-green-200">
          <AlertDescription className="text-green-800">{success}</AlertDescription>
        </Alert>
      )}
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="title">Activity Title *</Label>
          <Input
            id="title"
            name="title"
            value={formData.title}
            onChange={handleChange}
            placeholder="Enter activity title"
            required
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="description">Description *</Label>
          <Textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Describe the activity, its purpose, and what volunteers will do"
            rows={5}
            required
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="location">Location *</Label>
          <Input
            id="location"
            name="location"
            value={formData.location}
            onChange={handleChange}
            placeholder="Enter the activity location"
            required
          />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label htmlFor="start_date">Start Date *</Label>
            <div className="relative">
              <Input
                id="start_date"
                name="start_date"
                type="date"
                value={formData.start_date}
                onChange={handleChange}
                required
              />
            </div>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="end_date">End Date *</Label>
            <div className="relative">
              <Input
                id="end_date"
                name="end_date"
                type="date"
                value={formData.end_date}
                onChange={handleChange}
                required
              />
            </div>
          </div>
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="category_id">Category *</Label>
          <select
            id="category_id"
            name="category_id"
            value={formData.category_id}
            onChange={handleChange}
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
            required
          >
            <option value="" disabled>Select a category</option>
            {categories.map(category => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>
        
        <div className="flex justify-end space-x-4 pt-4">
          <Button 
            type="button" 
            variant="outline" 
            onClick={() => navigate('/ngo/dashboard')}
            disabled={submitting}
          >
            Cancel
          </Button>
          
          <Button type="submit" disabled={submitting}>
            {submitting ? (
              <>
                <LoadingSpinner size="sm" className="mr-2" />
                {isEditMode ? 'Updating...' : 'Creating...'}
              </>
            ) : (
              isEditMode ? 'Update Activity' : 'Create Activity'
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}