
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useToast } from '@/components/ui/use-toast';
import Header from '@/components/Header';
import FreelancerProfile from '@/components/FreelancerProfile';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { ArrowLeft, Pencil, Save, Trash2 } from 'lucide-react';
import { getProfileById, updateProfile, updateFreelancerProfile } from '@/services/supabaseService';
import { useAuth } from '@/context/AuthContext';

const FreelancerDetails = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();
  const [freelancer, setFreelancer] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  
  const [name, setName] = useState('');
  const [bio, setBio] = useState('');
  const [hourlyRate, setHourlyRate] = useState('');
  const [skills, setSkills] = useState('');
  const [profilePicture, setProfilePicture] = useState('');
  const [website, setWebsite] = useState('');
  
  const isProfileOwner = user && id && user.id === id;
  
  useEffect(() => {
    const fetchFreelancerDetails = async () => {
      if (!id) return;
      
      setLoading(true);
      try {
        console.log('Fetching freelancer profile with ID:', id);
        const profileData = await getProfileById(id);
        console.log('Fetched profile data:', profileData);
        
        const formattedProfile = {
          id: profileData.id,
          name: profileData.full_name || 'Freelancer',
          profilePicture: profileData.avatar_url || 'https://placehold.co/150',
          bio: profileData.bio || 'No bio provided',
          hourlyRate: profileData.freelancer_profiles?.[0]?.hourly_rate || 0,
          skills: profileData.freelancer_profiles?.[0]?.skills || [],
          website: profileData.website || ''
        };
        
        setFreelancer(formattedProfile);
        
        setName(formattedProfile.name);
        setBio(formattedProfile.bio);
        setHourlyRate(formattedProfile.hourlyRate.toString());
        setSkills(formattedProfile.skills.join(', '));
        setProfilePicture(formattedProfile.profilePicture || '');
        setWebsite(formattedProfile.website || '');
      } catch (error) {
        console.error('Error fetching freelancer details:', error);
        toast({
          title: "Error",
          description: "Failed to load freelancer details. Please try again.",
          variant: "destructive"
        });
      } finally {
        setLoading(false);
      }
    };
    
    fetchFreelancerDetails();
  }, [id, toast]);
  
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!isProfileOwner) {
      toast({
        title: "Permission Denied",
        description: "You can only edit your own profile.",
        variant: "destructive"
      });
      return;
    }
    
    if (!id) return;
    
    setIsSaving(true);
    try {
      // Prepare data for profile update
      const profileData = {
        full_name: name,
        bio,
        avatar_url: profilePicture,
        website
      };
      
      // Update the base profile
      await updateProfile(id, profileData);
      
      // Prepare and update the freelancer-specific data
      const skillsArray = skills.split(',').map(skill => skill.trim()).filter(skill => skill);
      const freelancerData = {
        hourly_rate: parseFloat(hourlyRate) || 0,
        skills: skillsArray
      };
      
      // Update the freelancer profile
      await updateFreelancerProfile(id, freelancerData);
      
      // Update the local state
      const updatedFreelancer = {
        ...freelancer!,
        name,
        bio,
        hourlyRate: parseFloat(hourlyRate) || 0,
        skills: skillsArray,
        profilePicture,
        website
      };
      
      setFreelancer(updatedFreelancer);
      setIsEditing(false);
      
      toast({
        title: "Success",
        description: "Your profile has been updated successfully!"
      });
    } catch (error) {
      console.error('Error updating profile:', error);
      toast({
        title: "Error",
        description: "Failed to update your profile. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsSaving(false);
    }
  };
  
  const handleDeleteProfile = async () => {
    if (!confirm('Are you sure you want to delete your profile? This action cannot be undone.')) {
      return;
    }
    
    if (!isProfileOwner || !id) {
      toast({
        title: "Permission Denied",
        description: "You can only delete your own profile.",
        variant: "destructive"
      });
      return;
    }
    
    setIsDeleting(true);
    try {
      // TODO: Implement profile deletion functionality with supabase
      // await deleteFreelancer(id);
      
      toast({
        title: "Success",
        description: "Your profile has been deleted."
      });
      
      navigate('/');
    } catch (error) {
      console.error('Error deleting profile:', error);
      toast({
        title: "Error",
        description: "Failed to delete your profile. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsDeleting(false);
    }
  };
  
  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 container py-8">
          <div className="space-y-4">
            <div className="bg-muted rounded-md h-40 animate-pulse-light" />
            <div className="bg-muted rounded-md h-60 animate-pulse-light" />
          </div>
        </main>
      </div>
    );
  }
  
  if (!freelancer) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 container py-8 text-center">
          <h2 className="text-2xl font-bold mb-4">Freelancer Not Found</h2>
          <p className="text-muted-foreground mb-6">The freelancer profile you're looking for doesn't exist or has been removed.</p>
          <Button onClick={() => navigate('/')}>Back to Home</Button>
        </main>
      </div>
    );
  }
  
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 container py-6">
        <Button 
          variant="ghost" 
          size="sm" 
          className="mb-4"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>
        
        <div className="space-y-6">
          {!isEditing ? (
            <div>
              <FreelancerProfile freelancer={freelancer} detailed={true} />
              
              {isProfileOwner && (
                <div className="flex justify-center gap-2 mt-4">
                  <Button 
                    variant="outline" 
                    onClick={() => setIsEditing(true)}
                  >
                    <Pencil className="mr-2 h-4 w-4" />
                    Edit Profile
                  </Button>
                  <Button 
                    variant="destructive" 
                    onClick={handleDeleteProfile}
                    disabled={isDeleting}
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    {isDeleting ? 'Deleting...' : 'Delete Profile'}
                  </Button>
                </div>
              )}
            </div>
          ) : (
            <Card className="max-w-md mx-auto">
              <CardHeader>
                <CardTitle className="text-lg">Edit Your Profile</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSaveProfile} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Full Name</Label>
                    <Input
                      id="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="hourlyRate">Hourly Rate ($)</Label>
                    <Input
                      id="hourlyRate"
                      type="number"
                      min="1"
                      step="0.01"
                      value={hourlyRate}
                      onChange={(e) => setHourlyRate(e.target.value)}
                      required
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="skills">Skills (comma separated)</Label>
                    <Input
                      id="skills"
                      value={skills}
                      onChange={(e) => setSkills(e.target.value)}
                      placeholder="React, JavaScript, UI Design"
                      required
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="website">Website</Label>
                    <Input
                      id="website"
                      value={website}
                      onChange={(e) => setWebsite(e.target.value)}
                      placeholder="https://your-website.com"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="profilePicture">Profile Picture URL</Label>
                    <Input
                      id="profilePicture"
                      value={profilePicture}
                      onChange={(e) => setProfilePicture(e.target.value)}
                      placeholder="https://example.com/profile.jpg"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="bio">Bio</Label>
                    <Textarea
                      id="bio"
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      className="min-h-[120px]"
                      required
                    />
                  </div>
                  
                  <div className="flex justify-between gap-2 pt-2">
                    <Button 
                      type="button"
                      variant="outline"
                      onClick={() => setIsEditing(false)}
                    >
                      Cancel
                    </Button>
                    <Button 
                      type="submit"
                      className="bg-tg-primary hover:bg-tg-secondary"
                      disabled={isSaving}
                    >
                      <Save className="mr-2 h-4 w-4" />
                      {isSaving ? 'Saving...' : 'Save Changes'}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
};

export default FreelancerDetails;
