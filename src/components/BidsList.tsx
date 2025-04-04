
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { ArrowUpDown, Clock, Check, X, Award } from 'lucide-react';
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
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [isAwarding, setIsAwarding] = useState(false);
  const [selectedBid, setSelectedBid] = useState<Bid | null>(null);
  
  const sortedBids = [...bids].sort((a, b) => {
    if (sortOrder === 'asc') {
      return a.amount - b.amount;
    } else {
      return b.amount - a.amount;
    }
  });
  
  const toggleSortOrder = () => {
    setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
  };
  
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };
  
  const getBidStatus = (status: string) => {
    switch (status) {
      case 'accepted':
        return {
          icon: <Check className="h-4 w-4 text-green-500" />,
          text: 'Accepted',
          className: 'text-green-500'
        };
      case 'rejected':
        return {
          icon: <X className="h-4 w-4 text-red-500" />,
          text: 'Rejected',
          className: 'text-red-500'
        };
      default:
        return {
          icon: <Clock className="h-4 w-4 text-amber-500" />,
          text: 'Pending',
          className: 'text-amber-500'
        };
    }
  };
  
  const handleAwardProject = async (bid: Bid) => {
    setIsAwarding(true);
    try {
      console.log(`Attempting to award project ${projectId} to freelancer ${bid.freelancer_id}`);
      // Explicitly pass the parameters to avoid ambiguity
      await awardProject(projectId, bid.freelancer_id);
      
      const freelancerName = bid.profiles?.full_name || 'freelancer';
      toast.success(`Project awarded to ${freelancerName} successfully!`);
      
      if (onAwardSuccess) {
        onAwardSuccess();
      }
    } catch (error: any) {
      console.error('Error awarding project:', error);
      toast.error(`Failed to award project: ${error.message || "Please try again."}`);
    } finally {
      setIsAwarding(false);
      setSelectedBid(null);
    }
  };
  
  if (bids.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Bids</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-center text-muted-foreground py-4">
            No bids have been submitted for this project yet.
          </p>
        </CardContent>
      </Card>
    );
  }
  
  return (
    <Card id="bids">
      <CardHeader className="pb-2">
        <div className="flex justify-between items-center">
          <CardTitle>Bids ({bids.length})</CardTitle>
          <Button 
            variant="ghost" 
            size="sm" 
            className="text-xs flex items-center" 
            onClick={toggleSortOrder}
          >
            Price {sortOrder === 'asc' ? 'Low to High' : 'High to Low'}
            <ArrowUpDown className="ml-1 h-3 w-3" />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {sortedBids.map(bid => {
            // Get freelancer name from nested profiles object
            const freelancerName = bid.profiles?.full_name || 'Anonymous Freelancer';
            const bidStatus = getBidStatus(bid.status);
            
            return (
              <div 
                key={bid.id} 
                className={`p-4 border rounded-md ${bid.status === 'accepted' ? 'bg-green-50 border-green-200' : ''}`}
              >
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <div className="font-medium text-foreground">
                      {freelancerName}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Bid placed on {formatDate(bid.created_at)}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-tg-primary">${bid.amount}</div>
                    <div className={`text-xs flex items-center justify-end ${bidStatus.className}`}>
                      {bidStatus.icon}
                      <span className="ml-1">{bidStatus.text}</span>
                    </div>
                  </div>
                </div>
                
                <div className="text-sm mt-2 p-3 bg-muted/50 rounded-md">
                  {bid.message || 'No message provided with this bid.'}
                </div>
                
                {isOwner && !isAwarded && bid.status === 'pending' && (
                  <div className="mt-3 text-right">
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button 
                          className="bg-tg-primary hover:bg-tg-secondary"
                          size="sm"
                          onClick={() => setSelectedBid(bid)}
                        >
                          <Award className="mr-1 h-4 w-4" />
                          Award Project
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Award Project</AlertDialogTitle>
                          <AlertDialogDescription>
                            Are you sure you want to award this project to <strong>{freelancerName}</strong>? 
                            This action cannot be undone, and all other bids will be rejected.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => {
                              if (selectedBid) {
                                handleAwardProject(selectedBid);
                              }
                            }}
                            disabled={isAwarding}
                            className="bg-tg-primary hover:bg-tg-secondary"
                          >
                            {isAwarding ? 'Awarding...' : 'Confirm Award'}
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
};

export default BidsList;
