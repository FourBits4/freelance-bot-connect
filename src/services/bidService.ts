import { supabase } from '@/integrations/supabase/client';
import { Bid } from '@/types/supabase';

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