
import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getProfileById } from '@/services/supabaseService';
import Header from '@/components/Header';
import { 
  Card, 
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Briefcase, Calendar, Clock, Mail, MapPin, User } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

const FreelancerDetails = () => {
  const { id } = useParams<{ id: string }>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [profile, setProfile] = useState<any>(null);
  
  useEffect(() => {
    const fetchFreelancerDetails = async () => {
      if (!id) return;
      
      try {
        setLoading(true);
        // Check if id is a valid UUID format
        if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
          throw new Error("Invalid profile ID format");
        }
        
        const data = await getProfileById(id);
        setProfile(data);
        setError(null);
      } catch (err: any) {
        console.error('Error fetching freelancer details:', err);
        setError(err.message || 'Failed to load freelancer details. Please try again.');
      } finally {
        setLoading(false);
      }
    };
    
    fetchFreelancerDetails();
  }, [id]);
  
  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 container py-8">
          <div className="max-w-2xl mx-auto">
            <div className="animate-pulse space-y-4">
              <div className="h-12 bg-muted rounded-md w-3/4"></div>
              <div className="h-48 bg-muted rounded-md"></div>
              <div className="space-y-2">
                <div className="h-4 bg-muted rounded-md w-full"></div>
                <div className="h-4 bg-muted rounded-md w-5/6"></div>
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }
  
  if (error || !profile) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 container py-8">
          <div className="max-w-2xl mx-auto text-center">
            <h2 className="text-xl font-semibold text-destructive mb-2">Error</h2>
            <p className="text-muted-foreground mb-4">{error || 'Failed to load freelancer details.'}</p>
            <Button asChild>
              <Link to="/">Go Back Home</Link>
            </Button>
          </div>
        </main>
      </div>
    );
  }
  
  // Safely access nested properties
  const skills = profile.freelancer_profiles?.skills || [];
  const hourlyRate = profile.freelancer_profiles?.hourly_rate || 0;
  
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 container py-8">
        <div className="max-w-2xl mx-auto">
          <Card className="shadow-md border-muted">
            <CardHeader className="pb-3">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full overflow-hidden bg-muted flex items-center justify-center">
                    {profile.avatar_url ? (
                      <img 
                        src={profile.avatar_url} 
                        alt={profile.full_name} 
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <User className="h-8 w-8 text-muted-foreground" />
                    )}
                  </div>
                  <div>
                    <CardTitle className="text-xl md:text-2xl">{profile.full_name}</CardTitle>
                    <CardDescription className="flex items-center gap-1 mt-1">
                      <Clock className="h-3 w-3" />
                      <span>Member since {formatDistanceToNow(new Date(profile.created_at), { addSuffix: true })}</span>
                    </CardDescription>
                  </div>
                </div>
                {hourlyRate > 0 && (
                  <div className="text-right">
                    <div className="font-medium text-lg text-tg-primary">${hourlyRate}/hr</div>
                  </div>
                )}
              </div>
            </CardHeader>
            <CardContent className="pt-3">
              <div className="mb-6">
                <h3 className="text-lg font-medium mb-2">About Me</h3>
                <p className="text-muted-foreground whitespace-pre-line">
                  {profile.bio || 'No bio provided.'}
                </p>
              </div>
              
              {skills.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-lg font-medium mb-2">Skills</h3>
                  <div className="flex flex-wrap gap-2">
                    {skills.map((skill: string, index: number) => (
                      <Badge key={index} variant="secondary">{skill}</Badge>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
            <CardFooter className="flex justify-center border-t pt-4">
              <Button asChild variant="outline">
                <Link to="/">Back to Listings</Link>
              </Button>
            </CardFooter>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default FreelancerDetails;
