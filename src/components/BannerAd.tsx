
import React, { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface BannerAdProps {
  position: 'top' | 'bottom';
}

interface BannerAd {
  id: string;
  title: string;
  description: string;
  position: 'top' | 'bottom';
  is_active: boolean;
}

const BannerAd: React.FC<BannerAdProps> = ({ position }) => {
  const [ads, setAds] = useState<BannerAd[]>([]);
  const [currentAdIndex, setCurrentAdIndex] = useState(0);

  useEffect(() => {
    const fetchAds = async () => {
      const { data, error } = await supabase
        .from('banner_ads')
        .select('*')
        .eq('position', position)
        .eq('is_active', true);

      if (!error && data) {
        // Ensure position is typed correctly
        const typedAds = data.map(ad => ({
          ...ad,
          position: ad.position as 'top' | 'bottom'
        }));
        setAds(typedAds);
      }
    };

    fetchAds();
  }, [position]);

  // Rotate ads every 10 seconds
  useEffect(() => {
    if (ads.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentAdIndex((current) => (current + 1) % ads.length);
    }, 10000);

    return () => clearInterval(interval);
  }, [ads.length]);

  if (ads.length === 0) return null;

  const currentAd = ads[currentAdIndex];

  return (
    <div 
      className={`w-full bg-gradient-to-r from-purple-100 to-pink-100 p-6 text-center ${
        position === 'top' ? 'border-b' : 'border-t'
      } border-gray-200 transition-opacity duration-500`}
    >
      <div className="container mx-auto flex items-center justify-center gap-4">
        <div className="flex-1 text-center">
          <h3 className="text-lg font-semibold text-gray-800">
            {currentAd.title}
          </h3>
          <p className="text-sm text-gray-600 mt-1">
            {currentAd.description}
          </p>
        </div>
      </div>
    </div>
  );
};

export default BannerAd;
