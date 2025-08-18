import { supabase } from '@/integrations/supabase/client';
import { Project } from '@/types/supabase';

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

export const awardProject = async (projectId: string, freelancerId: string): Promise<void> => {
  console.log(`Awarding project ${projectId} to freelancer ${freelancerId}`);
  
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