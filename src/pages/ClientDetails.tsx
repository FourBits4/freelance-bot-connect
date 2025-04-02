
import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useToast } from '@/components/ui/use-toast';
import Header from '@/components/Header';
import { getProfileById, updateProfile, updateClientProfile } from '@/services/supabaseService';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';

const ClientDetails = () => {
  const { id } = useParams<{ id: string }>();
  const { toast: uiToast } = useToast();
  const { user } = useAuth();
  
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [profile, setProfile] = useState<any>(null);
  const [fullName, setFullName] = useState('');
  const [bio, setBio] = useState('');
  const [company, setCompany] = useState('');
  const [position, setPosition] = useState('');
  const [website, setWebsite] = useState('');
  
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
        
        if (profileData.client_profiles && profileData.client_profiles[0]) {
          setCompany(profileData.client_profiles[0].company || '');
          setPosition(profileData.client_profiles[0].position || '');
        }
      } catch (error) {
        console.error('Error fetching profile:', error);
        uiToast({
          title: "Error",
          description: "Failed to load client profile. Please try again.",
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
      
      // Update client profile
      await updateClientProfile(id, {
        company,
        position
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
          <p className="text-muted-foreground mb-6">The client profile you're looking for doesn't exist or has been removed.</p>
          <Button onClick={() => window.history.back()}>Go Back</Button>
        </main>
      </div>
    );
  }

  // Extract client profile data safely
  const clientProfile = profile.client_profiles?.[0] || {};
  
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 container py-8">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center gap-4 mb-6">
            <div>
              <h1 className="text-2xl font-bold">{profile.full_name || 'Client'}</h1>
              <p className="text-muted-foreground">{clientProfile.company || 'No company set'}</p>
            </div>
          </div>
          
          {isCurrentUser ? (
            <div className="bg-white rounded-lg border p-6">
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
                    <Label htmlFor="website">Website</Label>
                    <Input
                      id="website"
                      value={website}
                      onChange={(e) => setWebsite(e.target.value)}
                      placeholder="Your website URL"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="company">Company</Label>
                    <Input
                      id="company"
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      placeholder="Your company name"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="position">Position</Label>
                    <Input
                      id="position"
                      value={position}
                      onChange={(e) => setPosition(e.target.value)}
                      placeholder="Your job title"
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
          ) : (
            <div className="bg-white rounded-lg border p-6">
              <h2 className="text-lg font-medium mb-4">Profile</h2>
              
              <div className="space-y-4">
                {clientProfile.company && (
                  <div>
                    <h3 className="text-sm font-medium text-muted-foreground">Company</h3>
                    <p>{clientProfile.company}</p>
                  </div>
                )}
                
                {clientProfile.position && (
                  <div>
                    <h3 className="text-sm font-medium text-muted-foreground">Position</h3>
                    <p>{clientProfile.position}</p>
                  </div>
                )}
                
                {profile.bio && (
                  <div>
                    <h3 className="text-sm font-medium text-muted-foreground">Bio</h3>
                    <p className="whitespace-pre-line">{profile.bio}</p>
                  </div>
                )}
                
                {profile.website && (
                  <div>
                    <h3 className="text-sm font-medium text-muted-foreground">Website</h3>
                    <a 
                      href={profile.website.startsWith('http') ? profile.website : `https://${profile.website}`} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline"
                    >
                      {profile.website}
                    </a>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default ClientDetails;
