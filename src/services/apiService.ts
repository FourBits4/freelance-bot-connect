// This is a mock API service that would be replaced with real API calls in a production app

import type { Database } from '@/integrations/supabase/types';

export interface Job {
  id: string;
  title: string;
  description: string;
  budget: number;
  clientId: string;
  skills: string[];
  createdAt: string;
  deadline?: string; // Make deadline optional
}

export interface Freelancer {
  id: number;
  name: string;
  email?: string;
  bio: string;
  hourlyRate: number;
  skills: string[];
  profilePicture?: string;
}

export interface Client {
  id: number;
  name: string;
  email?: string;
  company?: string;
  description?: string;
}

export interface Bid {
  jobId: number;
  freelancerId: number;
  amount: number;
  message: string;
  status: 'pending' | 'accepted' | 'rejected';
  createdAt: string;
}

// Mock data
let JOBS: Job[] = [
  {
    id: "1",
    title: "React Developer Needed for E-commerce Site",
    description: "Looking for an experienced React developer to build an e-commerce website with product listings, shopping cart, and checkout functionality.",
    budget: 2000,
    clientId: "101",
    skills: ["React", "JavaScript", "HTML/CSS", "E-commerce"],
    createdAt: "2023-05-15T10:30:00Z"
  },
  {
    id: "2",
    title: "Mobile App UI Design",
    description: "Need a talented UI designer to create a modern, clean interface for a fitness tracking mobile app. Experience with Figma required.",
    budget: 1500,
    clientId: "102",
    skills: ["UI Design", "Figma", "Mobile App", "Fitness"],
    createdAt: "2023-05-18T09:15:00Z"
  },
  {
    id: "3",
    title: "WordPress Website Customization",
    description: "Looking for a WordPress expert to customize an existing website with new features and design improvements.",
    budget: 800,
    clientId: "103",
    skills: ["WordPress", "PHP", "CSS", "JavaScript"],
    createdAt: "2023-05-20T14:45:00Z"
  }
];

let FREELANCERS: Freelancer[] = [
  {
    id: 201,
    name: "Alex Johnson",
    bio: "Full-stack developer with 5+ years of experience building web applications with React, Node.js, and MongoDB. Passionate about creating elegant, user-friendly solutions.",
    hourlyRate: 45,
    skills: ["React", "Node.js", "MongoDB", "TypeScript"],
    profilePicture: "https://placehold.co/150"
  },
  {
    id: 202,
    name: "Sarah Williams",
    bio: "UI/UX designer with a background in graphic design. Specialized in creating intuitive user interfaces and seamless user experiences for web and mobile applications.",
    hourlyRate: 40,
    skills: ["UI Design", "UX Design", "Figma", "Adobe XD"],
    profilePicture: "https://placehold.co/150"
  },
  {
    id: 203,
    name: "Michael Chen",
    bio: "Mobile app developer with expertise in React Native and Flutter. Built and published over 10 apps to the App Store and Google Play Store.",
    hourlyRate: 50,
    skills: ["React Native", "Flutter", "iOS", "Android"],
    profilePicture: "https://placehold.co/150"
  }
];

let CLIENTS: Client[] = [
  {
    id: 101,
    name: "TechStart Inc.",
    description: "Tech startup focused on developing innovative solutions for small businesses."
  },
  {
    id: 102,
    name: "FitLife App",
    description: "Fitness app company helping users track workouts and nutrition."
  },
  {
    id: 103,
    name: "Global Marketing Solutions",
    description: "Marketing agency providing services to international clients."
  }
];

let BIDS: Bid[] = [];

// API Functions
export const getJobs = (): Promise<Job[]> => {
  return new Promise((resolve) => {
    setTimeout(() => resolve(JOBS), 500);
  });
};

export const getJobById = (id: string): Promise<Job> => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const job = JOBS.find(j => j.id === id);
      if (job) {
        resolve(job);
      } else {
        reject(new Error('Job not found'));
      }
    }, 500);
  });
};

export const getFreelancers = (): Promise<Freelancer[]> => {
  return new Promise((resolve) => {
    setTimeout(() => resolve(FREELANCERS), 500);
  });
};

export const getFreelancerById = (id: number): Promise<Freelancer> => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const freelancer = FREELANCERS.find(f => f.id === id);
      if (freelancer) {
        resolve(freelancer);
      } else {
        reject(new Error('Freelancer not found'));
      }
    }, 500);
  });
};

export const getClientById = (id: number): Promise<Client> => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const client = CLIENTS.find(c => c.id === id);
      if (client) {
        resolve(client);
      } else {
        reject(new Error('Client not found'));
      }
    }, 500);
  });
};

export const updateFreelancer = (freelancer: Freelancer): Promise<Freelancer> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      FREELANCERS = FREELANCERS.map(f => f.id === freelancer.id ? freelancer : f);
      resolve(freelancer);
    }, 700);
  });
};

export const deleteFreelancer = (id: number): Promise<boolean> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      FREELANCERS = FREELANCERS.filter(f => f.id !== id);
      resolve(true);
    }, 700);
  });
};

export const submitBid = (bid: Bid): Promise<Bid> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      BIDS.push(bid);
      resolve(bid);
    }, 700);
  });
};

export const getBidsByJobId = (jobId: number): Promise<Bid[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const bids = BIDS.filter(b => b.jobId === jobId);
      resolve(bids);
    }, 500);
  });
};

export const getBidsByFreelancerId = (freelancerId: number): Promise<Bid[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const bids = BIDS.filter(b => b.freelancerId === freelancerId);
      resolve(bids);
    }, 500);
  });
};

export const registerFreelancer = (freelancer: Freelancer): Promise<Freelancer> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      FREELANCERS.push(freelancer);
      resolve(freelancer);
    }, 1000);
  });
};

export const registerClient = (client: Client): Promise<Client> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      CLIENTS.push(client);
      resolve(client);
    }, 1000);
  });
};

export const createJob = (job: Job): Promise<Job> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      JOBS.push(job);
      resolve(job);
    }, 700);
  });
};
