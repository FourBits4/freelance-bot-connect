// Re-export types and functions from focused service modules
export type { Profile, Project, Bid } from '@/types/supabase';

// Project service exports
export {
  getProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
  getProjectsByClientId,
  awardProject
} from '@/services/projectService';

// Bid service exports
export {
  getBidsByProjectId,
  createBid
} from '@/services/bidService';

// Profile service exports
export {
  getFreelancers,
  getProfileById,
  updateProfile,
  updateFreelancerProfile,
  updateClientProfile
} from '@/services/profileService';
