
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CalendarDays, Award, Clock } from 'lucide-react';
import type { Job } from '@/services/apiService';

interface JobListingProps {
  job: Job;
  detailed?: boolean;
  isAwarded?: boolean;
  awardedTo?: string;
}

const JobListing: React.FC<JobListingProps> = ({ job, detailed = false, isAwarded = false, awardedTo }) => {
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

  // Format the deadline if it exists
  const formattedDeadline = job.deadline ? new Date(job.deadline).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  }) : null;
  
  return detailed ? (
    <Card className="w-full mb-6">
      <CardHeader>
        <div className="flex justify-between items-start">
          <div>
            <div className="flex items-center gap-2">
              <CardTitle className="text-xl">{job.title}</CardTitle>
              {isAwarded && (
                <Badge className="bg-green-500">Awarded</Badge>
              )}
            </div>
            <CardDescription className="flex items-center mt-1 text-xs">
              <CalendarDays className="mr-1 h-3.5 w-3.5" />
              Posted {formattedDate}
              {formattedDeadline && (
                <span className="ml-3 flex items-center">
                  <Clock className="mr-1 h-3.5 w-3.5" />
                  Due {formattedDeadline}
                </span>
              )}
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
          {isAwarded && awardedTo && (
            <div className="bg-green-50 p-3 rounded-md flex items-center">
              <Award className="text-green-600 mr-2 h-5 w-5" />
              <p className="text-green-700 text-sm">This project was awarded to <strong>{awardedTo}</strong></p>
            </div>
          )}
          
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
      {!isAwarded && (
        <CardFooter>
          <Button className="w-full bg-tg-primary hover:bg-tg-secondary">
            Apply for this Job
          </Button>
        </CardFooter>
      )}
    </Card>
  ) : (
    <Card 
      className={`w-full hover:border-tg-primary/20 transition-colors cursor-pointer card-shadow ${isAwarded ? 'border-green-500' : ''}`}
      onClick={handleClick}
    >
      <CardHeader className="pb-2">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2">
            <CardTitle className="text-base">{job.title}</CardTitle>
            {isAwarded && (
              <Badge className="bg-green-500 text-xs">Awarded</Badge>
            )}
          </div>
          <span className="font-semibold text-tg-primary">${job.budget}</span>
        </div>
        <CardDescription className="text-xs flex items-center">
          <CalendarDays className="mr-1 h-3.5 w-3.5" />
          Posted {formattedDate}
          {formattedDeadline && (
            <span className="ml-3 flex items-center">
              <Clock className="mr-1 h-3.5 w-3.5" />
              Due {formattedDeadline}
            </span>
          )}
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
