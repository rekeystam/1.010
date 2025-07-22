import { useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Heart } from "lucide-react";
import type { Outfit, ClothingItem } from "@shared/schema";

interface OutfitCardProps {
  outfit: Outfit;
  clothingItems: ClothingItem[];
}

export default function OutfitCard({ outfit, clothingItems }: OutfitCardProps) {
  const outfitItems = clothingItems.filter(item => 
    outfit.itemIds.includes(item.id)
  );

  const favoriteMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await fetch(`/api/outfits/${id}/favorite`, {
        method: 'PATCH',
      });
      if (!response.ok) throw new Error('Failed to update favorite');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/outfits'] });
    },
  });

  const handleFavorite = () => {
    favoriteMutation.mutate(outfit.id);
  };

  const occasionColors: Record<string, string> = {
    casual: "bg-green-500",
    business: "bg-fashion-gold",
    formal: "bg-purple-600",
    travel: "bg-blue-500",
    weekend: "bg-orange-500",
  };

  // Use the first item's image as the main image, or a placeholder
  const mainImage = outfitItems[0]?.imageUrl || '/api/placeholder/300/400';

  return (
    <Card className="overflow-hidden hover:shadow-md transition-shadow">
      <div className="aspect-[3/4] bg-gray-50 relative">
        <img 
          src={mainImage}
          alt={outfit.title}
          className="w-full h-full object-cover"
          onError={(e) => {
            (e.target as HTMLImageElement).src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="300" height="400" viewBox="0 0 300 400"%3E%3Crect width="300" height="400" fill="%23f3f4f6"/%3E%3Ctext x="150" y="200" text-anchor="middle" fill="%236b7280" font-family="Arial" font-size="16"%3EOutfit%3C/text%3E%3C/svg%3E';
          }}
        />
        <div className="absolute top-3 right-3">
          <Button
            size="icon"
            variant="secondary"
            className="h-8 w-8 bg-white bg-opacity-90 hover:bg-white"
            onClick={handleFavorite}
            disabled={favoriteMutation.isPending}
          >
            <Heart 
              className={`h-4 w-4 ${outfit.favorited ? 'text-red-500 fill-red-500' : 'text-neutral-gray'}`} 
            />
          </Button>
        </div>
        <div className="absolute bottom-3 left-3">
          <Badge 
            className={`${occasionColors[outfit.occasion] || 'bg-gray-500'} text-white`}
          >
            {outfit.occasion.charAt(0).toUpperCase() + outfit.occasion.slice(1)}
          </Badge>
        </div>
      </div>
      
      <CardContent className="p-4">
        <h4 className="font-semibold text-fashion-black mb-2">{outfit.title}</h4>
        <p className="text-sm text-neutral-gray mb-3">{outfit.description}</p>
        
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="flex -space-x-1">
              {outfitItems.slice(0, 3).map((item, index) => {
                const colorMap: Record<string, string> = {
                  black: '#000000',
                  white: '#ffffff',
                  blue: '#3b82f6',
                  gray: '#6b7280',
                  red: '#ef4444',
                  green: '#22c55e',
                  yellow: '#eab308',
                  purple: '#a855f7',
                  pink: '#ec4899',
                  brown: '#a3671e',
                  navy: '#1e3a8a',
                  beige: '#f5f5dc',
                };
                
                const color = colorMap[item.color.toLowerCase()] || '#6b7280';
                
                return (
                  <div
                    key={item.id}
                    className="w-6 h-6 rounded-full border-2 border-white"
                    style={{ backgroundColor: color }}
                    title={item.color}
                  />
                );
              })}
            </div>
            <span className="text-xs text-neutral-gray">
              {outfit.itemIds.length} item{outfit.itemIds.length !== 1 ? 's' : ''}
            </span>
          </div>
          
          <Button
            variant="ghost"
            size="sm"
            className="text-fashion-gold hover:text-fashion-gold/80 hover:bg-fashion-gold/10"
          >
            View Details
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
