import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSupabase } from '@/hooks/useSupabase';
import { useAuth } from '@/contexts/AuthContext';
import { LoadingSpinner, LoadingCard } from '@/components/ui/loading-spinner';
import { ApiError } from '@/components/ui/error-message';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, Filter, Calendar, MapPin, Clock } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface Category {
  id: string;
  name: string;
}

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
  categories?: { name: string };
  users?: { full_name: string };
}

export default function VolunteerDashboard() {
  const navigate = useNavigate();
  const { userProfile } = useAuth();
  const { fetchData, search, loading, error } = useSupabase<Activity>();
  const { fetchData: fetchCategories } = useSupabase<Category>();
  
  const [activities, setActivities] = useState<Activity[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    loadActivities();
    loadCategories();
  }, []);

  const loadActivities = async () => {
    const { data } = await fetchData('activities', {
      relationships: ['categories(name)', 'users(full_name)'],
      order: { column: 'created_at', ascending: false }
    });
    
    if (data) {
      setActivities(data);
    }
  };

  const loadCategories = async () => {
    const { data } = await fetchCategories('categories');
    if (data) {
      setCategories(data);
    }
  };

  const handleSearch = async () => {
    setIsSearching(true);
    
    try {
      let result;
      
      if (searchQuery) {
        result = await search('activities', 'title', searchQuery, {
          relationships: ['categories(name)', 'users(full_name)']
        });
      } else {
        result = await fetchData('activities', {
          relationships: ['categories(name)', 'users(full_name)'],
          filters: selectedCategory ? [{ column: 'category_id', value: selectedCategory }] : undefined,
          order: { column: 'created_at', ascending: false }
        });
      }
      
      if (result.data) {
        setActivities(result.data);
      }
    } finally {
      setIsSearching(false);
    }
  };

  const handleCategoryChange = async (value: string) => {
    setSelectedCategory(value);
    
    const { data } = await fetchData('activities', {
      relationships: ['categories(name)', 'users(full_name)'],
      filters: value ? [{ column: 'category_id', value }] : undefined,
      order: { column: 'created_at', ascending: false }
    });
    
    if (data) {
      setActivities(data);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const viewActivityDetails = (id: string) => {
    navigate(`/volunteer/activity/${id}`);
  };

  if (loading && !isSearching && activities.length === 0) {
    return <LoadingSpinner fullScreen text="Loading activities..." />;
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <h1 className="text-3xl font-bold mb-2">Welcome, {userProfile?.full_name}</h1>
      <p className="text-gray-600 mb-8">Find and join volunteer activities that match your interests</p>
      
      <ApiError error={error} />
      
      <div className="flex flex-col md:flex-row gap-4 mb-8">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
            <Input
              placeholder="Search activities..."
              className="pl-10"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            />
          </div>
        </div>
        
        <div className="w-full md:w-64">
          <Select value={selectedCategory} onValueChange={handleCategoryChange}>
            <SelectTrigger>
              <div className="flex items-center">
                <Filter size={18} className="mr-2 text-gray-400" />
                <SelectValue placeholder="Filter by category" />
              </div>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">All Categories</SelectItem>
              {categories.map(category => (
                <SelectItem key={category.id} value={category.id}>
                  {category.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        
        <Button onClick={handleSearch} disabled={isSearching}>
          {isSearching ? 'Searching...' : 'Search'}
        </Button>
      </div>
      
      {isSearching ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <LoadingCard count={6} />
        </div>
      ) : activities.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {activities.map(activity => (
            <div 
              key={activity.id} 
              className="border rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => viewActivityDetails(activity.id)}
            >
              <div className="p-6">
                <div className="flex items-center mb-2">
                  <span className="inline-block px-2 py-1 text-xs font-semibold rounded-full bg-primary/10 text-primary">
                    {activity.categories?.name || 'General'}
                  </span>
                </div>
                
                <h3 className="text-xl font-semibold mb-2">{activity.title}</h3>
                <p className="text-gray-600 text-sm mb-4 line-clamp-2">{activity.description}</p>
                
                <div className="space-y-2 text-sm text-gray-500">
                  <div className="flex items-center">
                    <MapPin size={16} className="mr-2" />
                    <span>{activity.location}</span>
                  </div>
                  
                  <div className="flex items-center">
                    <Calendar size={16} className="mr-2" />
                    <span>{formatDate(activity.start_date)}</span>
                  </div>
                  
                  <div className="flex items-center">
                    <Clock size={16} className="mr-2" />
                    <span>By {activity.users?.full_name || 'Unknown NGO'}</span>
                  </div>
                </div>
              </div>
              
              <div className="px-6 py-3 bg-gray-50 border-t">
                <Button variant="outline" className="w-full">View Details</Button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <p className="text-xl text-gray-500">No activities found</p>
          <p className="text-gray-400 mt-2">Try adjusting your search or filters</p>
        </div>
      )}
    </div>
  );
}