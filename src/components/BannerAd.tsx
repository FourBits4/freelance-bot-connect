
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
  const [ad, setAd] = useState<BannerAd | null>(null);

  useEffect(() => {
    const fetchAd = async () => {
      const { data, error } = await supabase
        .from('banner_ads')
        .select('*')
        .eq('position', position)
        .eq('is_active', true)
        .maybeSingle();

      if (!error && data) {
        setAd(data);
      }
    };

    fetchAd();
  }, [position]);

  if (!ad) return null;

  return (
    <div 
      className={`w-full bg-gradient-to-r from-purple-100 to-pink-100 p-6 text-center ${
        position === 'top' ? 'border-b' : 'border-t'
      } border-gray-200`}
    >
      <div className="container mx-auto flex items-center justify-center gap-4">
        <div className="flex-1 text-center">
          <h3 className="text-lg font-semibold text-gray-800">
            {ad.title}
          </h3>
          <p className="text-sm text-gray-600 mt-1">
            {ad.description}
          </p>
        </div>
      </div>
    </div>
  );
};

export default BannerAd;
