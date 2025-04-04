import React, { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { useToast } from '@/components/ui/use-toast';
import { toast } from 'sonner';
import { createProject } from '@/services/supabaseService';
import { useAuth } from '@/context/AuthContext';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { X } from 'lucide-react';

const formSchema = z.object({
  title: z.string().min(5, { message: 'Title must be at least 5 characters.' }),
  description: z.string().min(20, { message: 'Description must be at least 20 characters.' }),
  budget: z.coerce.number().positive({ message: 'Budget must be a positive number.' }),
  skills: z.array(z.string()).optional(),
  deadline: z.string().optional(),
});

interface JobPostFormProps {
  defaultValues?: {
    title: string;
    description: string;
    budget: number | string;
    skills: string[];
    deadline?: string;
  };
  onCancel: () => void;
  onCreate: (formData: {
    title: string;
    description: string;
    budget: string | number;
    skills: string[];
    deadline?: string;
  }) => void;
}

const JobPostForm: React.FC<JobPostFormProps> = ({ defaultValues, onCancel, onCreate }) => {
  const { toast: uiToast } = useToast();
  const { user } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [skillInput, setSkillInput] = useState('');
  
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: '',
      description: '',
      budget: 0,
      skills: [],
      deadline: '',
    },
  });
  
  const handleAddSkill = () => {
    if (!skillInput.trim()) return;
    
    const currentSkills = form.getValues('skills') || [];
    if (!currentSkills.includes(skillInput.trim())) {
      form.setValue('skills', [...currentSkills, skillInput.trim()]);
    }
    setSkillInput('');
  };
  
  const handleRemoveSkill = (skill: string) => {
    const currentSkills = form.getValues('skills') || [];
    form.setValue('skills', currentSkills.filter(s => s !== skill));
  };
  
  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    if (!user) {
      uiToast({
        title: "Authentication Required",
        description: "You need to be logged in to post a job.",
        variant: "destructive"
      });
      return;
    }
    
    setIsSubmitting(true);
    try {
      await createProject({
        title: values.title,
        description: values.description,
        budget: values.budget,
        client_id: user.id,
        skills: values.skills || [],
        deadline: values.deadline
      });
      
      toast.success("Your job post has been created successfully!");
      form.reset();
      onCreate({
        title: values.title,
        description: values.description,
        budget: values.budget,
        skills: values.skills || [],
        deadline: values.deadline
      });
      onCancel();
    } catch (error: any) {
      console.error('Error posting job:', error);
      uiToast({
        title: "Error",
        description: error.message || "Failed to create job post. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };
  
  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Job Title</FormLabel>
              <FormControl>
                <Input placeholder="Enter job title" {...field} />
              </FormControl>
              <FormDescription>
                A clear, descriptive title will attract more freelancers.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Job Description</FormLabel>
              <FormControl>
                <Textarea 
                  placeholder="Describe your job in detail..." 
                  className="min-h-[120px]" 
                  {...field} 
                />
              </FormControl>
              <FormDescription>
                Provide details about requirements, deliverables, and timeline.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <FormField
          control={form.control}
          name="budget"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Budget (USD)</FormLabel>
              <FormControl>
                <Input type="number" min="1" step="0.01" {...field} />
              </FormControl>
              <FormDescription>
                Set a realistic budget for your job.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <FormField
          control={form.control}
          name="skills"
          render={() => (
            <FormItem>
              <FormLabel>Required Skills</FormLabel>
              <div className="flex gap-2">
                <Input
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  placeholder="Add skill"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddSkill();
                    }
                  }}
                />
                <Button 
                  type="button" 
                  onClick={handleAddSkill}
                  size="sm"
                >
                  Add
                </Button>
              </div>
              <div className="flex flex-wrap gap-2 mt-2">
                {form.watch('skills')?.map((skill) => (
                  <Badge key={skill} className="px-3 py-1">
                    {skill}
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="h-5 w-5 p-0 ml-1"
                      onClick={() => handleRemoveSkill(skill)}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </Badge>
                ))}
              </div>
              <FormDescription>
                List the skills required for this job.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <FormField
          control={form.control}
          name="deadline"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Deadline</FormLabel>
              <FormControl>
                <Input type="date" {...field} />
              </FormControl>
              <FormDescription>
                Set a deadline for your job.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <div className="flex justify-end pt-2">
          <Button
            type="submit"
            className="bg-tg-primary hover:bg-tg-secondary"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Posting...' : 'Post Job'}
          </Button>
        </div>
      </form>
    </Form>
  );
};

export default JobPostForm;
