import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { ClothingItem } from "@shared/schema";

interface WardrobeItemProps {
  item: ClothingItem;
}

export default function WardrobeItem({ item }: WardrobeItemProps) {
  const categoryColors: Record<string, string> = {
    tops: "bg-green-500",
    bottoms: "bg-orange-500",
    dresses: "bg-pink-500",
    outerwear: "bg-blue-500",
    shoes: "bg-purple-500",
    accessories: "bg-yellow-500",
  };

  return (
    <Card className="overflow-hidden hover:shadow-md transition-shadow cursor-pointer">
      <div className="aspect-square bg-gray-50 relative">
        <img 
          src={item.imageUrl}
          alt={item.name}
          className="w-full h-full object-cover"
          onError={(e) => {
            (e.target as HTMLImageElement).src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200"%3E%3Crect width="200" height="200" fill="%23f3f4f6"/%3E%3Ctext x="100" y="100" text-anchor="middle" fill="%236b7280" font-family="Arial" font-size="14"%3EClothing%3C/text%3E%3C/svg%3E';
          }}
        />
        <div className="absolute top-2 right-2">
          <Badge 
            className={`${categoryColors[item.category] || 'bg-gray-500'} text-white text-xs`}
          >
            {item.category.charAt(0).toUpperCase() + item.category.slice(1)}
          </Badge>
        </div>
      </div>
      
      <CardContent className="p-3">
        <p className="text-sm font-medium text-fashion-black truncate">{item.name}</p>
        <p className="text-xs text-neutral-gray capitalize">{item.color}</p>
      </CardContent>
    </Card>
  );
}
