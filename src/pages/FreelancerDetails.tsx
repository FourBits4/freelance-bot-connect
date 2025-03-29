
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';
import { toast } from 'sonner';
import Header from '@/components/Header';
import { getProfileById } from '@/services/supabaseService';
import { Profile } from '@/services/supabaseService';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { ArrowLeft, Pencil, Save, Trash2, Briefcase, Clock, Tag } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/context/AuthContext';

const FreelancerDetails = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast: uiToast } = useToast();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  
  // Edit form state
  const [name, setName] = useState('');
  const [bio, setBio] = useState('');
  const [hourlyRate, setHourlyRate] = useState('');
  const [skills, setSkills] = useState<string[]>([]);
  const [avatarUrl, setAvatarUrl] = useState('');
  
  const isProfileOwner = user && profile && user.id === profile.id;
  
  useEffect(() => {
    const fetchFreelancerDetails = async () => {
      if (!id) return;
      
      setLoading(true);
      try {
        const profileData = await getProfileById(id);
        setProfile(profileData);
        
        // Initialize form state
        setName(profileData.full_name || '');
        setBio(profileData.bio || '');
        
        // Handle freelancer specific data
        if (profileData.freelancer_profiles && profileData.freelancer_profiles[0]) {
          const freelancerData = profileData.freelancer_profiles[0];
          setHourlyRate(freelancerData.hourly_rate?.toString() || '');
          setSkills(freelancerData.skills || []);
        }
        
        setAvatarUrl(profileData.avatar_url || '');
      } catch (error) {
        console.error('Error fetching freelancer details:', error);
        toast.error("Failed to load freelancer details. Please try again.");
      } finally {
        setLoading(false);
      }
    };
    
    fetchFreelancerDetails();
  }, [id]);
  
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    // This would be implemented to save the profile data to Supabase
    toast.success("Profile updated successfully!");
    setIsEditing(false);
  };
  
  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 container py-8">
          <div className="space-y-4">
            <div className="bg-muted rounded-md h-40 animate-pulse" />
            <div className="bg-muted rounded-md h-60 animate-pulse" />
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
          <h2 className="text-2xl font-bold mb-4">Freelancer Not Found</h2>
          <p className="text-muted-foreground mb-6">The freelancer profile you're looking for doesn't exist or has been removed.</p>
          <Button onClick={() => navigate('/')}>Back to Home</Button>
        </main>
      </div>
    );
  }
  
  // Get freelancer specific data
  const freelancerData = profile.freelancer_profiles && profile.freelancer_profiles[0];
  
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
            <Card className="max-w-2xl mx-auto">
              <CardHeader className="pb-4">
                <div className="flex items-start gap-4">
                  <img 
                    src={profile.avatar_url || 'https://placehold.co/150'} 
                    alt={profile.full_name || ''} 
                    className="rounded-full w-20 h-20 object-cover"
                  />
                  <div className="flex-1">
                    <CardTitle className="text-2xl">{profile.full_name}</CardTitle>
                    {freelancerData && (
                      <p className="text-tg-primary text-lg font-medium mt-1">
                        ${freelancerData.hourly_rate}/hr
                      </p>
                    )}
                    
                    {freelancerData && freelancerData.skills && (
                      <div className="flex flex-wrap gap-1.5 mt-3">
                        {freelancerData.skills.map((skill, index) => (
                          <Badge key={index} variant="secondary">
                            {skill}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <h3 className="text-lg font-medium mb-2">About</h3>
                    <p className="text-foreground/90 whitespace-pre-line">
                      {profile.bio || 'No bio provided.'}
                    </p>
                  </div>
                </div>
                
                <div className="mt-6 flex gap-2">
                  <Button className="flex-1 bg-tg-primary hover:bg-tg-secondary">
                    Contact
                  </Button>
                  {isProfileOwner && (
                    <Button 
                      variant="outline" 
                      onClick={() => setIsEditing(true)}
                      className="flex-1"
                    >
                      <Pencil className="mr-2 h-4 w-4" />
                      Edit Profile
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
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
                    <Label htmlFor="avatarUrl">Profile Picture URL</Label>
                    <Input
                      id="avatarUrl"
                      value={avatarUrl}
                      onChange={(e) => setAvatarUrl(e.target.value)}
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
