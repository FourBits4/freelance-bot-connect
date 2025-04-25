import { supabase } from '@/integrations/supabase/client';
import { Database } from '@/integrations/supabase/types';

export type Profile = Database['public']['Tables']['profiles']['Row'];
export type Project = Database['public']['Tables']['projects']['Row'] & {
  client?: Profile;
  freelancer?: Profile;
};
export type Bid = Database['public']['Tables']['bids']['Row'] & {
  profiles?: Profile;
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

export const getProjectById = async (id: string): Promise<Project> => {
  console.log('Fetching project with ID:', id);
  
  const { data, error } = await supabase
    .from('projects')
    .select(`
      *,
      client:profiles!projects_client_id_fkey(*),
      freelancer:profiles!projects_awarded_to_fkey(*)
    `)
    .eq('id', id)
    .single();
    
  if (error) {
    console.error('Error fetching project:', error);
    throw new Error('Failed to fetch project');
  }
  
  return data;
};

export const createProject = async (projectData: Omit<Project, 'id' | 'created_at' | 'updated_at' | 'status' | 'awarded_to' | 'awarded_at' | 'client' | 'freelancer'>): Promise<Project> => {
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

export const updateProject = async (
  id: string,
  projectData: Partial<Omit<Project, 'id' | 'created_at' | 'updated_at' | 'status' | 'awarded_to' | 'awarded_at' | 'client_id' | 'client' | 'freelancer'>>
): Promise<Project> => {
  const formattedData = { ...projectData };
  if (formattedData.deadline) {
    formattedData.deadline = new Date(formattedData.deadline).toISOString();
  }
  
  const { data, error } = await supabase
    .from('projects')
    .update(formattedData)
    .eq('id', id)
    .select()
    .single();
    
  if (error) {
    console.error('Error updating project:', error);
    throw new Error('Failed to update project');
  }
  
  return data;
};

export const deleteProject = async (id: string): Promise<void> => {
  const { error } = await supabase
    .from('projects')
    .delete()
    .eq('id', id);
    
  if (error) {
    console.error('Error deleting project:', error);
    throw new Error('Failed to delete project');
  }
};

// Bid API functions
export const getBidsByProjectId = async (projectId: string): Promise<Bid[]> => {
  console.log('Fetching bids for project ID:', projectId);
  
  const { data, error } = await supabase
    .from('bids')
    .select(`
      *,
      profiles:profiles!bids_freelancer_id_fkey(*)
    `)
    .eq('project_id', projectId)
    .order('created_at', { ascending: false });
    
  if (error) {
    console.error('Error fetching bids:', error);
    throw new Error('Failed to fetch bids');
  }
  
  return data || [];
};

export const createBid = async (bidData: Omit<Bid, 'id' | 'created_at' | 'updated_at' | 'status' | 'profiles'>): Promise<Bid> => {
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

export const getProfileById = async (id: string): Promise<Profile & {
  freelancer_profiles?: { hourly_rate: number | null; skills: string[] | null }[];
  client_profiles?: { company: string | null; position: string | null }[];
}> => {
  const { data, error } = await supabase
    .from('profiles')
    .select(`
      *,
      freelancer_profiles(*),
      client_profiles(*)
    `)
    .eq('id', id)
    .single();
    
  if (error) {
    console.error('Error fetching profile:', error);
    throw new Error('Failed to fetch profile');
  }
  
  return data;
};

// Update profile functions
export const updateProfile = async (
  id: string,
  profileData: Partial<Profile>
): Promise<Profile> => {
  console.log('Updating profile with ID:', id, 'data:', profileData);
  
  const { data, error } = await supabase
    .from('profiles')
    .update(profileData)
    .eq('id', id)
    .select()
    .single();
    
  if (error) {
    console.error('Error updating profile:', error);
    throw new Error('Failed to update profile');
  }
  
  return data;
};

export const updateFreelancerProfile = async (
  id: string, 
  freelancerData: { 
    hourly_rate?: number; 
    skills?: string[] 
  }
): Promise<void> => {
  console.log('Updating freelancer profile with ID:', id, 'data:', freelancerData);
  
  const { error } = await supabase
    .from('freelancer_profiles')
    .update(freelancerData)
    .eq('id', id);
    
  if (error) {
    console.error('Error updating freelancer profile:', error);
    throw new Error('Failed to update freelancer profile');
  }
};

export const updateClientProfile = async (
  id: string, 
  clientData: { 
    company?: string | null;
    position?: string | null; 
  }
): Promise<void> => {
  console.log('Updating client profile with ID:', id, 'data:', clientData);
  
  const { error } = await supabase
    .from('client_profiles')
    .update(clientData)
    .eq('id', id);
    
  if (error) {
    console.error('Error updating client profile:', error);
    throw new Error('Failed to update client profile');
  }
};

// Award project function - FIXED to use explicitly named parameters
export const awardProject = async (projectId: string, freelancerId: string): Promise<void> => {
  // Use explicit object parameter naming to avoid ambiguity
  console.log(`Awarding project ${projectId} to freelancer ${freelancerId}`);
  
  // Use a custom query to avoid the ambiguity
  try {
    // First, update the project status
    const { error: projectError } = await supabase
      .from('projects')
      .update({
        status: 'awarded',
        awarded_to: freelancerId,
        awarded_at: new Date().toISOString()
      })
      .eq('id', projectId);
      
    if (projectError) throw projectError;
    
    // Then, update the winning bid to 'accepted'
    const { error: acceptBidError } = await supabase
      .from('bids')
      .update({ status: 'accepted' })
      .eq('project_id', projectId)
      .eq('freelancer_id', freelancerId);
      
    if (acceptBidError) throw acceptBidError;
    
    // Finally, update all other bids for this project to 'rejected'
    const { error: rejectBidsError } = await supabase
      .from('bids')
      .update({ status: 'rejected' })
      .eq('project_id', projectId)
      .neq('freelancer_id', freelancerId)
      .eq('status', 'pending');
      
    if (rejectBidsError) throw rejectBidsError;
    
  } catch (error: any) {
    console.error('Error awarding project:', error);
    throw new Error(`Failed to award project: ${error.message}`);
  }
};

// New function to get projects by client ID
export const getProjectsByClientId = async (clientId: string): Promise<Project[]> => {
  const { data, error } = await supabase
    .from('projects')
    .select('*')
    .eq('client_id', clientId)
    .order('created_at', { ascending: false });
    
  if (error) {
    console.error('Error fetching client projects:', error);
    throw new Error('Failed to fetch client projects');
  }
  
  return data || [];
};
