import type { ClothingItem, Outfit } from "@shared/schema";

export interface OutfitGenerationOptions {
  occasion: string;
  season?: string;
  colorPreference?: string[];
  maxItems?: number;
}

export function generateOutfitRecommendations(
  clothingItems: ClothingItem[],
  options: OutfitGenerationOptions
): Partial<Outfit>[] {
  if (clothingItems.length < 2) {
    return [];
  }

  const { occasion, season = 'all', maxItems = 5 } = options;
  
  // Group items by category
  const itemsByCategory = clothingItems.reduce((acc, item) => {
    if (!acc[item.category]) {
      acc[item.category] = [];
    }
    acc[item.category].push(item);
    return acc;
  }, {} as Record<string, ClothingItem[]>);

  const outfits: Partial<Outfit>[] = [];
  
  // Generate outfit combinations
  const tops = itemsByCategory.tops || [];
  const bottoms = itemsByCategory.bottoms || [];
  const dresses = itemsByCategory.dresses || [];
  const shoes = itemsByCategory.shoes || [];
  const outerwear = itemsByCategory.outerwear || [];
  const accessories = itemsByCategory.accessories || [];

  // Strategy 1: Top + Bottom combinations
  for (const top of tops) {
    for (const bottom of bottoms) {
      if (outfits.length >= maxItems) break;
      
      const itemIds = [top.id, bottom.id];
      
      // Add compatible shoes
      const compatibleShoes = findCompatibleShoes(shoes, { top, bottom }, occasion);
      if (compatibleShoes) {
        itemIds.push(compatibleShoes.id);
      }
      
      // Add outerwear for certain occasions
      if ((occasion === 'business' || occasion === 'formal') && outerwear.length > 0) {
        const suitableOuterwear = outerwear.find(item => 
          item.occasions?.includes(occasion) || 
          ['blazer', 'jacket', 'coat'].some(type => item.name.toLowerCase().includes(type))
        );
        if (suitableOuterwear) {
          itemIds.push(suitableOuterwear.id);
        }
      }
      
      // Add accessories occasionally
      if (accessories.length > 0 && Math.random() > 0.6) {
        const accessory = accessories[Math.floor(Math.random() * accessories.length)];
        itemIds.push(accessory.id);
      }

      outfits.push({
        title: generateOutfitTitle(occasion, top, bottom),
        description: generateOutfitDescription(occasion, [top, bottom]),
        occasion,
        season,
        itemIds,
        favorited: false,
      });
    }
  }

  // Strategy 2: Dress-based outfits
  for (const dress of dresses) {
    if (outfits.length >= maxItems) break;
    
    const itemIds = [dress.id];
    
    // Add shoes
    const compatibleShoes = findCompatibleShoes(shoes, { dress }, occasion);
    if (compatibleShoes) {
      itemIds.push(compatibleShoes.id);
    }
    
    // Add accessories
    if (accessories.length > 0) {
      const accessory = accessories[Math.floor(Math.random() * accessories.length)];
      itemIds.push(accessory.id);
    }

    outfits.push({
      title: `${occasion.charAt(0).toUpperCase() + occasion.slice(1)} Dress Look`,
      description: `Elegant ${dress.name} perfect for ${occasion} occasions`,
      occasion,
      season,
      itemIds,
      favorited: false,
    });
  }

  return outfits.slice(0, maxItems);
}

function findCompatibleShoes(
  shoes: ClothingItem[], 
  outfit: { top?: ClothingItem; bottom?: ClothingItem; dress?: ClothingItem }, 
  occasion: string
): ClothingItem | null {
  if (shoes.length === 0) return null;

  // Occasion-based shoe preferences
  const occasionShoePrefs: Record<string, string[]> = {
    formal: ['heels', 'dress shoes', 'oxford'],
    business: ['heels', 'loafers', 'dress shoes'],
    casual: ['sneakers', 'flats', 'boots'],
    travel: ['sneakers', 'comfortable', 'walking'],
    weekend: ['sneakers', 'boots', 'sandals'],
  };

  const preferredTypes = occasionShoePrefs[occasion] || ['shoes'];
  
  // Try to find shoes matching occasion preference
  for (const prefType of preferredTypes) {
    const matchingShoe = shoes.find(shoe => 
      shoe.name.toLowerCase().includes(prefType) ||
      shoe.occasions?.includes(occasion)
    );
    if (matchingShoe) return matchingShoe;
  }

  // Fallback to any available shoe
  return shoes[0];
}

function generateOutfitTitle(occasion: string, top: ClothingItem, bottom: ClothingItem): string {
  const titles: Record<string, string[]> = {
    casual: [
      `Relaxed ${top.color} & ${bottom.color}`,
      `Casual Comfort Look`,
      `Weekend Vibes`,
      `Effortless Style`,
    ],
    business: [
      `Professional Edge`,
      `Business Confident`,
      `Office Ready`,
      `Executive Style`,
    ],
    formal: [
      `Evening Elegance`,
      `Formal Sophistication`,
      `Refined Look`,
      `Classic Formal`,
    ],
    travel: [
      `Travel Comfort`,
      `Journey Ready`,
      `Wanderlust Style`,
      `Adventure Look`,
    ],
    weekend: [
      `Weekend Explorer`,
      `Saturday Vibes`,
      `Leisure Style`,
      `Relaxed Weekend`,
    ],
  };

  const occasionTitles = titles[occasion] || ['Stylish Look'];
  return occasionTitles[Math.floor(Math.random() * occasionTitles.length)];
}

function generateOutfitDescription(occasion: string, items: ClothingItem[]): string {
  const descriptions: Record<string, string[]> = {
    casual: [
      `Perfect for relaxed days and casual meetups`,
      `Comfortable yet stylish for everyday wear`,
      `Effortless style for your casual occasions`,
    ],
    business: [
      `Professional and confident for work environments`,
      `Sophisticated business attire for important meetings`,
      `Executive style that commands respect`,
    ],
    formal: [
      `Elegant and refined for special occasions`,
      `Sophisticated formal wear for important events`,
      `Classic formal style with modern touches`,
    ],
    travel: [
      `Comfortable and practical for your journeys`,
      `Travel-friendly outfit that looks great anywhere`,
      `Adventure-ready style without compromising comfort`,
    ],
    weekend: [
      `Perfect for weekend adventures and leisure time`,
      `Relaxed style for your days off`,
      `Weekend-ready comfort with a touch of style`,
    ],
  };

  const occasionDescs = descriptions[occasion] || ['Stylish combination for any occasion'];
  return occasionDescs[Math.floor(Math.random() * occasionDescs.length)];
}

export function analyzeColorCoordination(items: ClothingItem[]): {
  isCoordinated: boolean;
  score: number;
  suggestions: string[];
} {
  // Simple color coordination analysis
  const colors = items.map(item => item.color.toLowerCase());
  const uniqueColors = Array.from(new Set(colors));
  
  // Predefined color harmony rules
  const harmonies: Record<string, string[]> = {
    neutrals: ['black', 'white', 'gray', 'beige', 'navy'],
    earth: ['brown', 'tan', 'beige', 'olive', 'rust'],
    cool: ['blue', 'navy', 'teal', 'purple', 'gray'],
    warm: ['red', 'orange', 'yellow', 'pink', 'coral'],
  };

  let coordinationScore = 0;
  const suggestions: string[] = [];

  // Check if colors belong to the same harmony group
  for (const [harmonyName, harmonyColors] of Object.entries(harmonies)) {
    const matchingColors = uniqueColors.filter(color => 
      harmonyColors.some(hColor => color.includes(hColor) || hColor.includes(color))
    );
    
    if (matchingColors.length >= uniqueColors.length * 0.7) {
      coordinationScore += 30;
    }
  }

  // Bonus for neutral base
  if (colors.some(color => ['black', 'white', 'gray', 'navy'].includes(color))) {
    coordinationScore += 20;
  }

  // Penalty for too many colors
  if (uniqueColors.length > 3) {
    coordinationScore -= 15;
    suggestions.push('Consider limiting to 3 main colors for better coordination');
  }

  // Coordination level
  const isCoordinated = coordinationScore >= 40;
  
  if (!isCoordinated) {
    suggestions.push('Try adding neutral pieces to balance the color palette');
    suggestions.push('Consider monochromatic or analogous color schemes');
  }

  return {
    isCoordinated,
    score: Math.max(0, Math.min(100, coordinationScore)),
    suggestions,
  };
}
