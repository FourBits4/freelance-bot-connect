
import React from 'react';
import JobListing from '@/components/JobListing';
import { ProjectWithProfiles } from '@/services/supabaseService';

interface ProjectInfoProps {
  project: ProjectWithProfiles;
  isAwarded: boolean;
  awardedToName: string;
}

const ProjectInfo: React.FC<ProjectInfoProps> = ({ project, isAwarded, awardedToName }) => {
  // Ensure budget is a number and created_at is a string for JobListing component
  const projectBudget = typeof project.budget === 'string' 
    ? parseFloat(project.budget) 
    : Number(project.budget);

  const projectCreatedAt = typeof project.created_at === 'string' 
    ? project.created_at 
    : new Date(project.created_at).toISOString();
    
  return (
    <JobListing 
      job={{
        id: project.id,
        title: project.title,
        description: project.description,
        budget: projectBudget,
        clientId: project.client_id,
        skills: project.skills || [],
        createdAt: projectCreatedAt
      }} 
      detailed={true} 
      isAwarded={isAwarded}
      awardedTo={isAwarded ? awardedToName : undefined}
    />
  );
};

export default ProjectInfo;
