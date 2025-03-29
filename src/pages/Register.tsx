
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@/components/ui/use-toast';
import Header from '@/components/Header';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { registerFreelancer, registerClient } from '@/services/apiService';

const Register = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [accountType, setAccountType] = useState('freelancer');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Freelancer form state
  const [freelancerName, setFreelancerName] = useState('');
  const [freelancerEmail, setFreelancerEmail] = useState('');
  const [freelancerBio, setFreelancerBio] = useState('');
  const [freelancerHourlyRate, setFreelancerHourlyRate] = useState('');
  const [freelancerSkills, setFreelancerSkills] = useState('');
  const [freelancerProfilePicture, setFreelancerProfilePicture] = useState('');
  
  // Client form state
  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [clientCompany, setClientCompany] = useState('');
  const [clientDescription, setClientDescription] = useState('');
  
  const handleFreelancerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      const response = await registerFreelancer({
        id: Date.now(), // This would be handled by the backend in a real app
        name: freelancerName,
        email: freelancerEmail,
        bio: freelancerBio,
        hourlyRate: parseFloat(freelancerHourlyRate),
        skills: freelancerSkills.split(',').map(skill => skill.trim()),
        profilePicture: freelancerProfilePicture || 'https://placehold.co/150'
      });
      
      toast({
        title: "Registration Successful",
        description: "Your freelancer account has been created!"
      });
      
      navigate('/');
    } catch (error) {
      console.error('Error registering freelancer:', error);
      toast({
        title: "Registration Failed",
        description: "There was an error creating your account. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };
  
  const handleClientSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      const response = await registerClient({
        id: Date.now(), // This would be handled by the backend in a real app
        name: clientName,
        email: clientEmail,
        company: clientCompany,
        description: clientDescription
      });
      
      toast({
        title: "Registration Successful",
        description: "Your client account has been created!"
      });
      
      navigate('/');
    } catch (error) {
      console.error('Error registering client:', error);
      toast({
        title: "Registration Failed",
        description: "There was an error creating your account. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };
  
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 container py-8">
        <Card className="max-w-md mx-auto">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Create an Account</CardTitle>
            <CardDescription>Join FreelanceConnect to find work or hire talent</CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs value={accountType} onValueChange={setAccountType} className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-6">
                <TabsTrigger value="freelancer">Freelancer</TabsTrigger>
                <TabsTrigger value="client">Client</TabsTrigger>
              </TabsList>
              
              <TabsContent value="freelancer">
                <form onSubmit={handleFreelancerSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="freelancerName">Full Name</Label>
                    <Input
                      id="freelancerName"
                      value={freelancerName}
                      onChange={(e) => setFreelancerName(e.target.value)}
                      required
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="freelancerEmail">Email</Label>
                    <Input
                      id="freelancerEmail"
                      type="email"
                      value={freelancerEmail}
                      onChange={(e) => setFreelancerEmail(e.target.value)}
                      required
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="freelancerHourlyRate">Hourly Rate ($)</Label>
                    <Input
                      id="freelancerHourlyRate"
                      type="number"
                      min="1"
                      step="0.01"
                      value={freelancerHourlyRate}
                      onChange={(e) => setFreelancerHourlyRate(e.target.value)}
                      required
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="freelancerSkills">Skills (comma separated)</Label>
                    <Input
                      id="freelancerSkills"
                      value={freelancerSkills}
                      onChange={(e) => setFreelancerSkills(e.target.value)}
                      placeholder="React, JavaScript, UI Design"
                      required
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="freelancerProfilePicture">Profile Picture URL (optional)</Label>
                    <Input
                      id="freelancerProfilePicture"
                      value={freelancerProfilePicture}
                      onChange={(e) => setFreelancerProfilePicture(e.target.value)}
                      placeholder="https://example.com/profile.jpg"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="freelancerBio">Bio</Label>
                    <Textarea
                      id="freelancerBio"
                      value={freelancerBio}
                      onChange={(e) => setFreelancerBio(e.target.value)}
                      className="min-h-[100px]"
                      placeholder="Tell clients about your experience and skills"
                      required
                    />
                  </div>
                  
                  <Button 
                    type="submit"
                    className="w-full bg-tg-primary hover:bg-tg-secondary"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? 'Registering...' : 'Register as Freelancer'}
                  </Button>
                </form>
              </TabsContent>
              
              <TabsContent value="client">
                <form onSubmit={handleClientSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="clientName">Full Name</Label>
                    <Input
                      id="clientName"
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      required
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="clientEmail">Email</Label>
                    <Input
                      id="clientEmail"
                      type="email"
                      value={clientEmail}
                      onChange={(e) => setClientEmail(e.target.value)}
                      required
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="clientCompany">Company Name (optional)</Label>
                    <Input
                      id="clientCompany"
                      value={clientCompany}
                      onChange={(e) => setClientCompany(e.target.value)}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="clientDescription">Company Description</Label>
                    <Textarea
                      id="clientDescription"
                      value={clientDescription}
                      onChange={(e) => setClientDescription(e.target.value)}
                      className="min-h-[100px]"
                      placeholder="Tell freelancers about your company and projects"
                      required
                    />
                  </div>
                  
                  <Button 
                    type="submit"
                    className="w-full bg-tg-primary hover:bg-tg-secondary"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? 'Registering...' : 'Register as Client'}
                  </Button>
                </form>
              </TabsContent>
            </Tabs>
          </CardContent>
          <CardFooter className="flex justify-center">
            <p className="text-xs text-muted-foreground">
              By registering, you agree to our Terms of Service and Privacy Policy
            </p>
          </CardFooter>
        </Card>
      </main>
    </div>
  );
};

export default Register;
