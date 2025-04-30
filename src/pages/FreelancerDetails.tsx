
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useToast } from '@/components/ui/use-toast';
import { toast } from 'sonner';
import Header from '@/components/Header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Mail, ExternalLink } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { getProfileById, Profile } from '@/services/supabaseService';

interface FreelancerProfile {
  hourly_rate?: number | null;
  skills?: string[] | null;
}

interface ExtendedProfile extends Profile {
  freelancer_profiles?: FreelancerProfile[];
}

const FreelancerDetails = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast: uiToast } = useToast();
  const { user } = useAuth();
  
  const [profile, setProfile] = useState<ExtendedProfile | null>(null);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    const fetchProfile = async () => {
      if (!id) return;
      
      setLoading(true);
      try {
        const profileData = await getProfileById(id);
        setProfile(profileData as ExtendedProfile);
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
  
  // Update the hourly rate or skills reference
  const hourlyRate = profile?.freelancer_profiles?.[0]?.hourly_rate || 'Not specified';
  const skills = profile?.freelancer_profiles?.[0]?.skills || [];
  
  // Replace toast.success with toast from sonner
  const handleHireClick = () => {
    if (!user) {
      navigate('/auth');
      return;
    }
    
    toast.success(`Contact ${profile?.full_name || 'Freelancer'} for hiring opportunities.`);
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
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2">
            <Card>
              <CardHeader className="flex flex-row items-center gap-4">
                <Avatar className="h-16 w-16">
                  <AvatarImage src={profile.avatar_url || ''} alt={profile.full_name || ''} />
                  <AvatarFallback>{profile.full_name?.charAt(0) || 'F'}</AvatarFallback>
                </Avatar>
                <div>
                  <CardTitle className="text-2xl">{profile.full_name}</CardTitle>
                  <p className="text-muted-foreground">{profile.username || 'Freelancer'}</p>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h3 className="font-medium mb-2">About</h3>
                  <p className="text-muted-foreground">
                    {profile.bio || 'This freelancer has not added a bio yet.'}
                  </p>
                </div>
                
                <div>
                  <h3 className="font-medium mb-2">Skills</h3>
                  <div className="flex flex-wrap gap-2">
                    {skills && skills.length > 0 ? (
                      skills.map((skill, index) => (
                        <Badge key={index} variant="secondary">{skill}</Badge>
                      ))
                    ) : (
                      <p className="text-muted-foreground">No skills listed</p>
                    )}
                  </div>
                </div>
                
                {profile.website && (
                  <div>
                    <h3 className="font-medium mb-2">Website</h3>
                    <a 
                      href={profile.website} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-tg-primary hover:underline flex items-center"
                    >
                      {profile.website}
                      <ExternalLink className="ml-1 h-3 w-3" />
                    </a>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
          
          <div>
            <Card>
              <CardHeader>
                <CardTitle>Freelancer Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h3 className="text-sm font-medium text-muted-foreground">Hourly Rate</h3>
                  <p className="font-bold text-lg">
                    {typeof hourlyRate === 'number' ? `$${hourlyRate}/hr` : hourlyRate}
                  </p>
                </div>
                
                <Button 
                  onClick={handleHireClick}
                  className="w-full bg-tg-primary hover:bg-tg-secondary"
                >
                  <Mail className="mr-2 h-4 w-4" />
                  Contact to Hire
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
};

export default FreelancerDetails;
