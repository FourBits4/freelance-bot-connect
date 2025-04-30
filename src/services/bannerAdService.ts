
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface BannerAd {
  id: string;
  title: string;
  description: string;
  position: 'top' | 'bottom';
  is_active: boolean;
  background_color?: string;
  image_url?: string;
  created_at?: string;
  updated_at?: string;
}

export const getBannerAds = async (position?: 'top' | 'bottom'): Promise<BannerAd[]> => {
  try {
    let query = supabase.from('banner_ads').select('*');
    
    if (position) {
      query = query.eq('position', position);
    }
    
    const { data, error } = await query;
    
    if (error) {
      console.error('Error fetching banner ads:', error);
      throw new Error('Failed to fetch banner ads');
    }
    
    return data as BannerAd[];
  } catch (error) {
    console.error('Error in getBannerAds:', error);
    toast.error('Failed to load banner ads');
    return [];
  }
};

export const updateBannerAd = async (id: string, adData: Partial<Omit<BannerAd, 'id' | 'created_at' | 'updated_at'>>): Promise<BannerAd | null> => {
  try {
    const { data, error } = await supabase
      .from('banner_ads')
      .update(adData)
      .eq('id', id)
      .select()
      .single();
      
    if (error) {
      console.error('Error updating banner ad:', error);
      toast.error('Failed to update banner ad');
      return null;
    }
    
    toast.success('Banner ad updated successfully');
    return data as BannerAd;
  } catch (error) {
    console.error('Error in updateBannerAd:', error);
    toast.error('Failed to update banner ad');
    return null;
  }
};

export const createBannerAd = async (adData: Omit<BannerAd, 'id' | 'created_at' | 'updated_at'>): Promise<BannerAd | null> => {
  try {
    const { data, error } = await supabase
      .from('banner_ads')
      .insert(adData)
      .select()
      .single();
      
    if (error) {
      console.error('Error creating banner ad:', error);
      toast.error('Failed to create banner ad');
      return null;
    }
    
    toast.success('Banner ad created successfully');
    return data as BannerAd;
  } catch (error) {
    console.error('Error in createBannerAd:', error);
    toast.error('Failed to create banner ad');
    return null;
  }
};
