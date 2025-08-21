import { useState } from 'react';
import supabase from '@/lib/supabaseClient';

// Generic type for database tables
type Tables = 'users' | 'activities' | 'categories' | 'registrations' | 'reviews';

// Hook for handling Supabase data operations
export function useSupabase<T>() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  // Generic fetch function
  const fetchData = async (
    table: Tables,
    options?: {
      columns?: string;
      filters?: { column: string; value: any }[];
      relationships?: string[];
      limit?: number;
      order?: { column: string; ascending?: boolean };
    }
  ): Promise<{ data: T[] | null; error: Error | null }> => {
    setLoading(true);
    setError(null);

    try {
      // Start building the query
      let query = supabase.from(table).select(
        options?.columns || 
        options?.relationships ? 
          `*, ${options.relationships.join(', ')}` : 
          '*'
      );

      // Apply filters if provided
      if (options?.filters) {
        options.filters.forEach(filter => {
          query = query.eq(filter.column, filter.value);
        });
      }

      // Apply order if provided
      if (options?.order) {
        query = query.order(options.order.column, {
          ascending: options.order.ascending ?? true
        });
      }

      // Apply limit if provided
      if (options?.limit) {
        query = query.limit(options.limit);
      }

      // Execute the query
      const { data, error } = await query;

      if (error) throw error;

      return { data: data as T[], error: null };
    } catch (err: any) {
      setError(err);
      return { data: null, error: err };
    } finally {
      setLoading(false);
    }
  };

  // Function to fetch a single record
  const fetchOne = async (
    table: Tables,
    id: string,
    options?: {
      columns?: string;
      relationships?: string[];
    }
  ): Promise<{ data: T | null; error: Error | null }> => {
    setLoading(true);
    setError(null);

    try {
      // Build the query
      const query = supabase
        .from(table)
        .select(
          options?.columns || 
          options?.relationships ? 
            `*, ${options.relationships.join(', ')}` : 
            '*'
        )
        .eq('id', id)
        .single();

      // Execute the query
      const { data, error } = await query;

      if (error) throw error;

      return { data: data as T, error: null };
    } catch (err: any) {
      setError(err);
      return { data: null, error: err };
    } finally {
      setLoading(false);
    }
  };

  // Function to insert a record
  const insert = async (
    table: Tables,
    data: Partial<T>
  ): Promise<{ data: T | null; error: Error | null }> => {
    setLoading(true);
    setError(null);

    try {
      const { data: result, error } = await supabase
        .from(table)
        .insert([data])
        .select();

      if (error) throw error;

      return { data: result?.[0] as T, error: null };
    } catch (err: any) {
      setError(err);
      return { data: null, error: err };
    } finally {
      setLoading(false);
    }
  };

  // Function to update a record
  const update = async (
    table: Tables,
    id: string,
    data: Partial<T>
  ): Promise<{ data: T | null; error: Error | null }> => {
    setLoading(true);
    setError(null);

    try {
      const { data: result, error } = await supabase
        .from(table)
        .update(data)
        .eq('id', id)
        .select();

      if (error) throw error;

      return { data: result?.[0] as T, error: null };
    } catch (err: any) {
      setError(err);
      return { data: null, error: err };
    } finally {
      setLoading(false);
    }
  };

  // Function to delete a record
  const remove = async (
    table: Tables,
    id: string
  ): Promise<{ error: Error | null }> => {
    setLoading(true);
    setError(null);

    try {
      const { error } = await supabase
        .from(table)
        .delete()
        .eq('id', id);

      if (error) throw error;

      return { error: null };
    } catch (err: any) {
      setError(err);
      return { error: err };
    } finally {
      setLoading(false);
    }
  };

  // Function for custom search with ilike
  const search = async (
    table: Tables,
    column: string,
    query: string,
    options?: {
      columns?: string;
      relationships?: string[];
      limit?: number;
    }
  ): Promise<{ data: T[] | null; error: Error | null }> => {
    setLoading(true);
    setError(null);

    try {
      // Build the query
      let dbQuery = supabase
        .from(table)
        .select(
          options?.columns || 
          options?.relationships ? 
            `*, ${options.relationships.join(', ')}` : 
            '*'
        )
        .ilike(column, `%${query}%`);

      // Apply limit if provided
      if (options?.limit) {
        dbQuery = dbQuery.limit(options.limit);
      }

      // Execute the query
      const { data, error } = await dbQuery;

      if (error) throw error;

      return { data: data as T[], error: null };
    } catch (err: any) {
      setError(err);
      return { data: null, error: err };
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    error,
    fetchData,
    fetchOne,
    insert,
    update,
    remove,
    search
  };
}