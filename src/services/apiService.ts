//import { supabase } from './supabaseClient'; // Ensure Supabase client is initialized

import { supabase } from '@/integrations/supabase/client';
import { Database } from '@/integrations/supabase/types';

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
  freelancerId: string;
  amount: number;
  message: string;
  status: 'pending' | 'accepted' | 'rejected';
  createdAt: string;
}

// Fetch all jobs
export const getJobs = async (): Promise<Job[]> => {
  const { data, error } = await supabase.from('jobs').select('*');
  if (error) {
    throw new Error(`Error fetching jobs: ${error.message}`);
  }
  return data || [];
};

// Fetch a job by ID
export const getJobById = async (id: string): Promise<Job> => {
  const { data, error } = await supabase.from('jobs').select('*').eq('id', id).single();
  if (error) {
    throw new Error(`Error fetching job by ID: ${error.message}`);
  }
  return data!;
};

// Fetch a freelancer by ID
export const getFreelancerById = async (id: string): Promise<Freelancer> => {
  const { data, error } = await supabase.from('freelancers').select('*').eq('id', id).single();
  if (error) {
    throw new Error(`Error fetching freelancer: ${error.message}`);
  }
  return data!;
};

// Fetch a client by ID
export const getClientById = async (id: string): Promise<Client> => {
  const { data, error } = await supabase.from('clients').select('*').eq('id', id).single();
  if (error) {
    throw new Error(`Error fetching client: ${error.message}`);
  }
  return data!;
};

// Update a freelancer's details
export const updateFreelancer = async (freelancer: Freelancer): Promise<Freelancer> => {
  const { data, error } = await supabase.from('freelancers').update(freelancer).eq('id', freelancer.id).single();
  if (error) {
    throw new Error(`Error updating freelancer: ${error.message}`);
  }
  return data!;
};

// Submit a bid
export const submitBid = async (bid: Bid): Promise<Bid> => {
  const { data, error } = await supabase.from('bids').insert(bid).single();
  if (error) {
    throw new Error(`Error submitting bid: ${error.message}`);
  }
  return data!;
};

// Fetch bids by job ID
export const getBidsByJobId = async (jobId: string): Promise<Bid[]> => {
  const { data, error } = await supabase.from('bids').select('*').eq('jobId', jobId);
  if (error) {
    throw new Error(`Error fetching bids by job ID: ${error.message}`);
  }
  return data || [];
};

// Fetch bids by freelancer ID
export const getBidsByFreelancerId = async (freelancerId: string): Promise<Bid[]> => {
  const { data, error } = await supabase.from('bids').select('*').eq('freelancerId', freelancerId);
  if (error) {
    throw new Error(`Error fetching bids by freelancer ID: ${error.message}`);
  }
  return data || [];
};

// Create a new job
export const createJob = async (job: Job): Promise<Job> => {
  const { data, error } = await supabase.from('jobs').insert(job).single();
  if (error) {
    throw new Error(`Error creating job: ${error.message}`);
  }
  return data!;
};
