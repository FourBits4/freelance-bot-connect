
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useToast } from '@/components/ui/use-toast';
import Header from '@/components/Header';
import { Card, CardHeader, CardTitle, CardContent, CardFooter, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { ArrowLeft, Pencil, Save, Trash2, Briefcase, Globe, User } from 'lucide-react';
import { getProfileById, updateProfile, updateClientProfile } from '@/services/supabaseService';
import { useAuth } from '@/context/AuthContext';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';

const ClientDetails = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();
  const [client, setClient] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [position, setPosition] = useState('');
  const [bio, setBio] = useState('');
  const [profilePicture, setProfilePicture] = useState('');
  const [website, setWebsite] = useState('');
  
  const isProfileOwner = user && id && user.id === id;
  
  useEffect(() => {
    const fetchClientDetails = async () => {
      if (!id) return;
      
      setLoading(true);
      try {
        console.log('Fetching client profile with ID:', id);
        const profileData = await getProfileById(id);
        console.log('Fetched profile data:', profileData);
        
        const formattedProfile = {
          id: profileData.id,
          name: profileData.full_name || 'Client',
          profilePicture: profileData.avatar_url || 'https://placehold.co/150',
          bio: profileData.bio || 'No bio provided',
          company: profileData.client_profiles?.[0]?.company || '',
          position: profileData.client_profiles?.[0]?.position || '',
          website: profileData.website || ''
        };
        
        setClient(formattedProfile);
        
        setName(formattedProfile.name);
        setBio(formattedProfile.bio);
        setCompany(formattedProfile.company);
        setPosition(formattedProfile.position);
        setProfilePicture(formattedProfile.profilePicture);
        setWebsite(formattedProfile.website);
      } catch (error) {
        console.error('Error fetching client details:', error);
        toast({
          title: "Error",
          description: "Failed to load client details. Please try again.",
          variant: "destructive"
        });
      } finally {
        setLoading(false);
      }
    };
    
    fetchClientDetails();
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
      
      // Prepare and update the client-specific data
      const clientData = {
        company,
        position
      };
      
      // Update the client profile
      await updateClientProfile(id, clientData);
      
      // Update the local state
      const updatedClient = {
        ...client!,
        name,
        bio,
        company,
        position,
        profilePicture,
        website
      };
      
      setClient(updatedClient);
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
  
  if (!client) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 container py-8 text-center">
          <h2 className="text-2xl font-bold mb-4">Client Not Found</h2>
          <p className="text-muted-foreground mb-6">The client profile you're looking for doesn't exist or has been removed.</p>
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
              <Card className="w-full max-w-md mx-auto mb-6">
                <CardHeader className="pb-4">
                  <div className="flex items-start gap-4">
                    <Avatar className="w-16 h-16">
                      <AvatarImage src={client.profilePicture} alt={client.name} className="object-cover" />
                      <AvatarFallback>{client.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div>
                      <CardTitle className="text-xl">{client.name}</CardTitle>
                      {client.company && (
                        <div className="flex items-center text-sm text-muted-foreground mt-1">
                          <Briefcase className="h-4 w-4 mr-1" />
                          {client.position ? `${client.position} at ${client.company}` : client.company}
                        </div>
                      )}
                      {client.website && (
                        <div className="flex items-center text-sm text-tg-primary mt-1">
                          <Globe className="h-4 w-4 mr-1" />
                          <a href={client.website.startsWith('http') ? client.website : `https://${client.website}`} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="hover:underline">
                            {client.website.replace(/^https?:\/\//, '')}
                          </a>
                        </div>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-foreground/90 whitespace-pre-line">
                    {client.bio}
                  </CardDescription>
                </CardContent>
              </Card>
              
              {isProfileOwner && (
                <div className="flex justify-center gap-2 mt-4">
                  <Button 
                    variant="outline" 
                    onClick={() => setIsEditing(true)}
                  >
                    <Pencil className="mr-2 h-4 w-4" />
                    Edit Profile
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
                    <Label htmlFor="company">Company</Label>
                    <Input
                      id="company"
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      placeholder="Your Company Name"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="position">Position</Label>
                    <Input
                      id="position"
                      value={position}
                      onChange={(e) => setPosition(e.target.value)}
                      placeholder="Your Role or Title"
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

export default ClientDetails;
