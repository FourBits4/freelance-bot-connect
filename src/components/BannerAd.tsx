
import React, { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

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
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  useEffect(() => {
    const fetchAds = async () => {
      const { data, error } = await supabase
        .from('banner_ads')
        .select('*')
        .eq('position', position)
        .eq('is_active', true);

      if (!error && data) {
        const typedAds = data.map(ad => ({
          ...ad,
          position: ad.position as 'top' | 'bottom'
        }));
        setAds(typedAds);
      }
    };

    fetchAds();
  }, [position]);

  useEffect(() => {
    if (ads.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentAdIndex((current) => (current + 1) % ads.length);
    }, 10000);

    return () => clearInterval(interval);
  }, [ads.length]);

  if (ads.length === 0) return null;

  const currentAd = ads[currentAdIndex];
  const adLink = position === 'top' 
    ? "https://wa.me/c/26772871116"
    : "https://www.tiktok.com/@blakking_?_t=ZM-8vp7b7vGSLF&_r=1";

  return (
    <>
      <div 
        className={`w-full bg-gradient-to-r from-purple-100 to-pink-100 p-6 text-center cursor-pointer fixed ${
          position === 'top' ? 'top-0' : 'bottom-0'
        } left-0 z-50 transition-opacity duration-500`}
        onClick={() => setIsDialogOpen(true)}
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

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-center">
              Fourbits Electronics
            </DialogTitle>
            <DialogDescription className="text-center">
              <div className="text-lg font-semibold text-gray-700 mt-2">
                design-research-develop-repair
              </div>
              <div className="text-gray-600 mt-4">
                We supply and distribute electronics Components!
              </div>
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-center mt-6">
            <Button asChild>
              <a 
                href={adLink}
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center gap-2"
              >
                {position === 'top' ? 'View WhatsApp Catalogue' : 'Follow us on TikTok'}
              </a>
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default BannerAd;
