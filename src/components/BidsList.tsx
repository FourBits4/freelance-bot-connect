
import React, { useState } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { useToast } from './ui/use-toast';
import { Check, Clock, X } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { formatDistanceToNow } from 'date-fns';
import { Bid, awardProject } from '@/services/supabaseService';

interface BidsListProps {
  bids: Bid[];
  projectId: string;
  isOwner: boolean;
  isAwarded: boolean;
  onAwardSuccess?: () => void;
}

const BidsList: React.FC<BidsListProps> = ({ 
  bids, 
  projectId, 
  isOwner, 
  isAwarded,
  onAwardSuccess 
}) => {
  const { toast } = useToast();
  const [awardDialogOpen, setAwardDialogOpen] = useState(false);
  const [selectedBid, setSelectedBid] = useState<Bid | null>(null);
  const [isAwarding, setIsAwarding] = useState(false);
  
  if (bids.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Bids</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-center py-6">No bids have been submitted yet.</p>
        </CardContent>
      </Card>
    );
  }
  
  const handleAwardClick = (bid: Bid) => {
    setSelectedBid(bid);
    setAwardDialogOpen(true);
  };
  
  const handleConfirmAward = async () => {
    if (!selectedBid) return;
    
    setIsAwarding(true);
    try {
      await awardProject(projectId, selectedBid.freelancer_id);
      
      toast({
        title: "Success",
        description: "Project awarded successfully!"
      });
      
      if (onAwardSuccess) {
        onAwardSuccess();
      }
      
      setAwardDialogOpen(false);
    } catch (error: any) {
      console.error('Error awarding project:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to award project. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsAwarding(false);
    }
  };
  
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'accepted':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
            <Check className="w-3 h-3 mr-1" />
            Accepted
          </span>
        );
      case 'rejected':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
            <X className="w-3 h-3 mr-1" />
            Rejected
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
            <Clock className="w-3 h-3 mr-1" />
            Pending
          </span>
        );
    }
  };
  
  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Bids ({bids.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {bids.map((bid) => {
              // Safely access the profiles data
              const freelancerName = bid.profiles ? bid.profiles.full_name : 'Unknown Freelancer';
              const bidTime = formatDistanceToNow(new Date(bid.created_at), { addSuffix: true });
              
              return (
                <div 
                  key={bid.id} 
                  className={`p-4 border rounded-lg ${bid.status === 'accepted' ? 'bg-green-50 border-green-200' : ''}`}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="font-medium">{freelancerName}</div>
                      <div className="text-sm text-muted-foreground">Bid: ${parseFloat(bid.amount.toString()).toFixed(2)}</div>
                      <div className="text-xs text-muted-foreground">{bidTime}</div>
                    </div>
                    <div className="flex items-center space-x-2">
                      {getStatusBadge(bid.status)}
                      {isOwner && !isAwarded && bid.status === 'pending' && (
                        <Button 
                          onClick={() => handleAwardClick(bid)} 
                          size="sm"
                          className="bg-tg-primary hover:bg-tg-secondary"
                        >
                          Award
                        </Button>
                      )}
                    </div>
                  </div>
                  {bid.message && (
                    <div className="mt-3 p-3 bg-slate-50 rounded text-sm">
                      {bid.message}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
      
      <Dialog open={awardDialogOpen} onOpenChange={setAwardDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Award Project</DialogTitle>
            <DialogDescription>
              Are you sure you want to award this project to{' '}
              <span className="font-medium">
                {selectedBid?.profiles ? selectedBid.profiles.full_name : 'this freelancer'}
              </span>?
              This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAwardDialogOpen(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleConfirmAward} 
              disabled={isAwarding}
              className="bg-tg-primary hover:bg-tg-secondary"
            >
              {isAwarding ? 'Awarding...' : 'Confirm Award'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default BidsList;
