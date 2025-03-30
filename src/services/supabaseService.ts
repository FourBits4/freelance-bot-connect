
import { supabase } from '@/integrations/supabase/client';
import { Database } from '@/integrations/supabase/types';

// Define the base types from the database
export type Profile = Database['public']['Tables']['profiles']['Row'];
export type Project = Database['public']['Tables']['projects']['Row'];
export type Bid = Database['public']['Tables']['bids']['Row'];

// Extended type for project with joined profile data
export type ProjectWithProfiles = Project & {
  client?: Profile;
  freelancer?: Profile;
};

// Project API functions
export const getProjects = async (): Promise<Project[]> => {
  const { data, error } = await supabase
    .from('projects')
    .select('*')
    .order('created_at', { ascending: false });
    
  if (error) {
    console.error('Error fetching projects:', error);
    throw new Error('Failed to fetch projects');
  }
  
  return data || [];
};

export const getProjectById = async (id: string): Promise<ProjectWithProfiles> => {
  try {
    // Validate UUID format to prevent SQL errors
    if (!id || typeof id !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
      console.error('Invalid project ID format:', id);
      throw new Error('Invalid project ID format');
    }
    
    // Fix the duplicate table reference by using aliases for the joined tables
    const { data, error } = await supabase
      .from('projects')
      .select(`
        *,
        client:profiles!projects_client_id_fkey(id, full_name, avatar_url),
        freelancer:profiles!projects_awarded_to_fkey(id, full_name, avatar_url)
      `)
      .eq('id', id)
      .single();
      
    if (error) {
      console.error('Error fetching project:', error);
      throw new Error('Failed to fetch project');
    }
    
    return data as ProjectWithProfiles;
  } catch (error) {
    console.error('Error in getProjectById:', error);
    throw new Error('Failed to fetch project');
  }
};

export const createProject = async (projectData: Omit<Project, 'id' | 'created_at' | 'updated_at' | 'status' | 'awarded_to' | 'awarded_at'>): Promise<Project> => {
  const { data, error } = await supabase
    .from('projects')
    .insert(projectData)
    .select()
    .single();
    
  if (error) {
    console.error('Error creating project:', error);
    throw new Error('Failed to create project');
  }
  
  return data;
};

// Bid API functions
export const getBidsByProjectId = async (projectId: string): Promise<Bid[]> => {
  try {
    // Check if projectId is a valid UUID
    if (!projectId || typeof projectId !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(projectId)) {
      console.error('Invalid project ID format:', projectId);
      return [];
    }
    
    const { data, error } = await supabase
      .from('bids')
      .select('*, profiles!bids_freelancer_id_fkey(full_name, avatar_url, bio)')
      .eq('project_id', projectId)
      .order('created_at', { ascending: false });
      
    if (error) {
      console.error('Error fetching bids:', error);
      throw new Error('Failed to fetch bids');
    }
    
    return data || [];
  } catch (error) {
    console.error('Error in getBidsByProjectId:', error);
    return [];
  }
};

export const createBid = async (bidData: Omit<Bid, 'id' | 'created_at' | 'updated_at' | 'status'>): Promise<Bid> => {
  const { data, error } = await supabase
    .from('bids')
    .insert(bidData)
    .select()
    .single();
    
  if (error) {
    console.error('Error creating bid:', error);
    throw new Error('Failed to create bid');
  }
  
  return data;
};

// User/Profile API functions
export const getFreelancers = async (): Promise<Profile[]> => {
  const { data, error } = await supabase
    .from('profiles')
    .select('*, freelancer_profiles(*)')
    .eq('user_type', 'freelancer');
    
  if (error) {
    console.error('Error fetching freelancers:', error);
    throw new Error('Failed to fetch freelancers');
  }
  
  return data || [];
};

export const getProfileById = async (id: string): Promise<any> => {
  try {
    // Check if id is a valid UUID
    if (!id || typeof id !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
      console.error('Invalid profile ID format:', id);
      throw new Error('Invalid profile ID format');
    }
    
    const { data, error } = await supabase
      .from('profiles')
      .select('*, freelancer_profiles(*), client_profiles(*)')
      .eq('id', id)
      .single();
      
    if (error) {
      console.error('Error fetching profile:', error);
      throw new Error('Failed to fetch profile');
    }
    
    return data;
  } catch (error) {
    console.error('Error in getProfileById:', error);
    throw new Error('Failed to fetch profile');
  }
};

// Award project function
export const awardProject = async (projectId: string, freelancerId: string): Promise<void> => {
  const { error } = await supabase
    .rpc('award_project', { 
      project_id: projectId, 
      freelancer_id: freelancerId 
    });
    
  if (error) {
    console.error('Error awarding project:', error);
    throw new Error('Failed to award project');
  }
};
