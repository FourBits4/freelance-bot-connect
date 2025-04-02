
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useToast } from '@/components/ui/use-toast';
import { toast } from 'sonner';
import Header from '@/components/Header';
import JobListing from '@/components/JobListing';
import BidsList from '@/components/BidsList';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ArrowLeft, Award, Edit, Trash2 } from 'lucide-react';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { useAuth } from '@/context/AuthContext';
import { 
  getProjectById, 
  getBidsByProjectId, 
  createBid,
  deleteProject,
  Project, 
  Bid 
} from '@/services/supabaseService';

const ProjectDetails = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast: uiToast } = useToast();
  const { user } = useAuth();
  
  const [project, setProject] = useState<Project | null>(null);
  const [bids, setBids] = useState<Bid[]>([]);
  const [loading, setLoading] = useState(true);
  const [bidAmount, setBidAmount] = useState('');
  const [bidMessage, setBidMessage] = useState('');
  const [isBidding, setIsBidding] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [hasBid, setHasBid] = useState(false);
  
  useEffect(() => {
    const fetchData = async () => {
      if (!id) return;
      
      setLoading(true);
      try {
        console.log('Fetching project with ID:', id);
        const [projectData, bidsData] = await Promise.all([
          getProjectById(id),
          getBidsByProjectId(id)
        ]);
        
        console.log('Fetched project data:', projectData);
        console.log('Fetched bids data:', bidsData);
        
        setProject(projectData);
        setBids(bidsData);
        
        // Check if current user has already bid
        if (user) {
          setHasBid(bidsData.some(bid => bid.freelancer_id === user.id));
        }
      } catch (error) {
        console.error('Error fetching data:', error);
        uiToast({
          title: "Error",
          description: "Failed to load project details. Please try again.",
          variant: "destructive"
        });
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, [id, user, uiToast]);
  
  const handleSubmitBid = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) {
      uiToast({
        title: "Authentication Required",
        description: "You need to be logged in to submit a bid.",
        variant: "destructive"
      });
      return;
    }
    
    if (!bidAmount || !bidMessage) {
      uiToast({
        title: "Missing Information",
        description: "Please provide both bid amount and message.",
        variant: "destructive"
      });
      return;
    }
    
    setIsBidding(true);
    try {
      if (!id) throw new Error("Project ID is missing");
      
      await createBid({
        project_id: id,
        freelancer_id: user.id,
        amount: parseFloat(bidAmount),
        message: bidMessage
      });
      
      toast.success("Your bid has been submitted successfully!");
      
      // Refresh bids
      const updatedBids = await getBidsByProjectId(id);
      setBids(updatedBids);
      setHasBid(true);
      
      setBidAmount('');
      setBidMessage('');
    } catch (error: any) {
      console.error('Error submitting bid:', error);
      uiToast({
        title: "Error",
        description: error.message || "Failed to submit your bid. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsBidding(false);
    }
  };
  
  const handleAwardSuccess = async () => {
    if (!id) return;
    
    try {
      const updatedProject = await getProjectById(id);
      setProject(updatedProject);
      
      const updatedBids = await getBidsByProjectId(id);
      setBids(updatedBids);
    } catch (error) {
      console.error('Error refreshing data:', error);
    }
  };

  const handleDeleteProject = async () => {
    if (!id) return;
    
    setIsDeleting(true);
    try {
      await deleteProject(id);
      toast.success("Project deleted successfully");
      navigate('/client/projects');
    } catch (error: any) {
      console.error('Error deleting project:', error);
      uiToast({
        title: "Error",
        description: error.message || "Failed to delete the project. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsDeleting(false);
    }
  };
  
  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 container py-8">
          <div className="space-y-4">
            <div className="bg-muted rounded-md h-40 animate-pulse-light" />
            <div className="bg-muted rounded-md h-60 animate-pulse-light" />
          </div>
        </main>
      </div>
    );
  }
  
  if (!project) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 container py-8 text-center">
          <h2 className="text-2xl font-bold mb-4">Project Not Found</h2>
          <p className="text-muted-foreground mb-6">The project you're looking for doesn't exist or has been removed.</p>
          <Button onClick={() => navigate('/')}>Back to Home</Button>
        </main>
      </div>
    );
  }
  
  const isOwner = user?.id === project.client_id;
  const isAwarded = project.status === 'awarded';
  const canBid = user && !isOwner && !hasBid && !isAwarded && user.user_metadata?.user_type === 'freelancer';

  // Format deadline if it exists
  const formattedDeadline = project.deadline ? new Date(project.deadline).toLocaleDateString() : 'No deadline set';

  // Get the freelancer's name if the project is awarded
  const awardedToName = project.awarded_to && project.freelancer ? project.freelancer.full_name : undefined;
  
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 container py-6">
        <Button 
          variant="ghost" 
          size="sm" 
          className="mb-4"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2">
            <div className="flex justify-between items-start mb-4">
              <h1 className="text-2xl font-bold">{project.title}</h1>
              {isOwner && (
                <div className="flex gap-2">
                  {project.status === 'open' && (
                    <Button 
                      onClick={() => navigate(`/projects/${project.id}/edit`)}
                      variant="outline"
                      size="sm"
                    >
                      <Edit className="mr-1 h-4 w-4" />
                      Edit
                    </Button>
                  )}
                  
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button 
                        variant="destructive"
                        size="sm"
                      >
                        <Trash2 className="mr-1 h-4 w-4" />
                        Delete
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete Project</AlertDialogTitle>
                        <AlertDialogDescription>
                          Are you sure you want to delete this project? This action cannot be undone.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction 
                          onClick={handleDeleteProject} 
                          className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                          disabled={isDeleting}
                        >
                          {isDeleting ? 'Deleting...' : 'Delete'}
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              )}
            </div>
            
            <JobListing 
              job={{
                id: project.id,
                title: project.title,
                description: project.description,
                budget: project.budget,
                deadline: project.deadline,
                clientId: project.client_id,
                skills: project.skills || [],
                createdAt: project.created_at
              }} 
              detailed={true} 
              isAwarded={isAwarded}
              awardedTo={awardedToName}
            />
            
            {/* List of bids (only visible to project owner) */}
            {(isOwner || hasBid) && (
              <div className="mt-6">
                <BidsList 
                  bids={bids} 
                  projectId={project.id} 
                  isOwner={isOwner} 
                  isAwarded={isAwarded}
                  onAwardSuccess={handleAwardSuccess}
                />
              </div>
            )}
          </div>
          
          <div>
            {canBid && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Submit Your Bid</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmitBid} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="bidAmount">Your Bid Amount ($)</Label>
                      <Input
                        id="bidAmount"
                        type="number"
                        min="1"
                        step="0.01"
                        placeholder="Enter amount"
                        value={bidAmount}
                        onChange={(e) => setBidAmount(e.target.value)}
                        required
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="bidMessage">Cover Letter</Label>
                      <Textarea
                        id="bidMessage"
                        placeholder="Explain why you're the right fit for this job..."
                        value={bidMessage}
                        onChange={(e) => setBidMessage(e.target.value)}
                        className="min-h-[120px]"
                        required
                      />
                    </div>
                    
                    <Button 
                      type="submit"
                      className="w-full bg-tg-primary hover:bg-tg-secondary"
                      disabled={isBidding}
                    >
                      {isBidding ? 'Submitting...' : 'Submit Bid'}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            )}
            
            {hasBid && !isAwarded && (
              <Card className="bg-green-50">
                <CardContent className="pt-6">
                  <p className="text-green-700 font-medium">You have submitted a bid for this project.</p>
                  <p className="text-sm text-green-600 mt-2">The client will review all bids and may contact you for more information.</p>
                </CardContent>
              </Card>
            )}
            
            {isAwarded && (
              <Card className="bg-green-50">
                <CardHeader>
                  <CardTitle className="text-green-700 flex items-center">
                    <Award className="mr-2 h-5 w-5" />
                    Project Awarded
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-green-600">
                    This project has been awarded to <strong>{awardedToName || 'a freelancer'}</strong> 
                    {project.awarded_at && ` on ${new Date(project.awarded_at).toLocaleDateString()}`}.
                  </p>
                </CardContent>
              </Card>
            )}
            
            {!user && (
              <Card>
                <CardContent className="pt-6">
                  <p className="text-center mb-4">Please log in to bid on this project</p>
                  <Button 
                    onClick={() => navigate('/auth')}
                    className="w-full bg-tg-primary hover:bg-tg-secondary"
                  >
                    Login / Register
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default ProjectDetails;
