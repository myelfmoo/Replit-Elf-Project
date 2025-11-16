# Where's My Elf? 🌍✨

An interactive, mobile-first educational web application for children that teaches geography and culture through a global quest to find their personalized animated elf character.

## Overview

"Where's My Elf?" is a child-safe, WCAG AA compliant educational platform that combines entertainment with learning. Users embark on adventures across the globe, engaging with customizable characters, an interactive 3D globe with realistic day/night cycles, and age-appropriate educational quests.

## Key Features

### 🎨 Character Customization
- **3 gender options** with customizable appearance
- **5 skin tones** and **5 age ranges**
- **3 starter outfits** with dynamic selection
- **Live Lottie animation preview** with 616+ animation files
- Multi-layered character rendering system

### 🌍 Interactive 3D Globe
- **Photorealistic globe** with day/night cycle based on real-time UTC
- **Custom shader blending** for Earth Blue Marble and city lights textures
- **3D Moon** with proper positioning and moonlight illumination
- **Advanced lighting system**: directional sun, moonlight, hemisphere lighting
- **Atmospheric effects** with sky-blue glow
- **Topology bump mapping** for realistic terrain
- Auto-rotation with smooth damping

### 📚 Age-Based Quest System
Educational quests with **10 strictly sequenced questions** per destination:

1. **Q1**: Video intro with location hints
2. **Q2-Q8**: Educational questions by topic:
   - Culture/Food/Music: Word games (ages 7+) or multiple choice (ages 5-6)
   - Toys & Kids Hobbies: Word games (ages 7+) or multiple choice (ages 5-6)
   - Language: Match format with pronunciation practice
   - Science: True/false with educational statements
   - Math: Multiple choice with images
   - History: Multiple choice with images
3. **Q9**: Flag recognition using flagcdn.com
4. **Q10**: Video outro with fun facts

### 🎮 Interactive Word Games
- **5 game types**: Word Search, Crossword Kids, Hangman, Boggle, Typing Adventure
- **Word Game Variety System**: Ensures different game types across Q2-Q8 with no duplicates
- **Age-appropriate vocabulary**: 50+ words across 9 categories
- Mobile-first design with touch support and large buttons
- Real-time feedback and validation

### 🪙 Coin Economy & Store
- Start with **1000 coins**
- Earn coins through quest completion
- Virtual store with outfits and accessories
- Atomic transactions to prevent exploits
- Tabbed inventory interface with lock states

### 🔐 Authentication
- **Anonymous session-based** authentication
- UUID-based guest accounts
- 30-day session persistence
- Immediate access to all game features
- COPPA-compliant for child safety

## Technology Stack

### Frontend
- **React 18** with TypeScript
- **Wouter** for routing
- **Tailwind CSS** + **Shadcn UI** for styling
- **TanStack Query** for state management
- **React Hook Form** + **Zod** for validation
- **Lottie React** for animations
- **React Globe GL** for 3D globe

### Backend
- **Express.js** server
- **PostgreSQL (Neon)** database
- **Drizzle ORM** for database operations
- **Replit Object Storage** for assets
- Session management with **express-session**

### External APIs
- REST Countries API (geography data)
- Numbers API (math questions)
- Today in History API (historical facts)
- NASA APOD (space content)
- Open Trivia DB (general knowledge)
- flagcdn.com (flag images)

## Educational Coverage

### Question Database
- **1,500+ questions** across destinations
- **Paris (France)** and **Abu Dhabi (UAE)** currently available
- Questions categorized by:
  - **Age groups**: 5-6, 7-8, 9-10, 11-12, 12-13 years
  - **Topics**: Culture, History, Language, Landmarks, Science, Math, Toys, Kids Hobbies
  - **Difficulty levels**: Easy, Medium, Hard
- Automatic deduplication and sequence mapping

## Design System

### Visual Style
- **Mobile-first** responsive design
- **Vibrant solid backgrounds**: Forest Green→Lime for character screens, Ocean Blue for quest screens
- **Double-gradient buttons**: Gold-orange outer (#FFBB50→#C76542), white inner (#FFFFFF→#F5F5F5)
- **Typography**: Nunito font (weight 800) in bold uppercase
- **Icons**: Lucide React SVG icons (no emoji)
- **Large touch targets** optimized for children
- **High contrast** text and smooth scale animations
- **Deep card shadows** for elevation

## Development

### Prerequisites
- Node.js 18+
- PostgreSQL database
- Replit Object Storage (or S3-compatible storage)

### Getting Started

```bash
# Install dependencies
npm install

# Set up environment variables
# DATABASE_URL, SESSION_SECRET, OBJECT_STORAGE credentials

# Run database migrations
npm run db:push

# Start development server
npm run dev
```

The application will be available at `http://localhost:5000`

### Project Structure
- `/client` - React frontend application
- `/server` - Express backend API
- `/shared` - Shared TypeScript types and schemas
- `/db` - Database schema and migrations
- `/attached_assets` - Lottie animations and static assets

## System Design

### Architecture Highlights
- **Anonymous sessions** for frictionless access
- **Centralized outfit system** with two-layer metadata
- **TanStack Query** for robust server state management
- **Optimistic updates** for responsive UI
- **Answer normalization** for case-insensitive comparison
- **Word game variety tracking** to prevent repetitive gameplay

## Contributing

This is an educational project designed to make learning geography and culture fun for children aged 5-13. Contributions that enhance educational value, accessibility, or user experience are welcome.

## License

© 2024 Where's My Elf. All rights reserved.

---

**Built with ❤️ for young learners around the world**
