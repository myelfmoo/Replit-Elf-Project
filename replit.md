# Where's My Elf? - Educational Adventure Platform

## Overview
"Where's My Elf?" is an interactive, mobile-first educational web application for children designed to teach geography and culture. Users embark on a quest to find their personalized animated elf character globally, engaging with COPPA-compliant authentication, character customization, an interactive 3D globe, and a virtual store. The platform provides an entertaining, educational, visually rich, and child-safe experience to foster learning and engagement.

## User Preferences
I want iterative development. Ask before making major changes. I prefer detailed explanations. I want clear, concise communication. Do not make changes to the folder `Z`. Do not make changes to the file `Y`. I prefer simple language. I like functional programming.

## System Architecture

### UI/UX Decisions
The application follows a mobile-first design, matching the approved mobile app visual style with vibrant solid backgrounds, bold typography, and playful interactions. Key design elements include a specific color system for character and game screens, pill-shaped buttons, toggle systems with Lucide icons, grid layouts, and FACT badges. Typography uses Fredoka Bold 700+ for all UI text. Design principles emphasize large touch targets, high contrast text, Lucide React icons, smooth scale animations, and deep card shadows for elevation.

### Technical Implementations
The frontend uses React 18, TypeScript, Wouter for routing, Tailwind CSS, Shadcn UI, TanStack Query for state management, and React Hook Form with Zod for validation. The backend is built with Express.js, PostgreSQL (Neon), Drizzle ORM, and Replit Object Storage. It features anonymous session-based authentication and a centralized outfit system with a two-layer metadata architecture. Lottie animations are integrated for dynamic character rendering and customization.

### Feature Specifications
- **Authentication**: Anonymous session-based authentication with UUID-based guest accounts and 30-day session persistence, providing immediate access to all game features.
- **Character Creation**: Customizable elf gender (3 options), 5 skin tones, 5 age ranges, 3 starter outfits with dynamic image selection, and live Lottie animation preview.
- **Question Database**: Comprehensive educational question library with 1,500+ questions across Paris (France) and Abu Dhabi (UAE). Questions are categorized by age group (5-6, 7-8, 9-10, 11-12, 12-13), topic (culture/food/music, history, language, landmarks, science), and difficulty level (easy, medium, hard). Questions automatically deduplicated and mapped to the 10-question sequence system.
- **Interactive Globe**: Photorealistic 3D globe with dynamic day/night cycle based on real-time UTC positioning. Features include:
  - **Day/Night Textures**: Custom shader blending high-quality day (Earth Blue Marble) and night (city lights) textures with smooth transitions at the terminator line
  - **City Lights**: Glowing city lights visible on the night side of Earth (1.5x brightness)
  - **The Moon**: Realistic 3D moon with proper texture, positioned opposite the sun, complete with soft moonlight illumination
  - **Advanced Lighting**: Sun-positioned directional light, moonlight point light, hemisphere lighting for day/night transitions, and ambient lighting
  - **Atmospheric Effects**: Sky-blue atmospheric glow with proper altitude settings
  - **3D Details**: Topology bump mapping for realistic terrain relief, custom shader materials, shininess and specular highlights
  - **Animation**: Auto-rotation (0.1 speed) with smooth damping for natural movement
  - Allows destination selection, provides language hints, and manages locked/unlocked quest states.
- **Age-Based Quest System**: Delivers 10 age-appropriate questions per destination per age group (5-6, 7-8, 9-10, 11-12, 12-13 years), with a strictly enforced sequence:
  - **Q1**: Video intro with vague location hints
  - **Q2-Q8**: Educational questions with enforced question types per topic:
    - **Culture/Food/Music**: 100% word games (ages 7+) or simple multiple choice (ages 5-6)
    - **Toys**: 100% word games (ages 7+) or simple multiple choice (ages 5-6)
    - **Kids Hobbies**: 100% word games (ages 7+) or simple multiple choice (ages 5-6)
    - **Language**: Always match format with pronunciation practice (all ages)
    - **Science**: Always true/false questions with educational statements (all ages)
    - **Math**: Multiple choice with images (all ages)
    - **History**: Multiple choice with images (all ages)
  - **Q9**: Flag recognition using flagcdn.com
  - **Q10**: Video outro revealing destination with fun facts
- **Educational API Integration**: Dynamic question generation from 8 free educational APIs covering geography, math, history, space, and general trivia.
- **Interactive Word Games**: 5 game types (Word Search, Crossword Kids, Hangman, Boggle, Typing Adventure) used for Culture/Food/Music, Toys, and Kids Hobbies topics (ages 7+ only). **Word Game Variety System**: Ensures different game types across Q2-Q8 by tracking used types in a mutable array passed through the question generation chain. Each word game topic gets a unique game type with no duplicates within a single 10-question sequence. Age-appropriate vocabulary banks (50+ words across 9 categories) with deterministic validation. Mobile-first design with touch support, large buttons, and real-time feedback. Ages 5-6 restricted to sight words only (no cryptograms, rebus, word scrambles, anagrams, brain teasers, or logic puzzles).
- **Flag Recognition**: Uses actual flag images from flagcdn.com.
- **Inventory Management**: Tabbed interface for outfits and accessories with visual grids, lock states, and equip/unequip functionality.
- **Coin Economy System**: Users start with 1000 coins, earn through quests, and spend in a virtual store, with atomic transactions to prevent exploits.
- **Lottie Animation System**: Integrated 616 Lottie animation JSON files for dynamic, multi-layered elf character animations with customization based on skin tone, gender, outfit, and hair.

### System Design Choices
The system is mobile-first, child-safe, and WCAG AA compliant. It integrates learning objectives into quests, provides real-time API-generated facts, and uses anonymous sessions for frictionless access. TanStack Query manages server data with robust error handling and optimistic updates. All visual indicators use Lucide React SVG icons, with no emoji characters in the UI or data. Answer normalization for text-based questions ensures case-insensitive comparison.

## External Dependencies
- **Replit Object Storage**: File and asset storage.
- **Neon (PostgreSQL)**: Primary database.
- **REST Countries API**: Geography data for questions and facts.
- **Numbers API**: Math questions and number facts.
- **Today in History API**: Historical questions and facts.
- **NASA APOD**: Space-related content.
- **Open Trivia DB**: General knowledge trivia questions.