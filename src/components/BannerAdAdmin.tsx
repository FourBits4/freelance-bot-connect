
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { BannerAd, getBannerAds, updateBannerAd } from '@/services/bannerAdService';

const BannerAdAdmin = () => {
  const [ads, setAds] = useState<BannerAd[]>([]);
  const [selectedAd, setSelectedAd] = useState<BannerAd | null>(null);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    background_color: '',
    image_url: '',
    is_active: true
  });

  useEffect(() => {
    const fetchAds = async () => {
      setLoading(true);
      const data = await getBannerAds();
      setAds(data);
      setLoading(false);
    };

    fetchAds();
  }, []);

  const handleAdSelect = (ad: BannerAd) => {
    setSelectedAd(ad);
    setFormData({
      title: ad.title,
      description: ad.description,
      background_color: ad.background_color || '',
      image_url: ad.image_url || '',
      is_active: ad.is_active
    });
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSwitchChange = (checked: boolean) => {
    setFormData(prev => ({ ...prev, is_active: checked }));
  };

  const handleSelectChange = (value: string) => {
    setFormData(prev => ({ ...prev, background_color: value }));
  };

  const handleSave = async () => {
    if (!selectedAd) return;
    
    const updatedAd = await updateBannerAd(selectedAd.id, {
      title: formData.title,
      description: formData.description,
      background_color: formData.background_color,
      image_url: formData.image_url,
      is_active: formData.is_active
    });
    
    if (updatedAd) {
      // Refresh the ads list
      const freshAds = await getBannerAds();
      setAds(freshAds);
      setSelectedAd(null);
    }
  };

  const colorOptions = [
    { value: 'from-purple-100 to-pink-100', label: 'Purple to Pink' },
    { value: 'from-blue-100 to-teal-100', label: 'Blue to Teal' },
    { value: 'from-green-100 to-blue-100', label: 'Green to Blue' },
    { value: 'from-yellow-100 to-orange-100', label: 'Yellow to Orange' },
    { value: 'from-red-100 to-pink-100', label: 'Red to Pink' }
  ];

  if (loading) {
    return <div className="p-4">Loading banner ads...</div>;
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Banner Ads Management</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h3 className="text-lg font-semibold mb-4">Available Ads</h3>
              <div className="space-y-2">
                {ads.length > 0 ? (
                  ads.map(ad => (
                    <div 
                      key={ad.id}
                      className={`p-3 border rounded-md cursor-pointer ${selectedAd?.id === ad.id ? 'border-primary bg-primary/10' : ''}`}
                      onClick={() => handleAdSelect(ad)}
                    >
                      <div className="flex justify-between items-center">
                        <div>
                          <p className="font-medium">{ad.title}</p>
                          <p className="text-sm text-muted-foreground">{ad.position} position</p>
                        </div>
                        <div className={`h-3 w-3 rounded-full ${ad.is_active ? 'bg-green-500' : 'bg-red-500'}`} />
                      </div>
                    </div>
                  ))
                ) : (
                  <p>No banner ads found.</p>
                )}
              </div>
            </div>

            {selectedAd && (
              <div>
                <h3 className="text-lg font-semibold mb-4">Edit Banner</h3>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="title">Title</Label>
                    <Input 
                      id="title" 
                      name="title" 
                      value={formData.title} 
                      onChange={handleInputChange} 
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea 
                      id="description" 
                      name="description" 
                      value={formData.description} 
                      onChange={handleInputChange}
                      rows={3}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="background_color">Background Color</Label>
                    <Select 
                      value={formData.background_color} 
                      onValueChange={handleSelectChange}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select color scheme" />
                      </SelectTrigger>
                      <SelectContent>
                        {colorOptions.map(option => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <div className={`h-8 mt-2 rounded-md bg-gradient-to-r ${formData.background_color}`} />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="image_url">Image URL</Label>
                    <Input 
                      id="image_url" 
                      name="image_url" 
                      value={formData.image_url} 
                      onChange={handleInputChange}
                    />
                    {formData.image_url && (
                      <div className="mt-2 h-20 w-20 rounded-md overflow-hidden">
                        <img 
                          src={formData.image_url} 
                          alt="Preview" 
                          className="h-full w-full object-cover"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = 'https://via.placeholder.com/150?text=Invalid+URL';
                          }}
                        />
                      </div>
                    )}
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Switch 
                      checked={formData.is_active} 
                      onCheckedChange={handleSwitchChange} 
                      id="is_active" 
                    />
                    <Label htmlFor="is_active">Active</Label>
                  </div>
                  
                  <Button 
                    onClick={handleSave} 
                    className="w-full mt-4"
                  >
                    Save Changes
                  </Button>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default BannerAdAdmin;
