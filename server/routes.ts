import type { Express, Request } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertClothingItemSchema, insertOutfitSchema } from "@shared/schema";
import multer from "multer";
import fs from "fs";
import path from "path";

// Extend Request interface to include file property
interface MulterRequest extends Request {
  file?: any;
}

// Configure multer for file uploads
const upload = multer({
  dest: 'uploads/',
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req: any, file: any, cb: any) => {
    // Accept any file format, but we'll validate it's an image in the route
    cb(null, true);
  }
});

// Roboflow API integration
async function detectClothingItems(imagePath: string) {
  const ROBOFLOW_API_KEY = process.env.ROBOFLOW_API_KEY || process.env.VITE_ROBOFLOW_API_KEY;
  
  if (!ROBOFLOW_API_KEY) {
    console.warn('Roboflow API key not found - skipping AI detection');
    return { predictions: [] };
  }

  try {
    // Check if file exists and is readable
    if (!fs.existsSync(imagePath)) {
      throw new Error('Image file not found');
    }

    const imageBuffer = fs.readFileSync(imagePath);
    const base64Image = imageBuffer.toString('base64');

    const response = await fetch(`https://detect.roboflow.com/clothing-items-detection/1?api_key=${ROBOFLOW_API_KEY}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: base64Image
    });

    if (!response.ok) {
      console.warn(`Roboflow API error: ${response.status} ${response.statusText} - proceeding without AI detection`);
      return { predictions: [] };
    }

    const detectionData = await response.json();
    return detectionData;
  } catch (error) {
    console.warn('Error detecting clothing items - proceeding without AI detection:', error);
    return { predictions: [] };
  }
}

// Helper function to extract dominant colors (simplified)
function extractDominantColors(detectionData: any): string[] {
  // In a real implementation, this would analyze the image
  // For now, return common fashion colors
  const commonColors = ['black', 'white', 'blue', 'gray', 'navy', 'beige'];
  return commonColors.slice(0, 3);
}

// Helper function to categorize clothing items
function categorizeClothingItem(className: string): string {
  const categoryMap: { [key: string]: string } = {
    'shirt': 'tops',
    'blouse': 'tops',
    'sweater': 'tops',
    't-shirt': 'tops',
    'tank-top': 'tops',
    'jeans': 'bottoms',
    'pants': 'bottoms',
    'trousers': 'bottoms',
    'skirt': 'bottoms',
    'dress': 'dresses',
    'jacket': 'outerwear',
    'coat': 'outerwear',
    'blazer': 'outerwear',
    'shoes': 'shoes',
    'sneakers': 'shoes',
    'heels': 'shoes',
    'boots': 'shoes',
    'bag': 'accessories',
    'scarf': 'accessories',
    'hat': 'accessories',
  };

  const normalized = className.toLowerCase();
  for (const [key, category] of Object.entries(categoryMap)) {
    if (normalized.includes(key)) {
      return category;
    }
  }
  return 'accessories'; // default
}

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Upload and process clothing photos
  app.post("/api/upload-clothing", upload.single('image'), async (req: MulterRequest, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No image file provided" });
      }

      // Basic validation to ensure it's likely an image file
      const allowedMimeTypes = [
        'image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp', 
        'image/bmp', 'image/tiff', 'image/svg+xml', 'image/avif', 'image/heic'
      ];
      
      if (req.file.mimetype && !allowedMimeTypes.includes(req.file.mimetype)) {
        // Clean up uploaded file
        fs.unlink(req.file.path, () => {});
        return res.status(400).json({ message: "Please upload a valid image file" });
      }

      const imagePath = req.file.path;
      
      // Detect clothing items using Roboflow
      const detectionData = await detectClothingItems(imagePath);
      
      const createdItems = [];
      
      // Process each detected item
      if (detectionData.predictions && detectionData.predictions.length > 0) {
        for (const prediction of detectionData.predictions) {
          const category = categorizeClothingItem(prediction.class);
          const dominantColors = extractDominantColors(prediction);
          
          // Create a clothing item for each detection
          const clothingItem = await storage.createClothingItem({
            name: prediction.class || 'Clothing Item',
            category,
            color: dominantColors[0] || 'unknown',
            imageUrl: `/uploads/${req.file.filename}`, // In production, use cloud storage
            roboflowData: prediction,
            dominantColors,
            season: 'all', // Default, could be improved with season detection
            occasions: ['casual'] // Default, could be improved with occasion detection
          });
          
          createdItems.push(clothingItem);
        }
      } else {
        // If no items detected, create a generic item
        const clothingItem = await storage.createClothingItem({
          name: 'Clothing Item',
          category: 'accessories',
          color: 'unknown',
          imageUrl: `/uploads/${req.file.filename}`,
          roboflowData: detectionData,
          dominantColors: ['unknown'],
          season: 'all',
          occasions: ['casual']
        });
        
        createdItems.push(clothingItem);
      }

      res.json({ 
        message: 'Items processed successfully', 
        items: createdItems,
        detectionData 
      });
      
    } catch (error) {
      console.error('Upload processing error:', error);
      res.status(500).json({ 
        message: 'Failed to process image', 
        error: error instanceof Error ? error.message : 'Unknown error' 
      });
    }
  });

  // Get all clothing items
  app.get("/api/clothing-items", async (req, res) => {
    try {
      const category = req.query.category as string;
      const items = category 
        ? await storage.getClothingItemsByCategory(category)
        : await storage.getClothingItems();
      res.json(items);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch clothing items" });
    }
  });

  // Get specific clothing item
  app.get("/api/clothing-items/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const item = await storage.getClothingItem(id);
      
      if (!item) {
        return res.status(404).json({ message: "Clothing item not found" });
      }
      
      res.json(item);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch clothing item" });
    }
  });

  // Update clothing item
  app.patch("/api/clothing-items/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const updateData = req.body;
      
      const item = await storage.updateClothingItem(id, updateData);
      
      if (!item) {
        return res.status(404).json({ message: "Clothing item not found" });
      }
      
      res.json(item);
    } catch (error) {
      res.status(500).json({ message: "Failed to update clothing item" });
    }
  });

  // Delete clothing item
  app.delete("/api/clothing-items/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const deleted = await storage.deleteClothingItem(id);
      
      if (!deleted) {
        return res.status(404).json({ message: "Clothing item not found" });
      }
      
      res.json({ message: "Clothing item deleted successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete clothing item" });
    }
  });

  // Generate outfit recommendations
  app.post("/api/generate-outfits", async (req, res) => {
    try {
      const { occasion = 'casual', season = 'all' } = req.body;
      
      const allItems = await storage.getClothingItems();
      
      if (allItems.length < 2) {
        return res.json([]);
      }

      // Simple outfit generation algorithm
      const outfits = [];
      const tops = allItems.filter(item => item.category === 'tops');
      const bottoms = allItems.filter(item => item.category === 'bottoms');
      const shoes = allItems.filter(item => item.category === 'shoes');
      const outerwear = allItems.filter(item => item.category === 'outerwear');
      const accessories = allItems.filter(item => item.category === 'accessories');

      // Generate combinations
      for (let i = 0; i < Math.min(3, tops.length); i++) {
        for (let j = 0; j < Math.min(2, bottoms.length); j++) {
          const itemIds = [tops[i].id, bottoms[j].id];
          
          // Add shoes if available
          if (shoes.length > 0) {
            itemIds.push(shoes[0].id);
          }
          
          // Sometimes add outerwear or accessories
          if (outerwear.length > 0 && Math.random() > 0.5) {
            itemIds.push(outerwear[0].id);
          }
          
          if (accessories.length > 0 && Math.random() > 0.7) {
            itemIds.push(accessories[0].id);
          }

          const outfit = await storage.createOutfit({
            title: `${occasion.charAt(0).toUpperCase() + occasion.slice(1)} Look ${outfits.length + 1}`,
            description: `Perfect ${occasion} outfit combining ${tops[i].name} with ${bottoms[j].name}`,
            occasion,
            season,
            itemIds,
            favorited: false
          });
          
          outfits.push(outfit);
          
          if (outfits.length >= 6) break;
        }
        if (outfits.length >= 6) break;
      }

      res.json(outfits);
      
    } catch (error) {
      console.error('Outfit generation error:', error);
      res.status(500).json({ message: "Failed to generate outfits" });
    }
  });

  // Get outfit recommendations
  app.get("/api/outfits", async (req, res) => {
    try {
      const occasion = req.query.occasion as string;
      const outfits = await storage.getOutfitRecommendations(occasion);
      res.json(outfits);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch outfits" });
    }
  });

  // Toggle outfit favorite
  app.patch("/api/outfits/:id/favorite", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const outfit = await storage.getOutfit(id);
      
      if (!outfit) {
        return res.status(404).json({ message: "Outfit not found" });
      }
      
      const updated = await storage.updateOutfit(id, {
        favorited: !outfit.favorited
      });
      
      res.json(updated);
    } catch (error) {
      res.status(500).json({ message: "Failed to update outfit" });
    }
  });

  // Serve uploaded files
  app.use('/uploads', (req, res, next) => {
    const filePath = path.join(process.cwd(), 'uploads', req.path);
    if (fs.existsSync(filePath)) {
      res.sendFile(filePath);
    } else {
      res.status(404).json({ message: 'File not found' });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
