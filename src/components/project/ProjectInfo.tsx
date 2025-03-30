
import React from 'react';
import JobListing from '@/components/JobListing';
import { ProjectWithProfiles } from '@/services/supabaseService';

interface ProjectInfoProps {
  project: ProjectWithProfiles;
  isAwarded: boolean;
  awardedToName: string;
}

const ProjectInfo: React.FC<ProjectInfoProps> = ({ project, isAwarded, awardedToName }) => {
  // Ensure budget is a number
  const projectBudget = typeof project.budget === 'string' 
    ? parseFloat(project.budget) 
    : Number(project.budget);

  // Ensure created_at is a string
  const projectCreatedAt = typeof project.created_at === 'string' 
    ? project.created_at 
    : new Date(project.created_at).toISOString();
    
  return (
    <JobListing 
      job={{
        id: parseInt(project.id),
        title: project.title,
        description: project.description,
        budget: projectBudget,
        clientId: parseInt(project.client_id),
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
