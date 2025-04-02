import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@/components/ui/use-toast';
import Header from '@/components/Header';
import JobListing from '@/components/JobListing';
import JobPostForm from '@/components/JobPostForm';
import { Button } from '@/components/ui/button';
import { PlusCircle } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { Project, getProjects, createProject } from '@/services/supabaseService';

const Index = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();
  
  const [jobs, setJobs] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [showJobPostForm, setShowJobPostForm] = useState(false);
  
  useEffect(() => {
    const fetchJobs = async () => {
      setLoading(true);
      try {
        const initialJobs = await getProjects();
        setJobs(initialJobs);
      } catch (error) {
        console.error('Error fetching jobs:', error);
        toast({
          title: "Error",
          description: "Failed to load jobs. Please try again.",
          variant: "destructive"
        });
      } finally {
        setLoading(false);
      }
    };
    
    fetchJobs();
  }, [toast]);
  
  const toggleJobPostForm = () => {
    if (!user) {
      navigate('/auth');
      toast({
        title: "Authentication Required",
        description: "You need to be logged in to post a job.",
      });
      return;
    }
    
    if (user.user_metadata?.user_type !== 'client') {
      toast({
        title: "Unauthorized",
        description: "Only clients can post jobs.",
        variant: "destructive"
      });
      return;
    }
    
    setShowJobPostForm(!showJobPostForm);
  };

  const handleCreateProject = async (formData: {
    title: string;
    description: string;
    budget: string | number;
    skills: string[];
    deadline?: string;
  }) => {
    if (!user) {
      toast.error('You must be logged in to post a job');
      return;
    }

    if (user.user_metadata?.user_type !== 'client') {
      toast.error('Only clients can post jobs');
      return;
    }

    try {
      // Parse budget to number
      const budget = typeof formData.budget === 'string' 
        ? parseFloat(formData.budget) 
        : formData.budget;

      await createProject({
        title: formData.title,
        description: formData.description,
        budget: budget,
        client_id: user.id,
        skills: formData.skills,
        deadline: formData.deadline
      });

      toast.success('Job posted successfully!');
      setShowJobPostForm(false);
      
      // Refresh jobs
      const freshJobs = await getProjects();
      setJobs(freshJobs);
    } catch (error: any) {
      console.error('Error creating project:', error);
      toast.error(error.message || 'Failed to post job. Please try again.');
    }
  };
  
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 container py-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">Available Projects</h1>
          <Button 
            onClick={toggleJobPostForm}
            className="bg-tg-primary hover:bg-tg-secondary"
          >
            <PlusCircle className="mr-2 h-4 w-4" />
            Post Job
          </Button>
        </div>
        
        {showJobPostForm && (
          <div className="mb-6">
            <JobPostForm onCreate={handleCreateProject} onCancel={() => setShowJobPostForm(false)} />
          </div>
        )}
        
        {loading ? (
          <div className="space-y-4">
            <div className="bg-muted rounded-md h-32 animate-pulse-light" />
            <div className="bg-muted rounded-md h-32 animate-pulse-light" />
            <div className="bg-muted rounded-md h-32 animate-pulse-light" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {jobs.map((job) => (
              <JobListing key={job.id} job={{
                id: job.id,
                title: job.title,
                description: job.description,
                budget: job.budget,
                clientId: job.client_id,
                skills: job.skills || [],
                createdAt: job.created_at,
                deadline: job.deadline
              }} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default Index;
