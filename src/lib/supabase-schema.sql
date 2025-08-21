-- Create enum types for user roles and registration status
CREATE TYPE user_role AS ENUM ('VOLUNTEER', 'NGO', 'ADMIN');
CREATE TYPE registration_status AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

-- Users table
CREATE TABLE users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  role user_role NOT NULL,
  bio TEXT,
  profile_image TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Categories table
CREATE TABLE categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Activities table
CREATE TABLE activities (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  location TEXT NOT NULL,
  start_date TIMESTAMP WITH TIME ZONE NOT NULL,
  end_date TIMESTAMP WITH TIME ZONE NOT NULL,
  image_url TEXT,
  slots INTEGER NOT NULL,
  category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
  author_id UUID REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Registrations table
CREATE TABLE registrations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  activity_id UUID REFERENCES activities(id) ON DELETE CASCADE,
  volunteer_id UUID REFERENCES users(id) ON DELETE CASCADE,
  status registration_status DEFAULT 'PENDING',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(activity_id, volunteer_id)
);

-- Reviews table
CREATE TABLE reviews (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  content TEXT NOT NULL,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  activity_id UUID REFERENCES activities(id) ON DELETE CASCADE,
  author_id UUID REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(activity_id, author_id)
);

-- Enable Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;

-- RLS Policies for Users table
-- Allow public read access for all users
CREATE POLICY users_read_policy ON users
  FOR SELECT USING (true);

-- Allow users to update their own records
CREATE POLICY users_update_policy ON users
  FOR UPDATE USING (auth.uid() = id);

-- RLS Policies for Activities table
-- Allow public read access for all users
CREATE POLICY activities_read_policy ON activities
  FOR SELECT USING (true);

-- Allow NGOs to insert new activities
CREATE POLICY activities_insert_policy ON activities
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'NGO'
    )
  );

-- Allow NGOs to update and delete only their own activities
CREATE POLICY activities_update_policy ON activities
  FOR UPDATE USING (author_id = auth.uid());

CREATE POLICY activities_delete_policy ON activities
  FOR DELETE USING (author_id = auth.uid());

-- RLS Policies for Registrations table
-- Allow users to insert their own registrations
CREATE POLICY registrations_insert_policy ON registrations
  FOR INSERT WITH CHECK (volunteer_id = auth.uid());

-- Allow users to select and delete their own registrations
CREATE POLICY registrations_select_volunteer_policy ON registrations
  FOR SELECT USING (volunteer_id = auth.uid());

CREATE POLICY registrations_delete_volunteer_policy ON registrations
  FOR DELETE USING (volunteer_id = auth.uid());

-- Allow NGOs to select and update registrations for their activities
CREATE POLICY registrations_select_ngo_policy ON registrations
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM activities
      WHERE activities.id = registrations.activity_id
      AND activities.author_id = auth.uid()
    )
  );

CREATE POLICY registrations_update_ngo_policy ON registrations
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM activities
      WHERE activities.id = registrations.activity_id
      AND activities.author_id = auth.uid()
    )
  );

-- RLS Policies for Categories table
-- Allow public read access for all users
CREATE POLICY categories_read_policy ON categories
  FOR SELECT USING (true);

-- Only allow admins to insert, update, delete categories
CREATE POLICY categories_admin_policy ON categories
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'ADMIN'
    )
  );

-- RLS Policies for Reviews table
-- Allow public read access for all reviews
CREATE POLICY reviews_read_policy ON reviews
  FOR SELECT USING (true);

-- Allow users to insert their own reviews
CREATE POLICY reviews_insert_policy ON reviews
  FOR INSERT WITH CHECK (author_id = auth.uid());

-- Allow users to update and delete their own reviews
CREATE POLICY reviews_update_policy ON reviews
  FOR UPDATE USING (author_id = auth.uid());

CREATE POLICY reviews_delete_policy ON reviews
  FOR DELETE USING (author_id = auth.uid());

-- Insert some initial categories
INSERT INTO categories (name, description) VALUES
  ('Education', 'Educational activities and tutoring'),
  ('Environment', 'Environmental conservation and cleanup'),
  ('Healthcare', 'Medical assistance and health awareness'),
  ('Animal Welfare', 'Animal rescue and care'),
  ('Community Service', 'General community improvement activities'),
  ('Elderly Care', 'Assistance for senior citizens'),
  ('Children & Youth', 'Programs for children and teenagers'),
  ('Disaster Relief', 'Emergency response and recovery'),
  ('Food & Hunger', 'Food drives and hunger relief'),
  ('Homelessness', 'Support for homeless individuals');