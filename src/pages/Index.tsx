
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { PlusCircle, Users, Briefcase, LogIn } from 'lucide-react';
import Header from '@/components/Header';
import SearchBar from '@/components/SearchBar';
import JobListing from '@/components/JobListing';
import FreelancerProfile from '@/components/FreelancerProfile';
import JobPostForm from '@/components/JobPostForm';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/context/AuthContext';
import { getProjects, getFreelancers, Project } from '@/services/supabaseService';

const Index = () => {
  const { toast } = useToast();
  const { user, isClient } = useAuth();
  const navigate = useNavigate();
  
  const [loading, setLoading] = useState(true);
  const [projects, setProjects] = useState<Project[]>([]);
  const [freelancers, setFreelancers] = useState<any[]>([]);
  const [filteredProjects, setFilteredProjects] = useState<Project[]>([]);
  const [filteredFreelancers, setFilteredFreelancers] = useState<any[]>([]);
  const [showJobForm, setShowJobForm] = useState(false);
  const [activeTab, setActiveTab] = useState('jobs');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Fetch data when component mounts
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [projectsData, freelancersData] = await Promise.all([
          getFreelancers(),
          getProjects()
          
        ]);
        
        setProjects(projectsData);
        setFilteredProjects(projectsData);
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
  }, [toast]);
  
  // Handle search functionality
  const handleSearch = (query: string) => {
    setSearchQuery(query);
    
    if (!query.trim()) {
      setFilteredProjects(projects);
      setFilteredFreelancers(freelancers);
      return;
    }
    
    const lowerQuery = query.toLowerCase();
    
    if (activeTab === 'jobs') {
      const filtered = projects.filter(project => 
        project.title.toLowerCase().includes(lowerQuery) || 
        project.description.toLowerCase().includes(lowerQuery) ||
        (project.skills && project.skills.some(skill => skill.toLowerCase().includes(lowerQuery)))
      );
      setFilteredProjects(filtered);
    } else {
      const filtered = freelancers.filter(freelancer => 
        freelancer.full_name?.toLowerCase().includes(lowerQuery) || 
        freelancer.bio?.toLowerCase().includes(lowerQuery) ||
        (freelancer.freelancer_profiles?.skills && 
         freelancer.freelancer_profiles.skills.some((skill: string) => skill.toLowerCase().includes(lowerQuery)))
      );
      setFilteredFreelancers(filtered);
    }
  };
  
  // Handle job posting success
  const handleJobPostSuccess = async () => {
    setShowJobForm(false);
    
    // Fetch updated projects
    try {
      const projectsData = await getProjects();
      setProjects(projectsData);
      setFilteredProjects(projectsData);
    } catch (error) {
      console.error('Error fetching updated projects:', error);
    }
  };
  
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
            <JobPostForm onSuccess={handleJobPostSuccess} />
          </div>
        ) : (
          <>
            <div className="mb-4 flex justify-between items-center">
              <h1 className="text-2xl font-bold text-tg-primary">FreelanceConnect</h1>
              
              {user ? (
                isClient && (
                  <Button 
                    onClick={() => setShowJobForm(true)}
                    className="bg-tg-primary hover:bg-tg-secondary"
                  >
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Post Job
                  </Button>
                )
              ) : (
                <Button 
                  onClick={() => navigate('/auth')}
                  className="bg-tg-primary hover:bg-tg-secondary"
                >
                  <LogIn className="mr-2 h-4 w-4" />
                  Sign In
                </Button>
              )}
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
                ) : filteredProjects.length > 0 ? (
                  <div className="space-y-4">
                    {filteredProjects.map((project) => (
                      <JobListing 
                        key={project.id} 
                        job={{
                          id: parseInt(project.id),
                          title: project.title,
                          description: project.description,
                          budget: parseFloat(project.budget.toString()),
                          clientId: parseInt(project.client_id),
                          skills: project.skills || [],
                          createdAt: project.created_at
                        }} 
                        isAwarded={project.status === 'awarded'}
                      />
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
                      <FreelancerProfile 
                        key={freelancer.id} 
                        freelancer={{
                          id: parseInt(freelancer.id),
                          name: freelancer.full_name || 'Freelancer',
                          bio: freelancer.bio || 'No bio provided',
                          hourlyRate: freelancer.freelancer_profiles?.hourly_rate || 0,
                          skills: freelancer.freelancer_profiles?.skills || [],
                          profilePicture: freelancer.avatar_url || 'https://placehold.co/150'
                        }} 
                      />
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
