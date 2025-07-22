export interface RoboflowDetection {
  class: string;
  confidence: number;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface RoboflowResponse {
  predictions: RoboflowDetection[];
  image: {
    width: number;
    height: number;
  };
}

export async function detectClothingItems(imageFile: File): Promise<RoboflowResponse> {
  const API_KEY = import.meta.env.VITE_ROBOFLOW_API_KEY;
  
  if (!API_KEY) {
    throw new Error('Roboflow API key not configured');
  }

  try {
    // Convert image to base64
    const base64Image = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        const base64 = result.split(',')[1]; // Remove data:image/jpeg;base64, prefix
        resolve(base64);
      };
      reader.onerror = reject;
      reader.readAsDataURL(imageFile);
    });

    const response = await fetch(`https://detect.roboflow.com/clothing-items-detection/1?api_key=${API_KEY}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: base64Image
    });

    if (!response.ok) {
      throw new Error(`Roboflow API error: ${response.statusText}`);
    }

    const data: RoboflowResponse = await response.json();
    return data;
  } catch (error) {
    console.error('Error detecting clothing items:', error);
    throw error;
  }
}

export function categorizeClothingItem(className: string): string {
  const categoryMap: { [key: string]: string } = {
    'shirt': 'tops',
    'blouse': 'tops',
    'sweater': 'tops',
    't-shirt': 'tops',
    'tank-top': 'tops',
    'top': 'tops',
    'jeans': 'bottoms',
    'pants': 'bottoms',
    'trousers': 'bottoms',
    'skirt': 'bottoms',
    'shorts': 'bottoms',
    'dress': 'dresses',
    'jacket': 'outerwear',
    'coat': 'outerwear',
    'blazer': 'outerwear',
    'cardigan': 'outerwear',
    'shoes': 'shoes',
    'sneakers': 'shoes',
    'heels': 'shoes',
    'boots': 'shoes',
    'sandals': 'shoes',
    'bag': 'accessories',
    'purse': 'accessories',
    'handbag': 'accessories',
    'scarf': 'accessories',
    'hat': 'accessories',
    'belt': 'accessories',
    'jewelry': 'accessories',
  };

  const normalized = className.toLowerCase();
  for (const [key, category] of Object.entries(categoryMap)) {
    if (normalized.includes(key)) {
      return category;
    }
  }
  return 'accessories'; // default fallback
}

export function extractDominantColors(detection: RoboflowDetection): string[] {
  // In a real implementation, this would analyze the actual image region
  // For now, we'll provide common fashion colors based on typical items
  const commonColorsByCategory: { [key: string]: string[] } = {
    shirt: ['white', 'blue', 'black', 'gray'],
    blouse: ['white', 'pink', 'blue', 'black'],
    sweater: ['gray', 'navy', 'black', 'beige'],
    jeans: ['blue', 'black', 'gray'],
    dress: ['black', 'navy', 'red', 'blue'],
    jacket: ['black', 'navy', 'brown', 'gray'],
    shoes: ['black', 'brown', 'white', 'gray'],
  };

  const className = detection.class.toLowerCase();
  const colors = commonColorsByCategory[className] || ['black', 'gray', 'navy'];
  
  return colors.slice(0, 3);
}
