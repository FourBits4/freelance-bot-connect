
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useToast } from '@/components/ui/use-toast';
import Header from '@/components/Header';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { getProfileById, Profile } from '@/services/supabaseService';

interface ClientProfile {
  company?: string | null;
  position?: string | null;
}

interface ExtendedProfile extends Profile {
  client_profiles?: ClientProfile[];
}

const ClientDetails = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();
  
  const [profile, setProfile] = useState<ExtendedProfile | null>(null);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    const fetchClientDetails = async () => {
      if (!id) {
        toast({
          title: "Error",
          description: "Client ID is missing.",
          variant: "destructive"
        });
        setLoading(false);
        return;
      }
      
      setLoading(true);
      try {
        const profileData = await getProfileById(id);
        setProfile(profileData as ExtendedProfile);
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
  
  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 container py-8">
          <div className="space-y-4">
            <div className="bg-muted rounded-md h-32 animate-pulse-light" />
            <div className="bg-muted rounded-md h-32 animate-pulse-light" />
            <div className="bg-muted rounded-md h-32 animate-pulse-light" />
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
          <h2 className="text-2xl font-bold mb-4">Client Not Found</h2>
          <p className="text-muted-foreground mb-6">The client you're looking for doesn't exist or has been removed.</p>
          <Button onClick={() => navigate('/')}>Back to Home</Button>
        </main>
      </div>
    );
  }
  
  // Update the company and position references
  const company = profile?.client_profiles?.[0]?.company || 'Not specified';
  const position = profile?.client_profiles?.[0]?.position || 'Not specified';
  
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
        
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl font-bold">{profile.full_name || 'Client Name'}</CardTitle>
            <CardDescription>
              {company !== 'Not specified' && `Works at ${company}`}
              {position !== 'Not specified' && ` as a ${position}`}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold">Contact Information</h3>
                <p>Email: {profile.username || 'Not specified'}</p>
                {profile.website && <p>Website: <a href={profile.website} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline">{profile.website}</a></p>}
              </div>
              
              <div>
                <h3 className="text-lg font-semibold">Bio</h3>
                <p>{profile.bio || 'No bio provided.'}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default ClientDetails;
