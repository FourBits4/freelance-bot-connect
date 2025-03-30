import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MessageSquare } from 'lucide-react';
import type { Freelancer } from '@/services/apiService';

interface FreelancerProfileProps {
  freelancer: Freelancer;
  detailed?: boolean;
}

const FreelancerProfile: React.FC<FreelancerProfileProps> = ({ freelancer, detailed = false }) => {
  const navigate = useNavigate();
  
  const handleClick = () => {
    if (!detailed) {
      navigate(`/freelancers/${freelancer.id.toString()}`);
    }
  };
  
  return detailed ? (
    <Card className="w-full max-w-md mx-auto mb-6">
      <CardHeader className="pb-4">
        <div className="flex items-start gap-4">
          <img 
            src={freelancer.profilePicture || 'https://placehold.co/150'} 
            alt={freelancer.name} 
            className="rounded-full w-16 h-16 object-cover"
          />
          <div>
            <CardTitle className="text-xl">{freelancer.name}</CardTitle>
            <p className="text-tg-primary font-medium">${freelancer.hourlyRate}/hr</p>
            <div className="flex flex-wrap gap-1.5 mt-2">
              {freelancer.skills.map((skill, index) => (
                <Badge key={index} variant="secondary" className="text-xs">
                  {skill}
                </Badge>
              ))}
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <CardDescription className="text-foreground/90 whitespace-pre-line">
          {freelancer.bio}
        </CardDescription>
        
        <div className="mt-6 flex gap-2">
          <Button className="flex-1 bg-tg-primary hover:bg-tg-secondary">
            <MessageSquare className="mr-2 h-4 w-4" />
            Contact
          </Button>
          <Button variant="outline" className="flex-1">
            View Portfolio
          </Button>
        </div>
      </CardContent>
    </Card>
  ) : (
    <Card 
      className="w-full hover:border-tg-primary/20 transition-colors cursor-pointer card-shadow" 
      onClick={handleClick}
    >
      <CardHeader className="pb-2">
        <div className="flex items-center gap-3">
          <img 
            src={freelancer.profilePicture || 'https://placehold.co/150'} 
            alt={freelancer.name} 
            className="rounded-full w-10 h-10 object-cover"
          />
          <div>
            <CardTitle className="text-base">{freelancer.name}</CardTitle>
            <CardDescription className="text-xs">${freelancer.hourlyRate}/hr</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-foreground/80 line-clamp-2">{freelancer.bio}</p>
        <div className="flex flex-wrap gap-1.5 mt-2">
          {freelancer.skills.slice(0, 3).map((skill, index) => (
            <Badge key={index} variant="outline" className="text-xs px-1.5 py-0">
              {skill}
            </Badge>
          ))}
          {freelancer.skills.length > 3 && (
            <Badge variant="outline" className="text-xs px-1.5 py-0">+{freelancer.skills.length - 3}</Badge>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default FreelancerProfile;
