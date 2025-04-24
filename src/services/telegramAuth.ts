
interface TelegramUser {
  id: number;
  first_name: string;
  last_name?: string;
  username?: string;
  photo_url?: string;
  auth_date: number;
  hash: string;
}

// This is a mock of the Telegram WebApp object
// In a real implementation, Telegram provides this object
declare global {
  interface Window {
    Telegram: {
      WebApp: {
        initData: string;
        initDataUnsafe: TelegramUser;
        ready: () => void;
        close: () => void;
        expand: () => void;
        MainButton: {
          text: string;
          isVisible: boolean;
          show: () => void;
          hide: () => void;
          onClick: (callback: () => void) => void;
        };
      };
    };
  }
}

export const getTelegramUser = (): TelegramUser | null => {
  if (window.Telegram?.WebApp) {
    return window.Telegram.WebApp.initDataUnsafe.user;
  }
  
  // For development/testing, return mock user data
  if (process.env.NODE_ENV === 'development') {
    return {
      id: 12345678,
      first_name: 'Test',
      last_name: 'User',
      username: 'testuser',
      photo_url: 'https://placehold.co/200',
      auth_date: Math.floor(Date.now() / 1000),
      hash: 'mock-hash'
    };
  }
  
  return null;
};

export const initTelegramApp = () => {
  if (window.Telegram?.WebApp) {
    // Signal to Telegram that our app is ready
    window.Telegram.WebApp.ready();
    
    // Expand the Web App to take the full screen height
    window.Telegram.WebApp.expand();
  }
};
