
import React from 'react';

interface BannerAdProps {
  position: 'top' | 'bottom';
}

const BannerAd: React.FC<BannerAdProps> = ({ position }) => {
  return (
    <div 
      className={`w-full bg-gradient-to-r from-purple-100 to-pink-100 p-6 text-center ${
        position === 'top' ? 'border-b' : 'border-t'
      } border-gray-200`}
    >
      <div className="container mx-auto flex items-center justify-center gap-4">
        <div className="flex-1 text-center">
          <h3 className="text-lg font-semibold text-gray-800">
            {position === 'top' 
              ? "🚀 Get 20% off on Premium Plans!" 
              : "💼 Hire Top Freelancers Today!"}
          </h3>
          <p className="text-sm text-gray-600 mt-1">
            {position === 'top'
              ? "Limited time offer for new clients"
              : "Find the perfect match for your project"}
          </p>
        </div>
      </div>
    </div>
  );
};

export default BannerAd;

