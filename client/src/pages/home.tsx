import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import UploadZone from "@/components/upload-zone";
import OutfitCard from "@/components/outfit-card";
import WardrobeItem from "@/components/wardrobe-item";
import MobileNav from "@/components/mobile-nav";
import { Shirt, Camera, Sparkles, Grid3X3, RefreshCw, Search, User, Menu, Heart, BarChart3, Palette, Lightbulb } from "lucide-react";
import type { ClothingItem, Outfit } from "@shared/schema";

export default function Home() {
  const [selectedOccasion, setSelectedOccasion] = useState("casual");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const { toast } = useToast();

  // Fetch clothing items
  const { data: clothingItems = [], isLoading: itemsLoading } = useQuery<ClothingItem[]>({
    queryKey: ['/api/clothing-items'],
  });

  // Fetch outfit recommendations
  const { data: outfits = [], isLoading: outfitsLoading } = useQuery<Outfit[]>({
    queryKey: ['/api/outfits', selectedOccasion],
  });

  // Generate outfits mutation
  const generateOutfitsMutation = useMutation({
    mutationFn: async (data: { occasion: string; season?: string }) => {
      const response = await fetch('/api/generate-outfits', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error('Failed to generate outfits');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/outfits'] });
      toast({
        title: "Outfits Generated",
        description: "New outfit recommendations have been created!",
      });
    },
    onError: () => {
      toast({
        title: "Generation Failed",
        description: "Unable to generate outfits. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleGenerateOutfits = () => {
    generateOutfitsMutation.mutate({ occasion: selectedOccasion });
  };

  const filteredClothingItems = clothingItems.filter(item => 
    selectedCategory === "all" || item.category === selectedCategory
  );

  const filteredOutfits = outfits.filter(outfit => 
    selectedOccasion === "all" || outfit.occasion === selectedOccasion
  );

  // Calculate style insights
  const styleInsights = {
    mostWornCategory: clothingItems.length > 0 
      ? clothingItems.reduce((acc, item) => {
          acc[item.category] = (acc[item.category] || 0) + 1;
          return acc;
        }, {} as Record<string, number>)
      : {},
    topColors: clothingItems.length > 0
      ? clothingItems.reduce((acc, item) => {
          acc[item.color] = (acc[item.color] || 0) + 1;
          return acc;
        }, {} as Record<string, number>)
      : {},
  };

  const mostWornCategory = Object.entries(styleInsights.mostWornCategory)
    .sort(([,a], [,b]) => b - a)[0]?.[0] || "No data";
  
  const topColors = Object.entries(styleInsights.topColors)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 2)
    .map(([color]) => color)
    .join(" & ") || "No data";

  return (
    <div className="min-h-screen bg-soft-white">
      {/* Header Navigation */}
      <header className="bg-white shadow-sm border-b border-gray-100 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <Shirt className="h-8 w-8 text-fashion-gold" />
              <h1 className="text-xl font-bold text-fashion-black">StyleCurate</h1>
            </div>
            
            <nav className="hidden md:flex items-center space-x-8">
              <a href="#" className="text-fashion-black hover:text-fashion-gold transition-colors font-medium">My Wardrobe</a>
              <a href="#" className="text-neutral-gray hover:text-fashion-gold transition-colors">Outfits</a>
              <a href="#" className="text-neutral-gray hover:text-fashion-gold transition-colors">Discover</a>
            </nav>
            
            <div className="flex items-center space-x-4">
              <Button variant="ghost" size="icon" className="text-neutral-gray hover:text-fashion-gold">
                <Search className="h-5 w-5" />
              </Button>
              <Button variant="ghost" size="icon" className="text-neutral-gray hover:text-fashion-gold">
                <User className="h-5 w-5" />
              </Button>
              <Button variant="ghost" size="icon" className="md:hidden text-neutral-gray hover:text-fashion-gold">
                <Menu className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Welcome Section */}
        <section className="mb-12">
          <div className="text-center mb-8">
            <h2 className="text-3xl md:text-4xl font-bold text-fashion-black mb-4">
              Your AI Fashion Assistant
            </h2>
            <p className="text-lg text-neutral-gray max-w-2xl mx-auto">
              Upload photos of your clothing items and let our AI create stunning outfit combinations for any occasion.
            </p>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card className="hover:shadow-md transition-shadow cursor-pointer">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-fashion-gold bg-opacity-10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Camera className="h-6 w-6 text-fashion-gold" />
                </div>
                <h3 className="font-semibold text-fashion-black mb-2">Add New Items</h3>
                <p className="text-sm text-neutral-gray">Upload photos to expand your digital wardrobe</p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={handleGenerateOutfits}>
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-fashion-gold bg-opacity-10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Sparkles className="h-6 w-6 text-fashion-gold" />
                </div>
                <h3 className="font-semibold text-fashion-black mb-2">Generate Outfits</h3>
                <p className="text-sm text-neutral-gray">Get AI-powered style recommendations</p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-md transition-shadow cursor-pointer">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-fashion-gold bg-opacity-10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Grid3X3 className="h-6 w-6 text-fashion-gold" />
                </div>
                <h3 className="font-semibold text-fashion-black mb-2">Browse Wardrobe</h3>
                <p className="text-sm text-neutral-gray">Explore your clothing collection</p>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Photo Upload Section */}
        <section className="mb-12">
          <Card>
            <CardContent className="p-8">
              <h3 className="text-2xl font-bold text-fashion-black mb-6">Upload Clothing Photos</h3>
              <UploadZone />
            </CardContent>
          </Card>
        </section>

        {/* Outfit Recommendations Section */}
        <section className="mb-12">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-2xl font-bold text-fashion-black">Today's Outfit Suggestions</h3>
            <Button 
              onClick={handleGenerateOutfits}
              disabled={generateOutfitsMutation.isPending}
              className="bg-fashion-gold hover:bg-fashion-gold/90 text-white"
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${generateOutfitsMutation.isPending ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </div>

          {/* Occasion Filter */}
          <div className="flex flex-wrap gap-3 mb-8">
            {['casual', 'business', 'formal', 'travel', 'weekend'].map((occasion) => (
              <Button
                key={occasion}
                onClick={() => setSelectedOccasion(occasion)}
                variant={selectedOccasion === occasion ? "default" : "outline"}
                className={selectedOccasion === occasion 
                  ? "bg-fashion-gold text-white hover:bg-fashion-gold/90" 
                  : "border-gray-300 text-neutral-gray hover:bg-gray-100"
                }
                size="sm"
              >
                {occasion.charAt(0).toUpperCase() + occasion.slice(1)}
              </Button>
            ))}
          </div>

          {/* Outfit Grid */}
          {outfitsLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <Card key={i} className="overflow-hidden">
                  <div className="w-full h-64 bg-gray-200 animate-pulse" />
                  <CardContent className="p-4">
                    <div className="h-4 bg-gray-200 rounded animate-pulse mb-2" />
                    <div className="h-3 bg-gray-200 rounded animate-pulse w-2/3" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : filteredOutfits.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredOutfits.map((outfit) => (
                <OutfitCard key={outfit.id} outfit={outfit} clothingItems={clothingItems} />
              ))}
            </div>
          ) : (
            <Card className="p-8 text-center">
              <Sparkles className="h-12 w-12 text-neutral-gray mx-auto mb-4" />
              <p className="text-neutral-gray">No outfits available. Generate some recommendations!</p>
            </Card>
          )}
        </section>

        {/* My Wardrobe Section */}
        <section className="mb-12">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-2xl font-bold text-fashion-black">My Wardrobe</h3>
            <div className="flex items-center space-x-4">
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  <SelectItem value="tops">Tops</SelectItem>
                  <SelectItem value="bottoms">Bottoms</SelectItem>
                  <SelectItem value="dresses">Dresses</SelectItem>
                  <SelectItem value="outerwear">Outerwear</SelectItem>
                  <SelectItem value="shoes">Shoes</SelectItem>
                  <SelectItem value="accessories">Accessories</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Wardrobe Grid */}
          {itemsLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <Card key={i} className="overflow-hidden">
                  <div className="aspect-square bg-gray-200 animate-pulse" />
                  <CardContent className="p-3">
                    <div className="h-3 bg-gray-200 rounded animate-pulse mb-1" />
                    <div className="h-2 bg-gray-200 rounded animate-pulse w-1/2" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : filteredClothingItems.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {filteredClothingItems.map((item) => (
                <WardrobeItem key={item.id} item={item} />
              ))}
            </div>
          ) : (
            <Card className="p-8 text-center">
              <Shirt className="h-12 w-12 text-neutral-gray mx-auto mb-4" />
              <p className="text-neutral-gray">No clothing items found. Upload some photos to get started!</p>
            </Card>
          )}
        </section>

        {/* Style Insights Section */}
        <section className="mb-12">
          <h3 className="text-2xl font-bold text-fashion-black mb-6">Style Insights</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center mb-4">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                    <BarChart3 className="h-5 w-5 text-blue-600" />
                  </div>
                  <h4 className="font-semibold text-fashion-black">Most Worn</h4>
                </div>
                <p className="text-2xl font-bold text-fashion-black mb-1">
                  {mostWornCategory.charAt(0).toUpperCase() + mostWornCategory.slice(1)}
                </p>
                <p className="text-sm text-neutral-gray">Your most common clothing category</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center mb-4">
                  <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center mr-3">
                    <Palette className="h-5 w-5 text-green-600" />
                  </div>
                  <h4 className="font-semibold text-fashion-black">Favorite Colors</h4>
                </div>
                <p className="text-2xl font-bold text-fashion-black mb-1">{topColors}</p>
                <p className="text-sm text-neutral-gray">Your most used colors</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center mb-4">
                  <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center mr-3">
                    <Lightbulb className="h-5 w-5 text-purple-600" />
                  </div>
                  <h4 className="font-semibold text-fashion-black">Style Suggestion</h4>
                </div>
                <p className="text-2xl font-bold text-fashion-black mb-1">Add Variety</p>
                <p className="text-sm text-neutral-gray">Try exploring new colors and styles</p>
              </CardContent>
            </Card>
          </div>
        </section>

      </main>

      {/* Mobile Navigation */}
      <MobileNav />
    </div>
  );
}
