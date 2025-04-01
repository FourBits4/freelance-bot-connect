
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@/components/ui/use-toast';
import Header from '@/components/Header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PlusCircle, Edit, Eye, Award } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { Project, getProjectsByClientId } from '@/services/supabaseService';
import { toast } from 'sonner';

const ClientProjects = () => {
  const navigate = useNavigate();
  const { toast: uiToast } = useToast();
  const { user } = useAuth();
  
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    const fetchProjects = async () => {
      if (!user) {
        navigate('/auth');
        return;
      }
      
      setLoading(true);
      try {
        const clientProjects = await getProjectsByClientId(user.id);
        setProjects(clientProjects);
      } catch (error) {
        console.error('Error fetching projects:', error);
        uiToast({
          title: "Error",
          description: "Failed to load your projects. Please try again.",
          variant: "destructive"
        });
      } finally {
        setLoading(false);
      }
    };
    
    fetchProjects();
  }, [user, navigate, uiToast]);
  
  const handleCreateProject = () => {
    navigate('/');
    toast.info('Use the "Post Job" button on the home page to create a new project');
  };
  
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };
  
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'open':
        return <Badge className="bg-blue-500">Open</Badge>;
      case 'awarded':
        return <Badge className="bg-green-500">Awarded</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };
  
  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 container py-8">
          <div className="space-y-4">
            <div className="bg-muted rounded-md h-10 w-1/3 animate-pulse-light" />
            <div className="bg-muted rounded-md h-40 animate-pulse-light" />
            <div className="bg-muted rounded-md h-40 animate-pulse-light" />
          </div>
        </main>
      </div>
    );
  }
  
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 container py-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">My Projects</h1>
          <Button 
            onClick={handleCreateProject}
            className="bg-tg-primary hover:bg-tg-secondary"
          >
            <PlusCircle className="mr-2 h-4 w-4" />
            Create New Project
          </Button>
        </div>
        
        {projects.length > 0 ? (
          <div className="space-y-4">
            {projects.map((project) => (
              <Card key={project.id} className="overflow-hidden">
                <CardHeader className="pb-3">
                  <div className="flex justify-between items-start">
                    <CardTitle className="text-lg">{project.title}</CardTitle>
                    {getStatusBadge(project.status)}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Posted on {formatDate(project.created_at)}
                  </p>
                </CardHeader>
                <CardContent>
                  <p className="text-sm line-clamp-2 mb-3">{project.description}</p>
                  
                  <div className="flex items-center mb-4">
                    <span className="font-semibold text-tg-primary">Budget: ${project.budget}</span>
                    <div className="flex-1" />
                    <div className="flex flex-wrap gap-1">
                      {project.skills?.map((skill) => (
                        <Badge key={skill} variant="outline" className="text-xs">{skill}</Badge>
                      ))}
                    </div>
                  </div>
                  
                  <div className="flex justify-end space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => navigate(`/projects/${project.id}`)}
                    >
                      <Eye className="mr-1 h-4 w-4" />
                      View
                    </Button>
                    
                    {project.status === 'open' && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => navigate(`/projects/${project.id}/edit`)}
                      >
                        <Edit className="mr-1 h-4 w-4" />
                        Edit
                      </Button>
                    )}
                    
                    {project.status === 'open' && (
                      <Button
                        size="sm"
                        className="bg-tg-primary hover:bg-tg-secondary"
                        onClick={() => navigate(`/projects/${project.id}#bids`)}
                      >
                        <Award className="mr-1 h-4 w-4" />
                        View Bids
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="text-center p-8">
            <p className="mb-4 text-muted-foreground">You haven't posted any projects yet.</p>
            <Button 
              onClick={handleCreateProject}
              className="bg-tg-primary hover:bg-tg-secondary"
            >
              <PlusCircle className="mr-2 h-4 w-4" />
              Create Your First Project
            </Button>
          </Card>
        )}
      </main>
    </div>
  );
};

export default ClientProjects;
