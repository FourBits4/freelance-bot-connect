import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useToast } from '@/components/ui/use-toast';
import Header from '@/components/Header';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { getProfileById, updateProfile, updateClientProfile } from '@/services/supabaseService';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

interface ClientDetailsProps {
  id: string;
  fullName: string | null;
  bio: string | null;
  avatarUrl: string | null;
  company: string | null;
  position: string | null;
  userType: string;
}

const ClientDetails = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();
  
  const [client, setClient] = useState<ClientDetailsProps | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  useEffect(() => {
    const fetchClient = async () => {
      if (!id) return;
      
      setLoading(true);
      try {
        const profileData = await getProfileById(id);
        setClient({
          id: profileData.id,
          fullName: profileData.full_name,
          bio: profileData.bio,
          avatarUrl: profileData.avatar_url,
          company: profileData.client_profiles?.[0]?.company || null,
          position: profileData.client_profiles?.[0]?.position || null,
          userType: profileData.user_type,
        });
        setLoading(false);
      } catch (error) {
        console.error('Error fetching client:', error);
        setError('Failed to load client profile');
        setLoading(false);
      }
    };
    
    fetchClient();
  }, [id]);
  
  const handleEditClick = () => {
    setIsEditing(true);
  };
  
  const handleCancelEdit = () => {
    setIsEditing(false);
  };
  
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setClient(prevClient => ({
      ...prevClient,
      [name]: value,
    } as ClientDetailsProps));
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    setIsSubmitting(true);
    try {
      if (!id) throw new Error('Client ID is missing');
      
      // Update core profile data
      await updateProfile(id, {
        full_name: client?.fullName,
        bio: client?.bio,
      });
      
      // Update client specific data
      await updateClientProfile(id, {
        company: client?.company || null,
        position: client?.position || null,
      });
      
      setIsEditing(false);
      toast({
        title: "Success",
        description: "Profile updated successfully!",
      });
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
  
  const getInitials = (name: string | null | undefined) => {
    return name?.split(' ').map(n => n[0]).join('').toUpperCase() || 'U';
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
  
  if (error || !client) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 container py-8">
          <Button 
            variant="ghost" 
            size="sm" 
            className="mb-4"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back
          </Button>
          
          <div className="text-center py-8">
            <h2 className="text-2xl font-bold mb-4">Profile Not Found</h2>
            <p className="text-muted-foreground mb-6">{error || "Failed to load profile"}</p>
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
        <Button 
          variant="ghost" 
          size="sm" 
          className="mb-4"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>
        
        <Card className="max-w-2xl mx-auto">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-2xl font-bold">Client Profile</CardTitle>
              {!isEditing ? (
                <Button onClick={handleEditClick}>Edit Profile</Button>
              ) : (
                <div>
                  <Button 
                    variant="outline" 
                    className="mr-2" 
                    onClick={handleCancelEdit}
                    disabled={isSubmitting}
                  >
                    Cancel
                  </Button>
                  <Button 
                    onClick={handleSubmit} 
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? 'Saving...' : 'Save'}
                  </Button>
                </div>
              )}
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex items-center space-x-4 mb-6">
              <Avatar className="h-16 w-16">
                <AvatarImage src={client.avatarUrl} alt={client.fullName || "Client"} />
                <AvatarFallback>{getInitials(client.fullName)}</AvatarFallback>
              </Avatar>
              <div>
                <h2 className="text-lg font-semibold">{client.fullName}</h2>
                <p className="text-muted-foreground">{client.userType}</p>
              </div>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="fullName">Full Name</Label>
                <Input
                  type="text"
                  id="fullName"
                  name="fullName"
                  value={client.fullName || ''}
                  onChange={handleChange}
                  disabled={!isEditing}
                />
              </div>
              
              <div>
                <Label htmlFor="bio">Bio</Label>
                <Textarea
                  id="bio"
                  name="bio"
                  value={client.bio || ''}
                  onChange={handleChange}
                  disabled={!isEditing}
                  className="min-h-[80px]"
                />
              </div>
              
              <div>
                <Label htmlFor="company">Company</Label>
                <Input
                  type="text"
                  id="company"
                  name="company"
                  value={client.company || ''}
                  onChange={handleChange}
                  disabled={!isEditing}
                />
              </div>
              
              <div>
                <Label htmlFor="position">Position</Label>
                <Input
                  type="text"
                  id="position"
                  name="position"
                  value={client.position || ''}
                  onChange={handleChange}
                  disabled={!isEditing}
                />
              </div>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default ClientDetails;
