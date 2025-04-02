import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useToast } from '@/components/ui/use-toast';
import Header from '@/components/Header';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Edit, Check, User } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { getProfileById, updateProfile, updateFreelancerProfile } from '@/services/supabaseService';

interface Freelancer {
  id: string;
  fullName: string | null;
  bio: string | null;
  avatarUrl: string | null;
  hourlyRate: number | null;
  skills: string[] | null;
  userType: string;
}

const FreelancerDetails = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();
  
  const [freelancer, setFreelancer] = useState<Freelancer | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  useEffect(() => {
    const fetchFreelancer = async () => {
      if (!id) return;
      
      setLoading(true);
      try {
        const profileData = await getProfileById(id);
        setFreelancer({
          id: profileData.id,
          fullName: profileData.full_name,
          bio: profileData.bio,
          avatarUrl: profileData.avatar_url,
          hourlyRate: profileData.freelancer_profiles?.[0]?.hourly_rate || 0,
          skills: profileData.freelancer_profiles?.[0]?.skills || [],
          userType: profileData.user_type,
        });
        setLoading(false);
      } catch (error) {
        console.error('Error fetching freelancer:', error);
        setError('Failed to load freelancer profile');
        setLoading(false);
      }
    };
    
    fetchFreelancer();
  }, [id]);
  
  const handleEditClick = () => {
    setIsEditing(true);
  };
  
  const handleCancelEdit = () => {
    setIsEditing(false);
  };
  
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFreelancer(prev => ({
      ...prev!,
      [name]: value,
    }));
  };
  
  const handleSkillsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const skills = e.target.value.split(',').map(skill => skill.trim());
    setFreelancer(prev => ({
      ...prev!,
      skills: skills,
    }));
  };
  
  const getInitials = (name: string) => {
    return name?.split(' ').map(n => n[0]).join('').toUpperCase() || 'U';
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    setIsSubmitting(true);
    try {
      if (!id) throw new Error('Freelancer ID is missing');
      
      // Update core profile data
      await updateProfile(id, {
        full_name: freelancer!.fullName,
        bio: freelancer!.bio,
        // Don't include website since it doesn't exist in the Freelancer type
      });
      
      // Update freelancer specific data
      await updateFreelancerProfile(id, {
        hourly_rate: freelancer!.hourlyRate,
        skills: freelancer!.skills
      });
      
      setIsEditing(false);
      toast.success('Profile updated successfully!');
    } catch (error: any) {
      console.error('Error updating profile:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to update profile. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };
  
  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 container py-8">
          <div className="space-y-4">
            <div className="bg-muted rounded-md h-24 animate-pulse-light" />
            <div className="bg-muted rounded-md h-10 w-1/2 animate-pulse-light" />
            <div className="bg-muted rounded-md h-60 animate-pulse-light" />
          </div>
        </main>
      </div>
    );
  }
  
  if (error || !freelancer) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 container py-8">
          <div className="text-center py-8">
            <h2 className="text-2xl font-bold mb-4">Freelancer Not Found</h2>
            <p className="text-muted-foreground mb-6">{error || "Failed to load freelancer profile"}</p>
            <Button onClick={() => navigate('/')}>Return Home</Button>
          </div>
        </main>
      </div>
    );
  }
  
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 container py-8">
        <Card className="max-w-3xl mx-auto">
          <CardHeader className="flex items-center justify-between">
            <CardTitle className="text-2xl font-bold">Freelancer Profile</CardTitle>
            {user?.id === freelancer.id && !isEditing && (
              <Button variant="outline" size="sm" onClick={handleEditClick}>
                <Edit className="mr-2 h-4 w-4" />
                Edit Profile
              </Button>
            )}
          </CardHeader>
          <CardContent>
            <div className="flex items-center space-x-4 mb-6">
              <Avatar className="h-16 w-16">
                <AvatarImage src={freelancer.avatarUrl} alt={freelancer.fullName || 'Freelancer'} />
                <AvatarFallback>{getInitials(freelancer.fullName || '')}</AvatarFallback>
              </Avatar>
              <div>
                <CardTitle className="text-xl">{freelancer.fullName}</CardTitle>
                <CardDescription className="text-muted-foreground">
                  {freelancer.userType === 'freelancer' ? 'Freelancer' : 'Client'}
                </CardDescription>
              </div>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="fullName">Full Name</Label>
                <Input
                  type="text"
                  id="fullName"
                  name="fullName"
                  value={freelancer.fullName || ''}
                  onChange={handleChange}
                  disabled={!isEditing}
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="bio">Bio</Label>
                <Input
                  id="bio"
                  name="bio"
                  value={freelancer.bio || ''}
                  onChange={handleChange}
                  disabled={!isEditing}
                />
              </div>
              
              {freelancer.userType === 'freelancer' && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="hourlyRate">Hourly Rate</Label>
                    <Input
                      type="number"
                      id="hourlyRate"
                      name="hourlyRate"
                      value={freelancer.hourlyRate || 0}
                      onChange={handleChange}
                      disabled={!isEditing}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="skills">Skills (comma separated)</Label>
                    <Input
                      type="text"
                      id="skills"
                      name="skills"
                      value={freelancer.skills?.join(', ') || ''}
                      onChange={handleSkillsChange}
                      disabled={!isEditing}
                    />
                  </div>
                </>
              )}
              
              {isEditing ? (
                <div className="flex justify-end space-x-2">
                  <Button variant="ghost" onClick={handleCancelEdit} disabled={isSubmitting}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={isSubmitting} className="bg-tg-primary hover:bg-tg-secondary">
                    {isSubmitting ? (
                      <>
                        Updating...
                      </>
                    ) : (
                      <>
                        <Check className="mr-2 h-4 w-4" />
                        Save Changes
                      </>
                    )}
                  </Button>
                </div>
              ) : (
                <Button onClick={() => navigate('/')}>Back to Home</Button>
              )}
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default FreelancerDetails;
