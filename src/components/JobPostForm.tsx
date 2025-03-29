
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/context/AuthContext';
import { createProject } from '@/services/supabaseService';
import { toast } from 'sonner';

type FormValues = {
  title: string;
  description: string;
  budget: string;
  skills: string;
};

const JobPostForm = ({ onSuccess }: { onSuccess: () => void }) => {
  const { user } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormValues>({
    defaultValues: {
      title: '',
      description: '',
      budget: '',
      skills: ''
    }
  });
  
  const onSubmit = async (data: FormValues) => {
    if (!user) {
      toast.error('You must be logged in to post a job');
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      const skillsArray = data.skills
        .split(',')
        .map(skill => skill.trim())
        .filter(skill => skill.length > 0);
      
      await createProject({
        title: data.title,
        description: data.description,
        budget: parseFloat(data.budget),
        client_id: user.id,
        skills: skillsArray
      });
      
      reset();
      toast.success('Job posted successfully!');
      onSuccess();
    } catch (error) {
      console.error('Error posting job:', error);
      toast.error('Failed to post job. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };
  
  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="title">Job Title</Label>
        <Input
          id="title"
          {...register('title', { required: 'Title is required' })}
          placeholder="e.g. Website Development"
          disabled={isSubmitting}
        />
        {errors.title && (
          <p className="text-sm text-destructive">{errors.title.message}</p>
        )}
      </div>
      
      <div className="space-y-2">
        <Label htmlFor="description">Job Description</Label>
        <Textarea
          id="description"
          {...register('description', { required: 'Description is required' })}
          placeholder="Describe the job requirements and expectations"
          className="min-h-32"
          disabled={isSubmitting}
        />
        {errors.description && (
          <p className="text-sm text-destructive">{errors.description.message}</p>
        )}
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="budget">Budget (USD)</Label>
          <Input
            id="budget"
            type="number"
            step="0.01"
            min="1"
            {...register('budget', { 
              required: 'Budget is required',
              min: { value: 1, message: 'Budget must be at least $1' }
            })}
            placeholder="100.00"
            disabled={isSubmitting}
          />
          {errors.budget && (
            <p className="text-sm text-destructive">{errors.budget.message}</p>
          )}
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="skills">Skills Required (comma separated)</Label>
          <Input
            id="skills"
            {...register('skills', { required: 'At least one skill is required' })}
            placeholder="e.g. React, JavaScript, UI Design"
            disabled={isSubmitting}
          />
          {errors.skills && (
            <p className="text-sm text-destructive">{errors.skills.message}</p>
          )}
        </div>
      </div>
      
      <div className="flex justify-end">
        <Button 
          type="submit" 
          disabled={isSubmitting}
          className="bg-tg-primary hover:bg-tg-secondary"
        >
          {isSubmitting ? 'Posting...' : 'Post Job'}
        </Button>
      </div>
    </form>
  );
};

export default JobPostForm;
