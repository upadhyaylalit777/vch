import React from 'react';
import { AlertCircle, XCircle } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';

interface ErrorMessageProps {
  error: Error | string | null;
  onRetry?: () => void;
  onDismiss?: () => void;
  className?: string;
}

export function ErrorMessage({ 
  error, 
  onRetry, 
  onDismiss,
  className = ''
}: ErrorMessageProps) {
  if (!error) return null;
  
  const errorMessage = typeof error === 'string' ? error : error.message;
  
  return (
    <Alert variant="destructive" className={`mb-4 ${className}`}>
      <div className="flex items-start">
        <AlertCircle className="h-5 w-5 mr-2 mt-0.5" />
        <div className="flex-1">
          <AlertDescription className="text-sm">
            {errorMessage}
          </AlertDescription>
          
          {(onRetry || onDismiss) && (
            <div className="flex gap-2 mt-2">
              {onRetry && (
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={onRetry}
                  className="h-8 px-2 text-xs"
                >
                  Try Again
                </Button>
              )}
              {onDismiss && (
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={onDismiss}
                  className="h-8 px-2 text-xs"
                >
                  Dismiss
                </Button>
              )}
            </div>
          )}
        </div>
        
        {onDismiss && (
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={onDismiss} 
            className="p-0 h-auto hover:bg-transparent"
          >
            <XCircle className="h-4 w-4 text-destructive-foreground/70" />
          </Button>
        )}
      </div>
    </Alert>
  );
}

interface ApiErrorProps {
  error: any;
  onDismiss?: () => void;
  className?: string;
}

export function ApiError({ error, onDismiss, className = '' }: ApiErrorProps) {
  if (!error) return null;
  
  // Handle Supabase specific errors
  let message = 'An unexpected error occurred';
  
  if (typeof error === 'string') {
    message = error;
  } else if (error.message) {
    message = error.message;
  } else if (error.error_description) {
    message = error.error_description;
  } else if (error.details) {
    message = error.details;
  }
  
  // Format common Supabase error codes
  if (message.includes('invalid_credentials')) {
    message = 'Invalid email or password';
  } else if (message.includes('email_not_confirmed')) {
    message = 'Please verify your email address before logging in';
  } else if (message.includes('user_not_found')) {
    message = 'No account found with this email address';
  }
  
  return (
    <ErrorMessage 
      error={message} 
      onDismiss={onDismiss} 
      className={className} 
    />
  );
}