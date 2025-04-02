
import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useToast } from '@/components/ui/use-toast';
import Header from '@/components/Header';
import { Badge } from '@/components/ui/badge';
import { getProfileById, updateProfile, updateFreelancerProfile } from '@/services/supabaseService';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import FreelancerProfile from '@/components/FreelancerProfile';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';

const FreelancerDetails = () => {
  const { id } = useParams<{ id: string }>();
  const { toast: uiToast } = useToast();
  const { user } = useAuth();
  
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [profile, setProfile] = useState<any>(null);
  const [fullName, setFullName] = useState('');
  const [bio, setBio] = useState('');
  const [hourlyRate, setHourlyRate] = useState('');
  const [website, setWebsite] = useState('');
  const [skillsInput, setSkillsInput] = useState('');
  
  const isCurrentUser = user?.id === id;
  
  useEffect(() => {
    const fetchProfile = async () => {
      if (!id) return;
      
      setLoading(true);
      try {
        const profileData = await getProfileById(id);
        setProfile(profileData);
        
        setFullName(profileData.full_name || '');
        setBio(profileData.bio || '');
        setWebsite(profileData.website || '');
        
        if (profileData.freelancer_profiles && profileData.freelancer_profiles[0]) {
          setHourlyRate(profileData.freelancer_profiles[0].hourly_rate?.toString() || '');
          setSkillsInput((profileData.freelancer_profiles[0].skills || []).join(', '));
        }
      } catch (error) {
        console.error('Error fetching profile:', error);
        uiToast({
          title: "Error",
          description: "Failed to load freelancer profile. Please try again.",
          variant: "destructive"
        });
      } finally {
        setLoading(false);
      }
    };
    
    fetchProfile();
  }, [id, uiToast]);
  
  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!id) return;
    
    setUpdating(true);
    try {
      // Update main profile
      await updateProfile(id, {
        full_name: fullName,
        bio,
        website
      });
      
      // Parse skills from comma-separated string
      const skills = skillsInput
        .split(',')
        .map(skill => skill.trim())
        .filter(skill => !!skill);
      
      // Update freelancer profile
      await updateFreelancerProfile(id, {
        hourly_rate: hourlyRate ? parseFloat(hourlyRate) : undefined,
        skills
      });
      
      toast.success("Profile updated successfully!");
    } catch (error) {
      console.error('Error updating profile:', error);
      uiToast({
        title: "Error",
        description: "Failed to update profile. Please try again.",
        variant: "destructive"
      });
    } finally {
      setUpdating(false);
    }
  };
  
  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 container py-8">
          <div className="space-y-4">
            <div className="bg-muted rounded-md h-10 w-1/3 animate-pulse-light" />
            <div className="bg-muted rounded-md h-80 animate-pulse-light" />
          </div>
        </main>
      </div>
    );
  }
  
  if (!profile) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 container py-8 text-center">
          <h2 className="text-2xl font-bold mb-4">Profile Not Found</h2>
          <p className="text-muted-foreground mb-6">The freelancer profile you're looking for doesn't exist or has been removed.</p>
          <Button onClick={() => window.history.back()}>Go Back</Button>
        </main>
      </div>
    );
  }

  // Extract freelancer profile data safely
  const freelancerProfile = profile.freelancer_profiles?.[0] || {};
  
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 container py-8">
        <div className="max-w-2xl mx-auto">
          <FreelancerProfile 
            freelancer={{
              id: profile.id,
              name: profile.full_name || 'Freelancer',
              hourlyRate: freelancerProfile.hourly_rate || 0,
              skills: freelancerProfile.skills || [],
              bio: profile.bio || '',
              website: profile.website || '',
              avatar: profile.avatar_url
            }} 
          />
          
          {isCurrentUser && (
            <div className="bg-white rounded-lg border p-6 mt-6">
              <h2 className="text-lg font-medium mb-4">Edit Profile</h2>
              <form onSubmit={handleUpdateProfile} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="fullName">Full Name</Label>
                    <Input
                      id="fullName"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Enter your full name"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="hourlyRate">Hourly Rate ($)</Label>
                    <Input
                      id="hourlyRate"
                      type="number"
                      min="0"
                      step="0.01"
                      value={hourlyRate}
                      onChange={(e) => setHourlyRate(e.target.value)}
                      placeholder="Your hourly rate"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="website">Website</Label>
                    <Input
                      id="website"
                      value={website}
                      onChange={(e) => setWebsite(e.target.value)}
                      placeholder="Your website URL"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="skills">Skills (comma-separated)</Label>
                    <Input
                      id="skills"
                      value={skillsInput}
                      onChange={(e) => setSkillsInput(e.target.value)}
                      placeholder="React, TypeScript, Node.js"
                    />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="bio">Bio</Label>
                  <Textarea
                    id="bio"
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Tell us about yourself"
                    className="min-h-[120px]"
                  />
                </div>
                
                <Button 
                  type="submit" 
                  className="bg-tg-primary hover:bg-tg-secondary"
                  disabled={updating}
                >
                  {updating ? 'Saving...' : 'Save Changes'}
                </Button>
              </form>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default FreelancerDetails;
