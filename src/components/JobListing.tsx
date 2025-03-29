import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CalendarDays } from 'lucide-react';
import type { Job } from '@/services/apiService';

interface JobListingProps {
  job: Job;
  detailed?: boolean;
}

const JobListing: React.FC<JobListingProps> = ({ job, detailed = false }) => {
  const navigate = useNavigate();
  const formattedDate = new Date(job.createdAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric'
  });
  
  const handleClick = () => {
    if (!detailed) {
      navigate(`/projects/${job.id}`);
    }
  };
  
  return detailed ? (
    <Card className="w-full max-w-md mx-auto mb-6">
      <CardHeader>
        <div className="flex justify-between items-start">
          <div>
            <CardTitle className="text-xl">{job.title}</CardTitle>
            <CardDescription className="flex items-center mt-1 text-xs">
              <CalendarDays className="mr-1 h-3.5 w-3.5" />
              Posted {formattedDate}
            </CardDescription>
          </div>
          <div className="text-right">
            <span className="text-lg font-bold text-tg-primary">${job.budget}</span>
            <p className="text-xs text-muted-foreground">Budget</p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div>
            <h3 className="text-sm font-medium mb-1">Description</h3>
            <p className="text-sm text-foreground/90 whitespace-pre-line">
              {job.description}
            </p>
          </div>
          
          <div>
            <h3 className="text-sm font-medium mb-1">Skills Required</h3>
            <div className="flex flex-wrap gap-1.5">
              {job.skills.map((skill, index) => (
                <Badge key={index} variant="secondary">
                  {skill}
                </Badge>
              ))}
            </div>
          </div>
        </div>
      </CardContent>
      <CardFooter>
        <Button className="w-full bg-tg-primary hover:bg-tg-secondary">
          Apply for this Job
        </Button>
      </CardFooter>
    </Card>
  ) : (
    <Card 
      className="w-full hover:border-tg-primary/20 transition-colors cursor-pointer card-shadow"
      onClick={handleClick}
    >
      <CardHeader className="pb-2">
        <div className="flex justify-between items-center">
          <CardTitle className="text-base">{job.title}</CardTitle>
          <span className="font-semibold text-tg-primary">${job.budget}</span>
        </div>
        <CardDescription className="text-xs flex items-center">
          <CalendarDays className="mr-1 h-3.5 w-3.5" />
          Posted {formattedDate}
        </CardDescription>
      </CardHeader>
      <CardContent className="pb-3">
        <p className="text-sm text-foreground/80 line-clamp-2 mb-2">{job.description}</p>
        <div className="flex flex-wrap gap-1.5">
          {job.skills.map((skill, index) => (
            <Badge key={index} variant="outline" className="text-xs">
              {skill}
            </Badge>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default JobListing;
