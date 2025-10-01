import { clothingItems, outfitRecommendations, type ClothingItem, type InsertClothingItem, type Outfit, type InsertOutfit } from "@shared/schema";

export interface IStorage {
  // Clothing items
  getClothingItems(): Promise<ClothingItem[]>;
  getClothingItemsByCategory(category: string): Promise<ClothingItem[]>;
  getClothingItem(id: number): Promise<ClothingItem | undefined>;
  createClothingItem(item: InsertClothingItem): Promise<ClothingItem>;
  updateClothingItem(id: number, item: Partial<ClothingItem>): Promise<ClothingItem | undefined>;
  deleteClothingItem(id: number): Promise<boolean>;
  
  // Outfit recommendations
  getOutfitRecommendations(occasion?: string): Promise<Outfit[]>;
  getOutfit(id: number): Promise<Outfit | undefined>;
  createOutfit(outfit: InsertOutfit): Promise<Outfit>;
  updateOutfit(id: number, outfit: Partial<Outfit>): Promise<Outfit | undefined>;
  deleteOutfit(id: number): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private clothingItems: Map<number, ClothingItem>;
  private outfits: Map<number, Outfit>;
  private currentClothingId: number;
  private currentOutfitId: number;

  constructor() {
    this.clothingItems = new Map();
    this.outfits = new Map();
    this.currentClothingId = 1;
    this.currentOutfitId = 1;
  }

  async getClothingItems(): Promise<ClothingItem[]> {
    return Array.from(this.clothingItems.values());
  }

  async getClothingItemsByCategory(category: string): Promise<ClothingItem[]> {
    return Array.from(this.clothingItems.values()).filter(
      (item) => category === "all" || item.category === category
    );
  }

  async getClothingItem(id: number): Promise<ClothingItem | undefined> {
    return this.clothingItems.get(id);
  }

  async createClothingItem(insertItem: InsertClothingItem): Promise<ClothingItem> {
    const id = this.currentClothingId++;
    const item: ClothingItem = { 
      ...insertItem, 
      id,
      geminiData: insertItem.geminiData || null,
      dominantColors: Array.isArray(insertItem.dominantColors) ? (insertItem.dominantColors as string[]) : null,
      season: insertItem.season || null,
      occasions: Array.isArray(insertItem.occasions) ? (insertItem.occasions as string[]) : null
    };
    this.clothingItems.set(id, item);
    return item;
  }

  async updateClothingItem(id: number, updateData: Partial<ClothingItem>): Promise<ClothingItem | undefined> {
    const existing = this.clothingItems.get(id);
    if (!existing) return undefined;
    
    const updated = { ...existing, ...updateData };
    this.clothingItems.set(id, updated);
    return updated;
  }

  async deleteClothingItem(id: number): Promise<boolean> {
    return this.clothingItems.delete(id);
  }

  async getOutfitRecommendations(occasion?: string): Promise<Outfit[]> {
    const outfits = Array.from(this.outfits.values());
    if (occasion && occasion !== "all") {
      return outfits.filter(outfit => outfit.occasion === occasion);
    }
    return outfits;
  }

  async getOutfit(id: number): Promise<Outfit | undefined> {
    return this.outfits.get(id);
  }

  async createOutfit(insertOutfit: InsertOutfit): Promise<Outfit> {
    const id = this.currentOutfitId++;
    const outfit: Outfit = { 
      ...insertOutfit, 
      id,
      season: insertOutfit.season || null,
      favorited: insertOutfit.favorited ?? false,
      itemIds: Array.isArray(insertOutfit.itemIds) ? (insertOutfit.itemIds as number[]) : []
    };
    this.outfits.set(id, outfit);
    return outfit;
  }

  async updateOutfit(id: number, updateData: Partial<Outfit>): Promise<Outfit | undefined> {
    const existing = this.outfits.get(id);
    if (!existing) return undefined;
    
    const updated = { ...existing, ...updateData };
    this.outfits.set(id, updated);
    return updated;
  }

  async deleteOutfit(id: number): Promise<boolean> {
    return this.outfits.delete(id);
  }
}

export const storage = new MemStorage();
