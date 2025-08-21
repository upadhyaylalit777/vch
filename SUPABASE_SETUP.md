# Supabase Setup for Volunteer Hub

This document provides instructions for setting up Supabase as the backend for the Volunteer Hub application.

## 1. Create a Supabase Project

1. Go to [Supabase](https://supabase.com/) and sign up or log in
2. Create a new project
3. Note your project URL and anon key (public API key)

## 2. Configure Environment Variables

1. Update the `.env` file in the project root with your Supabase credentials:

```
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

## 3. Set Up Database Schema

1. In the Supabase dashboard, go to the SQL Editor
2. Copy the contents of `src/lib/supabase-schema.sql` 
3. Paste and run the SQL in the Supabase SQL Editor

This will:
- Create all necessary tables (users, categories, activities, registrations, reviews)
- Set up appropriate relationships between tables
- Enable Row Level Security (RLS) with proper policies
- Add initial category data

## 4. Authentication Setup

1. In the Supabase dashboard, go to Authentication > Settings
2. Configure email templates for sign-up, password reset, etc.
3. Set the Site URL to your application's URL (for local development, use http://localhost:8082)

## 5. Storage Setup (Optional)

If you plan to allow users to upload images:

1. Go to Storage in the Supabase dashboard
2. Create buckets for profile images and activity images
3. Set up appropriate RLS policies for the buckets

## 6. Testing the Setup

1. Run the application locally with `npm run dev`
2. Try signing up a new user
3. Verify that the user is created in both the Auth and Users tables
4. Test login functionality

## Database Schema Overview

### Users Table
- Extends the auth.users table with additional profile information
- Contains user role (VOLUNTEER, NGO, ADMIN)

### Categories Table
- Predefined categories for activities
- Only admins can modify

### Activities Table
- Volunteer opportunities created by NGOs
- Contains details like title, description, location, dates

### Registrations Table
- Links volunteers to activities they've registered for
- Includes status (PENDING, APPROVED, REJECTED)

### Reviews Table
- Allows volunteers to review activities they've participated in
- Includes rating and text content

## Row Level Security Policies

The following RLS policies are implemented:

### Users Table
- Anyone can read user profiles
- Users can only update their own profiles

### Activities Table
- Anyone can read activities
- Only NGOs can create activities
- NGOs can only update/delete their own activities

### Registrations Table
- Volunteers can create, read, and delete their own registrations
- NGOs can read and update registrations for their activities

### Reviews Table
- Anyone can read reviews
- Users can only create, update, and delete their own reviews

## Troubleshooting

### Common Issues

1. **Authentication Errors**
   - Verify your Supabase URL and anon key are correct in the .env file
   - Check that the site URL is properly configured in Supabase Auth settings

2. **Database Errors**
   - Ensure all SQL has been executed correctly
   - Check for any error messages in the SQL Editor

3. **RLS Policy Issues**
   - If data access is being denied, review the RLS policies
   - Use the Supabase dashboard to test policies