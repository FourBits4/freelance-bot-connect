import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';
import { createProject } from '@/services/supabaseService';

const AVAILABLE_SKILLS = [
  'React', 'JavaScript', 'TypeScript', 'HTML', 'CSS', 'Node.js', 
  'Python', 'Java', 'PHP', 'Design', 'UI/UX', 'Figma', 'Illustrator',
  'Content Writing', 'SEO', 'Marketing', 'Flutter', 'React Native',
  'iOS', 'Android', 'Swift', 'Kotlin'
];

interface JobPostFormProps {
  onSuccess?: () => void;
}

const JobPostForm = ({ onSuccess }: JobPostFormProps) => {
  const { toast } = useToast();
  const { user } = useAuth();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [budget, setBudget] = useState('');
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  
  const handleSkillToggle = (skill: string) => {
    if (selectedSkills.includes(skill)) {
      setSelectedSkills(selectedSkills.filter(s => s !== skill));
    } else {
      setSelectedSkills([...selectedSkills, skill]);
    }
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) {
      toast({
        title: "Authentication Required",
        description: "You need to be logged in to post a job.",
        variant: "destructive"
      });
      return;
    }
    
    if (!title || !description || !budget || selectedSkills.length === 0) {
      toast({
        title: "Missing Information",
        description: "Please fill in all fields and select at least one skill.",
        variant: "destructive"
      });
      return;
    }
    
    setLoading(true);
    
    try {
      const budgetValue = parseFloat(budget);
      
      await createProject({
        title,
        description,
        budget: budgetValue,
        client_id: user.id,
        skills: selectedSkills
      });
      
      // Show success message
      sonnerToast.success("Job posted successfully!");
      
      // Reset form
      setTitle('');
      setDescription('');
      setBudget('');
      setSelectedSkills([]);
      
      // Call success callback if provided
      if (onSuccess) {
        onSuccess();
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to post job. Please try again.",
        variant: "destructive"
      });
      console.error(error);
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <Card className="w-full max-w-md mx-auto">
      <form onSubmit={handleSubmit}>
        <CardHeader>
          <CardTitle className="text-xl">Post a New Job</CardTitle>
        </CardHeader>
        
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Job Title</Label>
            <Input
              id="title"
              placeholder="e.g. Website Development"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="Describe the job in detail..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="min-h-[100px]"
              required
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="budget">Budget (USD)</Label>
            <Input
              id="budget"
              type="number"
              placeholder="e.g. 500"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              min="1"
              required
            />
          </div>
          
          <div className="space-y-2">
            <Label>Required Skills</Label>
            <div className="flex flex-wrap gap-2">
              {AVAILABLE_SKILLS.map((skill) => (
                <Button
                  key={skill}
                  type="button"
                  variant={selectedSkills.includes(skill) ? "default" : "outline"}
                  className={`text-xs py-1 px-3 h-auto ${
                    selectedSkills.includes(skill) ? "bg-tg-primary hover:bg-tg-secondary" : ""
                  }`}
                  onClick={() => handleSkillToggle(skill)}
                >
                  {skill}
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
        
        <CardFooter>
          <Button 
            type="submit" 
            className="w-full bg-tg-primary hover:bg-tg-secondary"
            disabled={loading}
          >
            {loading ? "Posting..." : "Post Job"}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
};

export default JobPostForm;
