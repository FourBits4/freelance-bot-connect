/*
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { getTelegramUser } from '@/services/telegramAuth';
import { ArrowLeft } from 'lucide-react';

interface AuthSectionProps {
  onLogin: () => void;
  onBackToRegular: () => void;
}

const AuthSection = ({ onLogin, onBackToRegular }: AuthSectionProps) => {
  const [loading, setLoading] = useState(false);
  
  const handleLoginClick = () => {
    setLoading(true);
    // In a real implementation, we would authenticate with our backend here
    setTimeout(() => {
      setLoading(false);
      onLogin();
    }, 1000);
  };

  // Check if already authenticated via Telegram
  useEffect(() => {
    const user = getTelegramUser();
    if (user) {
      onLogin();
    }
  }, [onLogin]);
  
  return (
    <div className="flex flex-col items-center justify-center w-full">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="flex items-center">
            <Button 
              variant="ghost" 
              className="mr-auto p-0 h-8 w-8" 
              onClick={onBackToRegular}
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <CardTitle className="text-2xl text-tg-primary mx-auto">
              Join FreelanceConnect
            </CardTitle>
          </div>
          <CardDescription>
            Connect with clients and freelancers on Telegram
          </CardDescription>
        </CardHeader>
        
        <CardContent>
          <Tabs defaultValue="client" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="client">I'm a Client</TabsTrigger>
              <TabsTrigger value="freelancer">I'm a Freelancer</TabsTrigger>
            </TabsList>
            
            <TabsContent value="client" className="mt-4">
              <p className="text-sm mb-4">
                Post jobs and find talented freelancers for your projects.
              </p>
              <Button 
                className="w-full bg-tg-primary hover:bg-tg-secondary" 
                onClick={handleLoginClick} 
                disabled={loading}
              >
                {loading ? "Connecting..." : "Continue with Telegram"}
              </Button>
            </TabsContent>
            
            <TabsContent value="freelancer" className="mt-4">
              <p className="text-sm mb-4">
                Create your profile and find work opportunities.
              </p>
              <Button 
                className="w-full bg-tg-primary hover:bg-tg-secondary" 
                onClick={handleLoginClick} 
                disabled={loading}
              >
                {loading ? "Connecting..." : "Continue with Telegram"}
              </Button>
            </TabsContent>
          </Tabs>
        </CardContent>
        
        <CardFooter className="flex justify-center flex-col text-center text-xs text-muted-foreground">
          <p>
            By continuing, you agree to our Terms of Service and Privacy Policy.
          </p>
        </CardFooter>
      </Card>
    </div>
    
  );
};

export default AuthSection;
*/
