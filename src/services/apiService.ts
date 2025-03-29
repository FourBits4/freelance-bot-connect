
interface Job {
  id: number;
  title: string;
  description: string;
  budget: number;
  skills: string[];
  clientId: number;
  createdAt: string;
}

interface Freelancer {
  id: number;
  userId: number;
  name: string;
  skills: string[];
  hourlyRate: number;
  bio: string;
  profilePicture?: string;
}

// Mock data for development purposes
const MOCK_JOBS: Job[] = [
  {
    id: 1,
    title: "Website Development",
    description: "Need a responsive website for my business",
    budget: 500,
    skills: ["React", "CSS", "HTML"],
    clientId: 9876,
    createdAt: new Date().toISOString()
  },
  {
    id: 2,
    title: "Logo Design",
    description: "Looking for a modern logo for my tech startup",
    budget: 200,
    skills: ["Design", "Illustrator"],
    clientId: 5432,
    createdAt: new Date().toISOString()
  },
  {
    id: 3,
    title: "Mobile App Development",
    description: "Need to develop an iOS and Android app",
    budget: 1500,
    skills: ["React Native", "Firebase"],
    clientId: 1234,
    createdAt: new Date().toISOString()
  }
];

const MOCK_FREELANCERS: Freelancer[] = [
  {
    id: 1,
    userId: 12345,
    name: "Alex Johnson",
    skills: ["React", "Node.js", "MongoDB"],
    hourlyRate: 45,
    bio: "Full-stack developer with 5 years of experience",
    profilePicture: "https://placehold.co/150"
  },
  {
    id: 2,
    userId: 67890,
    name: "Sarah Smith",
    skills: ["UI/UX", "Figma", "Sketch"],
    hourlyRate: 55,
    bio: "Creative designer focused on user experience",
    profilePicture: "https://placehold.co/150"
  }
];

// These functions simulate API calls to our backend
// In a real implementation, these would make actual fetch requests
export const getJobs = async (): Promise<Job[]> => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 500));
  return MOCK_JOBS;
};

export const getFreelancers = async (): Promise<Freelancer[]> => {
  await new Promise(resolve => setTimeout(resolve, 500));
  return MOCK_FREELANCERS;
};

export const createJob = async (job: Omit<Job, 'id' | 'createdAt'>): Promise<Job> => {
  await new Promise(resolve => setTimeout(resolve, 700));
  const newJob: Job = {
    ...job,
    id: Math.floor(Math.random() * 1000) + 10,
    createdAt: new Date().toISOString()
  };
  
  return newJob;
};

export const createFreelancerProfile = async (
  freelancer: Omit<Freelancer, 'id'>
): Promise<Freelancer> => {
  await new Promise(resolve => setTimeout(resolve, 700));
  return {
    ...freelancer,
    id: Math.floor(Math.random() * 1000) + 10
  };
};

// Types for export
export type { Job, Freelancer };
