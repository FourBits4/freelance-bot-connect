
import { useState, useEffect } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { PlusCircle, Users, Briefcase } from 'lucide-react';
import Header from '@/components/Header';
import SearchBar from '@/components/SearchBar';
import JobListing from '@/components/JobListing';
import FreelancerProfile from '@/components/FreelancerProfile';
import AuthSection from '@/components/AuthSection';
import JobPostForm from '@/components/JobPostForm';
import { getJobs, getFreelancers, type Job, type Freelancer } from '@/services/apiService';
import { getTelegramUser } from '@/services/telegramAuth';
import { useToast } from '@/components/ui/use-toast';

const Index = () => {
  const { toast } = useToast();
  const [authenticated, setAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [freelancers, setFreelancers] = useState<Freelancer[]>([]);
  const [filteredJobs, setFilteredJobs] = useState<Job[]>([]);
  const [filteredFreelancers, setFilteredFreelancers] = useState<Freelancer[]>([]);
  const [showJobForm, setShowJobForm] = useState(false);
  const [activeTab, setActiveTab] = useState('jobs');
  const [searchQuery, setSearchQuery] = useState('');
  
  const user = getTelegramUser();
  
  // Fetch data when component mounts
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [jobsData, freelancersData] = await Promise.all([
          getJobs(),
          getFreelancers()
        ]);
        
        setJobs(jobsData);
        setFilteredJobs(jobsData);
        setFreelancers(freelancersData);
        setFilteredFreelancers(freelancersData);
      } catch (error) {
        console.error('Error fetching data:', error);
        toast({
          title: "Error",
          description: "Failed to load data. Please try again.",
          variant: "destructive"
        });
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
    
    // Check if user is already authenticated via Telegram
    const telegramUser = getTelegramUser();
    if (telegramUser) {
      setAuthenticated(true);
    }
  }, [toast]);
  
  // Handle search functionality
  const handleSearch = (query: string) => {
    setSearchQuery(query);
    
    if (!query.trim()) {
      setFilteredJobs(jobs);
      setFilteredFreelancers(freelancers);
      return;
    }
    
    const lowerQuery = query.toLowerCase();
    
    if (activeTab === 'jobs') {
      const filtered = jobs.filter(job => 
        job.title.toLowerCase().includes(lowerQuery) || 
        job.description.toLowerCase().includes(lowerQuery) ||
        job.skills.some(skill => skill.toLowerCase().includes(lowerQuery))
      );
      setFilteredJobs(filtered);
    } else {
      const filtered = freelancers.filter(freelancer => 
        freelancer.name.toLowerCase().includes(lowerQuery) || 
        freelancer.bio.toLowerCase().includes(lowerQuery) ||
        freelancer.skills.some(skill => skill.toLowerCase().includes(lowerQuery))
      );
      setFilteredFreelancers(filtered);
    }
  };
  
  // Handle job posting success
  const handleJobPostSuccess = () => {
    setShowJobForm(false);
    // In a real app, we would fetch the updated job listings
    toast({
      title: "Success",
      description: "Your job has been posted successfully.",
    });
  };
  
  if (!authenticated) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 container py-6">
          <AuthSection onLogin={() => setAuthenticated(true)} />
        </main>
      </div>
    );
  }
  
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1 container py-4">
        {showJobForm ? (
          <div className="mb-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold">Post a New Job</h2>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => setShowJobForm(false)}
              >
                Cancel
              </Button>
            </div>
            <JobPostForm 
              clientId={user?.id || 0} 
              onSuccess={handleJobPostSuccess} 
            />
          </div>
        ) : (
          <>
            <div className="mb-4 flex justify-between items-center">
              <h1 className="text-2xl font-bold text-tg-primary">FreelanceConnect</h1>
              <Button 
                onClick={() => setShowJobForm(true)}
                className="bg-tg-primary hover:bg-tg-secondary"
              >
                <PlusCircle className="mr-2 h-4 w-4" />
                Post Job
              </Button>
            </div>
            
            <SearchBar onSearch={handleSearch} />
            
            <Tabs 
              defaultValue="jobs" 
              className="w-full" 
              value={activeTab} 
              onValueChange={(value) => {
                setActiveTab(value);
                if (searchQuery) {
                  handleSearch(searchQuery);
                }
              }}
            >
              <TabsList className="grid w-full grid-cols-2 mb-4">
                <TabsTrigger value="jobs" className="flex items-center">
                  <Briefcase className="mr-2 h-4 w-4" />
                  Jobs
                </TabsTrigger>
                <TabsTrigger value="freelancers" className="flex items-center">
                  <Users className="mr-2 h-4 w-4" />
                  Freelancers
                </TabsTrigger>
              </TabsList>
              
              <TabsContent value="jobs" className="space-y-4">
                {loading ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="bg-muted rounded-md h-40 animate-pulse-light" />
                    ))}
                  </div>
                ) : filteredJobs.length > 0 ? (
                  <div className="space-y-4">
                    {filteredJobs.map((job) => (
                      <JobListing key={job.id} job={job} />
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-muted-foreground">No jobs found.</p>
                    {searchQuery && (
                      <Button 
                        variant="link" 
                        onClick={() => handleSearch('')}
                        className="mt-2"
                      >
                        Clear search
                      </Button>
                    )}
                  </div>
                )}
              </TabsContent>
              
              <TabsContent value="freelancers" className="space-y-4">
                {loading ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="bg-muted rounded-md h-40 animate-pulse-light" />
                    ))}
                  </div>
                ) : filteredFreelancers.length > 0 ? (
                  <div className="space-y-4">
                    {filteredFreelancers.map((freelancer) => (
                      <FreelancerProfile key={freelancer.id} freelancer={freelancer} />
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-muted-foreground">No freelancers found.</p>
                    {searchQuery && (
                      <Button 
                        variant="link" 
                        onClick={() => handleSearch('')}
                        className="mt-2"
                      >
                        Clear search
                      </Button>
                    )}
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </>
        )}
      </main>
      
      <footer className="container py-4 border-t text-center text-xs text-muted-foreground">
        <p>© 2023 FreelanceConnect - Telegram Mini App</p>
      </footer>
    </div>
  );
};

export default Index;
