import { pgTable, text, serial, integer, boolean, json } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const clothingItems = pgTable("clothing_items", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  category: text("category").notNull(), // tops, bottoms, dresses, outerwear, shoes, accessories
  color: text("color").notNull(),
  imageUrl: text("image_url").notNull(),
  roboflowData: json("roboflow_data"), // Store detection metadata
  dominantColors: json("dominant_colors").$type<string[]>(), // For color coordination
  season: text("season"), // spring, summer, fall, winter, all
  occasions: json("occasions").$type<string[]>(), // casual, business, formal, travel, weekend
});

export const outfitRecommendations = pgTable("outfit_recommendations", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  occasion: text("occasion").notNull(),
  season: text("season"),
  itemIds: json("item_ids").$type<number[]>().notNull(),
  favorited: boolean("favorited").default(false),
});

export const insertClothingItemSchema = createInsertSchema(clothingItems).omit({
  id: true,
});

export const insertOutfitSchema = createInsertSchema(outfitRecommendations).omit({
  id: true,
});

export type InsertClothingItem = z.infer<typeof insertClothingItemSchema>;
export type ClothingItem = typeof clothingItems.$inferSelect;
export type InsertOutfit = z.infer<typeof insertOutfitSchema>;
export type Outfit = typeof outfitRecommendations.$inferSelect;
