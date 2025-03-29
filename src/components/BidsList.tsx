
import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Check, Calendar, User } from 'lucide-react';
import { toast } from 'sonner';
import { Bid } from '@/services/supabaseService';
import { awardProject } from '@/services/supabaseService';

interface BidsListProps {
  bids: Bid[];
  projectId: string;
  isOwner: boolean;
  isAwarded: boolean;
  onAwardSuccess: () => void;
}

const BidsList = ({ bids, projectId, isOwner, isAwarded, onAwardSuccess }: BidsListProps) => {
  const [awarding, setAwarding] = useState<string | null>(null);
  
  if (bids.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">No Bids Yet</CardTitle>
          <CardDescription>There are no bids on this project yet.</CardDescription>
        </CardHeader>
      </Card>
    );
  }
  
  const handleAward = async (freelancerId: string) => {
    try {
      setAwarding(freelancerId);
      await awardProject(projectId, freelancerId);
      toast.success("Project awarded successfully!");
      onAwardSuccess();
    } catch (error) {
      console.error("Error awarding project:", error);
      toast.error("Failed to award project. Please try again.");
    } finally {
      setAwarding(null);
    }
  };
  
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    });
  };
  
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold mb-2">Bids ({bids.length})</h3>
      
      {bids.map((bid) => {
        // Using type assertion to get the profiles data
        const profileData = (bid as any).profiles || { full_name: 'Freelancer', avatar_url: 'https://placehold.co/40' };
        
        return (
          <Card key={bid.id} className={`${bid.status === 'accepted' ? 'border-green-500' : ''}`}>
            <CardHeader className="pb-2">
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 bg-gray-200 rounded-full overflow-hidden">
                    <img 
                      src={profileData.avatar_url || 'https://placehold.co/40'} 
                      alt={profileData.full_name || 'Freelancer'} 
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <CardTitle className="text-base">{profileData.full_name || 'Freelancer'}</CardTitle>
                    <CardDescription className="flex items-center text-xs">
                      <Calendar className="mr-1 h-3 w-3" />
                      Bid on {formatDate(bid.created_at)}
                    </CardDescription>
                  </div>
                </div>
                <div className="text-right">
                  <span className="font-bold text-lg">${bid.amount}</span>
                  {bid.status !== 'pending' && (
                    <Badge className={bid.status === 'accepted' ? 'bg-green-500' : 'bg-gray-500'}>
                      {bid.status === 'accepted' ? 'Awarded' : 'Rejected'}
                    </Badge>
                  )}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm mb-3">{bid.message}</p>
              
              {isOwner && !isAwarded && bid.status === 'pending' && (
                <Button 
                  onClick={() => handleAward(bid.freelancer_id)}
                  className="mt-2 w-full bg-tg-primary hover:bg-tg-secondary"
                  disabled={!!awarding}
                >
                  {awarding === bid.freelancer_id ? (
                    'Awarding...'
                  ) : (
                    <>
                      <Check className="mr-2 h-4 w-4" />
                      Award Project
                    </>
                  )}
                </Button>
              )}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
};

export default BidsList;
