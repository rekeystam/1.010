# Fashion Wardrobe App

## Overview

This is a full-stack fashion wardrobe application built with React, Express, and PostgreSQL. The app allows users to upload clothing items, automatically detect and categorize them using Google Gemini AI, and generate smart outfit recommendations based on occasions, seasons, and color coordination.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

The application follows a monolithic full-stack architecture with clear separation between client and server code:

- **Frontend**: React with TypeScript, Vite build system
- **Backend**: Express.js REST API with TypeScript
- **Database**: PostgreSQL with Drizzle ORM
- **UI Framework**: Tailwind CSS with shadcn/ui components
- **AI Integration**: Google Gemini AI for clothing detection and classification

## Key Components

### Frontend Architecture
- **React SPA**: Single-page application using Wouter for routing
- **State Management**: TanStack Query for server state management
- **UI Components**: shadcn/ui component library with Radix UI primitives
- **Styling**: Tailwind CSS with custom CSS variables for theming
- **Build Tool**: Vite with hot module replacement and TypeScript support

### Backend Architecture
- **Express Server**: RESTful API with middleware for logging and error handling
- **File Upload**: Multer middleware for handling image uploads
- **AI Integration**: Google Gemini AI for automatic clothing detection with structured JSON output
- **Storage Layer**: Abstracted storage interface (currently in-memory, designed for easy database integration)

### Database Schema
The application uses Drizzle ORM with PostgreSQL and defines two main entities:

1. **Clothing Items**: Stores individual garments with metadata
   - Basic info: name, category, color, image URL
   - AI data: Gemini detection results, dominant colors
   - Contextual info: season, occasions

2. **Outfit Recommendations**: Generated outfit combinations
   - Metadata: title, description, occasion, season
   - Item references: array of clothing item IDs
   - User preferences: favorited status

### External Dependencies
- **Google Gemini AI**: Multimodal AI service for clothing item detection and classification
- **Neon Database**: Serverless PostgreSQL hosting (configured via DATABASE_URL)
- **File Storage**: Local file system (uploads/ directory) for image storage

## Data Flow

1. **Image Upload**: User uploads clothing images via drag-and-drop interface
2. **AI Processing**: Images are analyzed by Google Gemini AI for automatic detection and categorization with structured JSON output
3. **Data Storage**: Detected items are stored in PostgreSQL with metadata
4. **Outfit Generation**: Smart algorithms generate outfit recommendations based on:
   - Occasion requirements (casual, business, formal, etc.)
   - Season compatibility
   - Color coordination principles
   - Item category combinations
5. **User Interaction**: Users can view wardrobe items, browse outfit recommendations, and mark favorites

## External Dependencies

### Required Environment Variables
- `DATABASE_URL`: PostgreSQL connection string for Neon database
- `GEMINI_API_KEY`: API key for Google Gemini AI service

### Key Technical Dependencies
- **Database**: Neon serverless PostgreSQL
- **ORM**: Drizzle with automatic migrations
- **AI Service**: Google Gemini AI (@google/genai SDK)
- **UI Library**: Comprehensive shadcn/ui component set
- **State Management**: TanStack Query for API state
- **File Handling**: Multer for image upload processing

## Deployment Strategy

The application is configured for deployment on Replit with:

- **Development**: `npm run dev` - runs Express server with Vite middleware
- **Production Build**: `npm run build` - creates optimized client bundle and server bundle
- **Database Migrations**: `npm run db:push` - applies schema changes to PostgreSQL
- **Environment**: Supports both development and production environments with appropriate optimizations

The build process creates:
- Client bundle in `dist/public/` for static asset serving
- Server bundle in `dist/` for Node.js execution
- Database migrations in `migrations/` directory for schema versioning

The application uses a hybrid deployment approach where the Express server serves both the API endpoints and the React application, making it suitable for single-instance deployments while maintaining the flexibility to separate concerns in larger deployments.