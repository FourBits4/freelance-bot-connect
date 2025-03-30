
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';
import Header from '@/components/Header';
import BidsList from '@/components/BidsList';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { 
  getProjectById, 
  getBidsByProjectId, 
  ProjectWithProfiles,
  Bid 
} from '@/services/supabaseService';

// Import our new components
import ProjectInfo from '@/components/project/ProjectInfo';
import BidForm from '@/components/project/BidForm';
import { BidSubmittedCard, ProjectAwardedCard, LoginRequiredCard } from '@/components/project/ProjectStatusCards';
import { ProjectLoading, ProjectNotFound } from '@/components/project/ProjectLoadingStates';

const ProjectDetails = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();
  
  const [project, setProject] = useState<ProjectWithProfiles | null>(null);
  const [bids, setBids] = useState<Bid[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasBid, setHasBid] = useState(false);
  
  useEffect(() => {
    const fetchData = async () => {
      if (!id) return;
      
      setLoading(true);
      try {
        const projectData = await getProjectById(id);
        const bidsData = await getBidsByProjectId(id);
        
        setProject(projectData);
        setBids(bidsData);
        
        // Check if current user has already bid
        if (user) {
          setHasBid(bidsData.some(bid => bid.freelancer_id === user.id));
        }
      } catch (error) {
        console.error('Error fetching data:', error);
        toast({
          title: "Error",
          description: "Failed to load project details. Please try again.",
          variant: "destructive"
        });
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, [id, user, toast]);
  
  const handleBidSuccess = async () => {
    if (!id) return;
    
    try {
      // Refresh bids
      const updatedBids = await getBidsByProjectId(id);
      setBids(updatedBids);
      setHasBid(true);
    } catch (error) {
      console.error('Error refreshing bids:', error);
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
  
  if (loading) {
    return <ProjectLoading />;
  }
  
  if (!project) {
    return <ProjectNotFound />;
  }
  
  const isOwner = user?.id === project.client_id;
  const isAwarded = project.status === 'awarded';
  const canBid = user && !isOwner && !hasBid && !isAwarded && user.user_metadata?.user_type === 'freelancer';
  
  // Get client name from the joined profiles table
  const clientName = project.client?.full_name || 'Unknown Client';
  const awardedToName = project.freelancer?.full_name || 'Unknown Freelancer';
  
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
            {/* Project information */}
            <ProjectInfo 
              project={project}
              isAwarded={isAwarded}
              awardedToName={awardedToName}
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
              <BidForm 
                projectId={project.id} 
                userId={user.id} 
                onBidSuccess={handleBidSuccess} 
              />
            )}
            
            {hasBid && !isAwarded && (
              <BidSubmittedCard isAwarded={isAwarded} />
            )}
            
            {isAwarded && (
              <ProjectAwardedCard 
                awardedToName={awardedToName} 
                awardedAt={project.awarded_at as string} 
              />
            )}
            
            {!user && (
              <LoginRequiredCard />
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default ProjectDetails;
