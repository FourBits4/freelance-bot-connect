import { Database } from '@/integrations/supabase/types';

export type Profile = Database['public']['Tables']['profiles']['Row'];
export type Project = Database['public']['Tables']['projects']['Row'] & {
  client?: Profile;
  freelancer?: Profile;
};
export type Bid = Database['public']['Tables']['bids']['Row'] & {
  profiles?: Profile;
};