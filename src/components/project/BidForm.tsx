
import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { createBid } from '@/services/supabaseService';

interface BidFormProps {
  projectId: string;
  userId: string;
  onBidSuccess: () => void;
}

const BidForm: React.FC<BidFormProps> = ({ projectId, userId, onBidSuccess }) => {
  const { toast } = useToast();
  const [bidAmount, setBidAmount] = useState('');
  const [bidMessage, setBidMessage] = useState('');
  const [isBidding, setIsBidding] = useState(false);
  
  const handleSubmitBid = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!bidAmount || !bidMessage) {
      toast({
        title: "Missing Information",
        description: "Please provide both bid amount and message.",
        variant: "destructive"
      });
      return;
    }
    
    setIsBidding(true);
    try {
      if (!projectId) throw new Error("Project ID is missing");
      
      await createBid({
        project_id: projectId,
        freelancer_id: userId,
        amount: parseFloat(bidAmount),
        message: bidMessage
      });
      
      toast({
        title: "Success",
        description: "Your bid has been submitted successfully!"
      });
      
      onBidSuccess();
      
      setBidAmount('');
      setBidMessage('');
    } catch (error: any) {
      console.error('Error submitting bid:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to submit your bid. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsBidding(false);
    }
  };
  
  return (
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
  );
};

export default BidForm;
