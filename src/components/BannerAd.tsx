
import React from 'react';

interface BannerAdProps {
  position: 'top' | 'bottom';
}

const BannerAd: React.FC<BannerAdProps> = ({ position }) => {
  return (
    <div 
      className={`w-full bg-tg-muted p-4 text-center ${
        position === 'top' ? 'border-b' : 'border-t'
      }`}
    >
      <div className="container">
        <p className="text-sm text-muted-foreground">
          Advertisement Space - {position === 'top' ? 'Header' : 'Footer'} Banner
        </p>
      </div>
    </div>
  );
};

export default BannerAd;
