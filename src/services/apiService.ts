
import { supabase } from './supabaseClient'; // Ensure you have initialized your Supabase client

// This is a mock API service that would be replaced with real API calls in a production app

export interface Job {
  id: string;
  title: string;
  description: string;
  budget: number;
  clientId: number;
  skills: string[];
  createdAt: string;
}

export interface Freelancer {
  id: string;
  name: string;
  email?: string;
  bio: string;
  hourlyRate: number;
  skills: string[];
  profilePicture?: string;
}

export interface Client {
  id: string;
  name: string;
  email?: string;
  company?: string;
  description?: string;
}

export interface Bid {
  jobId: string;
  freelancerId: number;
  amount: number;
  message: string;
  status: 'pending' | 'accepted' | 'rejected';
  createdAt: string;
}

// Mock data
let JOBS: Job[] = [
  {
    id: "1d0fa311-68f8-4634-bcbf-7b5917ef5554",
    title: "React Developer Needed for E-commerce Site",
    description: "Looking for an experienced React developer to build an e-commerce website with product listings, shopping cart, and checkout functionality.",
    budget: 2000,
    clientId: 101,
    skills: ["React", "JavaScript", "HTML/CSS", "E-commerce"],
    createdAt: "2023-05-15T10:30:00Z"
  },
  {
    id: "2",
    title: "Mobile App UI Design",
    description: "Need a talented UI designer to create a modern, clean interface for a fitness tracking mobile app. Experience with Figma required.",
    budget: 1500,
    clientId: 102,
    skills: ["UI Design", "Figma", "Mobile App", "Fitness"],
    createdAt: "2023-05-18T09:15:00Z"
  },
  {
    id: "3",
    title: "WordPress Website Customization",
    description: "Looking for a WordPress expert to customize an existing website with new features and design improvements.",
    budget: 800,
    clientId: 103,
    skills: ["WordPress", "PHP", "CSS", "JavaScript"],
    createdAt: "2023-05-20T14:45:00Z"
  }
];

let FREELANCERS: Freelancer[] = [
  {
    id: "201",
    name: "Alex Johnson",
    bio: "Full-stack developer with 5+ years of experience building web applications with React, Node.js, and MongoDB. Passionate about creating elegant, user-friendly solutions.",
    hourlyRate: 45,
    skills: ["React", "Node.js", "MongoDB", "TypeScript"],
    profilePicture: "https://placehold.co/150"
  },
  {
    id: "202",
    name: "Sarah Williams",
    bio: "UI/UX designer with a background in graphic design. Specialized in creating intuitive user interfaces and seamless user experiences for web and mobile applications.",
    hourlyRate: 40,
    skills: ["UI Design", "UX Design", "Figma", "Adobe XD"],
    profilePicture: "https://placehold.co/150"
  },
  {
    id: "203",
    name: "Michael Chen",
    bio: "Mobile app developer with expertise in React Native and Flutter. Built and published over 10 apps to the App Store and Google Play Store.",
    hourlyRate: 50,
    skills: ["React Native", "Flutter", "iOS", "Android"],
    profilePicture: "https://placehold.co/150"
  }
];

let CLIENTS: Client[] = [
  {
    id: "101",
    name: "TechStart Inc.",
    description: "Tech startup focused on developing innovative solutions for small businesses."
  },
  {
    id: "102",
    name: "FitLife App",
    description: "Fitness app company helping users track workouts and nutrition."
  },
  {
    id: "103",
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

export const getJobById = async (id: string): Promise<any> => {
  try {
    console.log('Fetching job with ID:', id);
    const { data, error } = await supabase
      .from('projects') // Replace 'jobs' with your actual table name
      .select('*') // Select all columns; you can specify specific columns if needed
      .eq('id', id) // Filter by the job ID
      .single(); // Ensure only one row is returned

    if (error) {
      console.error('Error fetching job:', error.message);
      throw new Error('Failed to fetch job');
    }

    return data;
  } catch (error) {
    console.error('Unexpected error in getJobById:', error);
    throw new Error('Unexpected error occurred while fetching job');
  }
};

export const getFreelancerById = (id: string): Promise<Freelancer> => {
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

export const getClientById = (id: string): Promise<Client> => {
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

export const deleteFreelancer = (id: string): Promise<boolean> => {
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

export const getBidsByJobId = (jobId: string): Promise<Bid[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const bids = BIDS.filter(b => b.jobId === jobId);
      resolve(bids);
    }, 500);
  });
};

export const getBidsByFreelancerId = (freelancerId: string): Promise<Bid[]> => {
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
