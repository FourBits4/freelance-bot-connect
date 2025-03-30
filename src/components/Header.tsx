
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { getTelegramUser, initTelegramApp } from '@/services/telegramAuth';

const Header = () => {
  const [user, setUser] = useState(getTelegramUser());
  
  useEffect(() => {
    initTelegramApp();
  }, []);
  
  return (
    <header className="sticky top-0 z-30 w-full bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b">
      <div className="container flex h-14 max-w-screen-md items-center">
        <div className="flex flex-1 items-center justify-between">
          <div className="flex items-center space-x-2">
            <Link to="/" className="font-bold text-tg-primary text-xl">FreelanceConnect</Link>
          </div>
          
          <div className="flex items-center gap-2">
            {user ? (
              <div className="flex items-center gap-2">
                {user.photo_url && (
                  <img 
                    src={user.photo_url} 
                    alt={user.first_name} 
                    className="w-8 h-8 rounded-full object-cover"
                  />
                )}
                <span className="text-sm font-medium hidden sm:inline-block">
                  {user.first_name}
                </span>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Button size="sm" variant="outline" asChild>
                  <Link to="/register">Register</Link>
                </Button>
                <Button size="sm" variant="outline">
                  Login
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
