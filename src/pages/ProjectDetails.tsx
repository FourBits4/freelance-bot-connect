
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useToast } from '@/components/ui/use-toast';
import Header from '@/components/Header';
import JobListing from '@/components/JobListing';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ArrowLeft } from 'lucide-react';
import { getJobById, submitBid, type Job } from '@/services/apiService';
import { getTelegramUser } from '@/services/telegramAuth';

const ProjectDetails = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [bidAmount, setBidAmount] = useState('');
  const [bidMessage, setBidMessage] = useState('');
  const [isBidding, setIsBidding] = useState(false);
  
  const user = getTelegramUser();
  
  useEffect(() => {
    const fetchJobDetails = async () => {
      if (!id) return;
      
      setLoading(true);
      try {
        const jobData = await getJobById(parseInt(id));
        setJob(jobData);
      } catch (error) {
        console.error('Error fetching job details:', error);
        toast({
          title: "Error",
          description: "Failed to load job details. Please try again.",
          variant: "destructive"
        });
      } finally {
        setLoading(false);
      }
    };
    
    fetchJobDetails();
  }, [id, toast]);
  
  const handleSubmitBid = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) {
      toast({
        title: "Authentication Required",
        description: "You need to be logged in to submit a bid.",
        variant: "destructive"
      });
      return;
    }
    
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
      await submitBid({
        jobId: parseInt(id || '0'),
        freelancerId: user.id,
        amount: parseFloat(bidAmount),
        message: bidMessage,
        status: 'pending',
        createdAt: new Date().toISOString()
      });
      
      toast({
        title: "Success",
        description: "Your bid has been submitted successfully!"
      });
      
      setBidAmount('');
      setBidMessage('');
    } catch (error) {
      console.error('Error submitting bid:', error);
      toast({
        title: "Error",
        description: "Failed to submit your bid. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsBidding(false);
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
  
  if (!job) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 container py-8 text-center">
          <h2 className="text-2xl font-bold mb-4">Job Not Found</h2>
          <p className="text-muted-foreground mb-6">The job you're looking for doesn't exist or has been removed.</p>
          <Button onClick={() => navigate('/')}>Back to Home</Button>
        </main>
      </div>
    );
  }
  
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
        
        <div className="space-y-6">
          <JobListing job={job} detailed={true} />
          
          <Card className="max-w-md mx-auto">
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
                  disabled={isBidding || !user}
                >
                  {isBidding ? 'Submitting...' : 'Submit Bid'}
                </Button>
                
                {!user && (
                  <p className="text-sm text-destructive text-center">
                    You need to be logged in to submit a bid
                  </p>
                )}
              </form>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default ProjectDetails;
