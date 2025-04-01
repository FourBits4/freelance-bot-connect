
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useToast } from '@/components/ui/use-toast';
import Header from '@/components/Header';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { getProjectById, Project } from '@/services/supabaseService';
import ProjectEditForm from '@/components/ProjectEditForm';

const ProjectEdit = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();
  
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  useEffect(() => {
    const fetchProject = async () => {
      if (!id) return;
      
      setLoading(true);
      try {
        const projectData = await getProjectById(id);
        
        // Only allow the project owner to edit
        if (user?.id !== projectData.client_id) {
          setError("You don't have permission to edit this project");
          return;
        }
        
        // Don't allow editing awarded projects
        if (projectData.status !== 'open') {
          setError("This project can't be edited because it has already been awarded");
          return;
        }
        
        setProject(projectData);
      } catch (error: any) {
        console.error('Error fetching project:', error);
        setError(error.message || "Failed to load project details");
      } finally {
        setLoading(false);
      }
    };
    
    if (user) {
      fetchProject();
    } else {
      navigate('/auth');
    }
  }, [id, user, navigate]);
  
  const handleSuccess = () => {
    navigate(`/projects/${id}`);
  };
  
  const handleCancel = () => {
    navigate(`/projects/${id}`);
  };
  
  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 container py-8">
          <div className="space-y-4">
            <div className="bg-muted rounded-md h-10 w-1/3 animate-pulse-light" />
            <div className="bg-muted rounded-md h-80 animate-pulse-light" />
          </div>
        </main>
      </div>
    );
  }
  
  if (error || !project) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 container py-8">
          <Button 
            variant="ghost" 
            size="sm" 
            className="mb-4"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back
          </Button>
          
          <div className="text-center py-8">
            <h2 className="text-2xl font-bold mb-4">Access Denied</h2>
            <p className="text-muted-foreground mb-6">{error || "Project not found"}</p>
            <Button onClick={() => navigate('/')}>Return Home</Button>
          </div>
        </main>
      </div>
    );
  }
  
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 container py-8">
        <Button 
          variant="ghost" 
          size="sm" 
          className="mb-4"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>
        
        <h1 className="text-2xl font-bold mb-6">Edit Project</h1>
        
        <div className="max-w-2xl">
          <ProjectEditForm 
            project={project} 
            onSuccess={handleSuccess}
            onCancel={handleCancel}
          />
        </div>
      </main>
    </div>
  );
};

export default ProjectEdit;
