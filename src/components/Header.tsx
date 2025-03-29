
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { getTelegramUser, initTelegramApp } from '@/services/telegramAuth';
import { useAuth } from '@/context/AuthContext';
import { LogOut } from 'lucide-react';

const Header = () => {
  const [telegramUser, setTelegramUser] = useState(getTelegramUser());
  const { user, signOut } = useAuth();
  
  useEffect(() => {
    initTelegramApp();
  }, []);
  
  const handleLogout = async () => {
    await signOut();
  };
  
  return (
    <header className="sticky top-0 z-30 w-full bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b">
      <div className="container flex h-14 max-w-screen-md items-center">
        <div className="flex flex-1 items-center justify-between">
          <div className="flex items-center space-x-2">
            <Link to="/" className="font-bold text-tg-primary text-xl">FreelanceConnect</Link>
          </div>
          
          <div className="flex items-center gap-2">
            {telegramUser ? (
              <div className="flex items-center gap-2">
                {telegramUser.photo_url && (
                  <img 
                    src={telegramUser.photo_url} 
                    alt={telegramUser.first_name} 
                    className="w-8 h-8 rounded-full object-cover"
                  />
                )}
                <span className="text-sm font-medium hidden sm:inline-block">
                  {telegramUser.first_name}
                </span>
              </div>
            ) : user ? (
              <div className="flex items-center gap-2">
                <Button 
                  size="sm" 
                  variant="ghost" 
                  onClick={handleLogout}
                  className="flex items-center gap-1"
                >
                  <LogOut size={16} />
                  <span className="hidden sm:inline">Logout</span>
                </Button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Button size="sm" variant="outline" asChild>
                  <Link to="/register">Register</Link>
                </Button>
                <Button size="sm" variant="outline" asChild>
                  <Link to="/auth">Login</Link>
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
