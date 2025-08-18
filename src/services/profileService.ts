import { supabase } from '@/integrations/supabase/client';
import { Profile } from '@/types/supabase';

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

export const getProfileById = async (id: string): Promise<Profile> => {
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