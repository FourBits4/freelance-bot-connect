
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';

interface BidSubmittedCardProps {
  isAwarded: boolean;
}

export const BidSubmittedCard: React.FC<BidSubmittedCardProps> = ({ isAwarded }) => {
  if (isAwarded) return null;
  
  return (
    <Card className="bg-green-50">
      <CardContent className="pt-6">
        <p className="text-green-700 font-medium">You have submitted a bid for this project.</p>
        <p className="text-sm text-green-600 mt-2">The client will review all bids and may contact you for more information.</p>
      </CardContent>
    </Card>
  );
};

interface ProjectAwardedCardProps {
  awardedToName: string;
  awardedAt: string;
}

export const ProjectAwardedCard: React.FC<ProjectAwardedCardProps> = ({ awardedToName, awardedAt }) => {
  return (
    <Card className="bg-green-50">
      <CardHeader>
        <CardTitle className="text-green-700 flex items-center">
          <span className="mr-2">🏆</span>
          Project Awarded
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-green-600">
          This project has been awarded to <strong>{awardedToName}</strong> on {new Date(awardedAt).toLocaleDateString()}.
        </p>
      </CardContent>
    </Card>
  );
};

export const LoginRequiredCard: React.FC = () => {
  const navigate = useNavigate();
  
  return (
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
  );
};
