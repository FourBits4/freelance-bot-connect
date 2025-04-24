
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/components/ui/use-toast';
import Header from '@/components/Header';
import AuthSection from '@/components/AuthSection';
import { LoginForm } from '@/components/auth/LoginForm';
import { RegisterForm } from '@/components/auth/RegisterForm';
import type { LoginFormValues, RegisterFormValues } from '@/schemas/authSchemas';

const Auth = () => {
  const { signIn, signUp, user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<string>("login");
  const [showTelegramAuth, setShowTelegramAuth] = useState(false);

  // If user is already logged in, redirect to home
  if (user) {
    navigate('/');
    return null;
  }

  const handleTelegramLogin = () => {
    setShowTelegramAuth(true);
  };

  const handleRegularAuth = () => {
    setShowTelegramAuth(false);
  };

  const handleLogin = async (values: LoginFormValues) => {
    setIsLoading(true);
    try {
      await signIn(values.email, values.password);
      navigate('/');
    } catch (error) {
      console.error('Login error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (values: RegisterFormValues) => {
    setIsLoading(true);
    try {
      // Prepare metadata based on user type
      const metadata: any = {
        full_name: values.fullName,
        user_type: values.userType,
      };

      if (values.userType === 'freelancer') {
        metadata.skills = values.skills;
        metadata.hourly_rate = values.hourlyRate;
      } else if (values.userType === 'client') {
        metadata.company = values.company;
      }

      await signUp(values.email, values.password, metadata);
      toast({
        title: "Registration Submitted",
        description: "Please check your email to confirm your registration.",
      });
      
      // Switch to login tab
      setActiveTab("login");
    } catch (error) {
      console.error('Registration error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 container py-8">
        <div className="flex items-center justify-center">
          {showTelegramAuth ? (
            <div className="w-full max-w-md flex justify-center">
              <AuthSection 
                onLogin={() => navigate('/')} 
                onBackToRegular={handleRegularAuth}
              />
            </div>
          ) : (
            <Card className="w-full max-w-md">
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="login">Login</TabsTrigger>
                  <TabsTrigger value="register">Register</TabsTrigger>
                </TabsList>
                
                <TabsContent value="login">
                  <CardHeader>
                    <CardTitle>Login</CardTitle>
                    <CardDescription>
                      Enter your credentials to access your account
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <LoginForm onSubmit={handleLogin} isLoading={isLoading} />
                    <div className="mt-4">
                      <div className="relative">
                        <div className="absolute inset-0 flex items-center">
                          <span className="w-full border-t" />
                        </div>
                        <div className="relative flex justify-center text-xs uppercase">
                          <span className="bg-background px-2 text-muted-foreground">
                            Or continue with
                          </span>
                        </div>
                      </div>
                      <Button
                        variant="outline"
                        className="w-full mt-4 bg-tg-primary text-white hover:bg-tg-secondary"
                        onClick={handleTelegramLogin}
                      >
                        Continue with Telegram
                      </Button>
                    </div>
                  </CardContent>
                </TabsContent>
                
                <TabsContent value="register">
                  <CardHeader>
                    <CardTitle>Create an Account</CardTitle>
                    <CardDescription>
                      Register to start freelancing or hiring
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <RegisterForm onSubmit={handleRegister} isLoading={isLoading} />
                    <div className="mt-4">
                      <div className="relative">
                        <div className="absolute inset-0 flex items-center">
                          <span className="w-full border-t" />
                        </div>
                        <div className="relative flex justify-center text-xs uppercase">
                          <span className="bg-background px-2 text-muted-foreground">
                            Or continue with
                          </span>
                        </div>
                      </div>
                      <Button
                        variant="outline"
                        className="w-full mt-4 bg-tg-primary text-white hover:bg-tg-secondary"
                        onClick={handleTelegramLogin}
                      >
                        Continue with Telegram
                      </Button>
                    </div>
                  </CardContent>
                </TabsContent>
              </Tabs>
              <CardFooter className="text-center text-sm text-muted-foreground">
                By continuing, you agree to our Terms of Service and Privacy Policy.
              </CardFooter>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
};

export default Auth;
