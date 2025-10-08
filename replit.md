# Where's My Elf? - Educational Adventure Platform

## Overview
"Where's My Elf?" is an interactive, mobile-first educational web application designed for children. Its core purpose is to engage young users in learning geography and culture through a quest-based system where they "find" their personalized animated elf character around the world. The platform integrates COPPA-compliant authentication, character customization, an interactive 3D globe, and a virtual store, aiming to provide an entertaining and educational experience.

## Recent Changes
- 2025-10-08: **QUEST RACE CONDITION BUG FIXED** - Eliminated intermittent "No questions available" error:
  - **Root Cause**: Progress query loading state wasn't tracked, causing premature `currentQuestion` evaluation
  - **Fix Applied**: Added `progressLoading` tracking, wait for both questions AND progress queries before rendering
  - **Result**: Loading spinner displays correctly, only shows "No questions available" when legitimately empty
  - **Architect-Verified**: Production-ready, race condition completely eliminated
- 2025-10-08: **REDESIGNED CHARACTER CREATION - IMMERSIVE & INTERACTIVE** - Modern, engaging customization experience:
  - **Interactive Hover Previews**: Hover over skin tones and outfits to preview changes on elf before selecting
  - **Enhanced Visual Feedback**: Check marks, scaling animations, ring indicators, gradient backgrounds on active selections
  - **Larger Centered Preview**: 3D elf preview is now the focal point with animated glow effects and sparkle background
  - **Icon-Led Sections**: Each customization section has a gradient icon badge (Sparkles, User, Palette, Shirt)
  - **Detailed Option Cards**: Outfit selections show descriptions, all options have enhanced hover states and smooth transitions
  - **Animated Accessories**: Gender accessories now bounce, outfit colors pulse when selected
  - **Better Visual Hierarchy**: 3-column layout (controls → large preview → space for expansion)
  - **Enhanced CTA**: Create button has sparkle icons, loading spinner, scale animation on hover
  - **Ambient Animations**: Background sparkles, pulsing elements, smooth 500ms transitions throughout
- 2025-10-08: **AUTHENTICATION RESTORED** - Full Replit Auth login flow enabled:
  - **Backend**: Proper authentication with token refresh
  - **Frontend**: Login required, shows Welcome page when not authenticated
  - **Landing Page**: CTAs link to /api/login (Replit Auth)
  - **Onboarding Flow**: Login → Dashboard → COPPA consent → Character creation
  - **Multi-Provider**: Supports Google, Apple, Facebook, Email login via Replit Auth
- 2025-10-08: **LANDING PAGE ELF VISUAL ENHANCEMENT COMPLETE** - Professional static dimensional design:
  - **New Elf Asset**: Christmas elf holding Earth (user-provided image)
  - **Glassmorphism Container**: Semi-transparent white backdrop with soft blur, rounded corners (2.5rem), subtle shadow and border
  - **Static Depth Effects**: Three-layer background aurora (green/blue/yellow gradients with varying blur), ground shadow for anchoring, drop shadow on elf
  - **Decorative Accents**: Static sparkles (colored dots) positioned absolutely for visual interest
  - **Responsive Sizing**: Mobile-first with max-width constraints (320px→380px→420px), aspect-square for proportions
  - **No Animation**: Completely static per user requirement while maintaining visual polish and depth
  - **Mobile-Verified**: Tested across all breakpoints (375px→768px→1440px), no horizontal scroll, proper vertical stacking
  - **Architect-Verified**: Production-ready with polished, non-blocky appearance that flows with ocean gradient background
- 2025-10-08: **MOBILE RESPONSIVENESS & ACCESSIBILITY COMPLETE** - Comprehensive mobile optimization and WCAG compliance:
  - **Mobile-First Responsive Design**: All text scales (text-4xl→text-7xl), elf preview (w-48→w-80), feature grids (1→3 cols), proper breakpoints (sm/md/lg)
  - **Touch-Friendly Targets**: All interactive elements ≥48px min-height (iOS/Android standards), full-width mobile buttons, optimized padding
  - **Semantic HTML Fixes**: Removed all nested `<a><button>` patterns, converted to single interactive elements with proper styling
  - **Keyboard Accessibility**: Complete `focus-visible` outline system on all CTAs with 2px width, 2px offset, proper color contrast
  - **Comprehensive Coverage**: Welcome page (hero, features, CTAs) and Character Creation fully optimized for mobile devices
  - **Testing Verified**: Mobile viewport (375x667) tested successfully, all layouts work correctly, no horizontal scrolling
  - **Architect-Verified**: Production-ready with WCAG AA compliance for keyboard navigation and touch interaction
- 2025-10-08: **3D ELF ENHANCEMENTS COMPLETE** - Realistic depth effects and improved gender indicators:
  - **Landing Page Elf**: Multi-layered glow effects, shadow depth planes, drop-shadow filters, platform shadow, sparkle accents with pulse animation
  - **3D Visual Depth**: Transformed from boxy appearance to realistic floating 3D character with ambient lighting and perspective
  - **Character Creation Fix**: Removed all emojis, replaced with lucide-react User icons for gender (Boy/Girl/Neutral with color-coded backgrounds)
  - **Dynamic Gender Indicator**: Colored ring above elf changes based on selection (blue/pink/purple)
  - **Outfit Indicators**: Replaced emoji with colored dots (red/blue/purple) for visual clarity
  - **Enhanced Platform**: 3D gradient platform with shadow-inner and elevation effects
  - **Architect-Verified**: All changes tested and production-ready
- 2025-10-08: **LANDING PAGE REDESIGNED** - Professional, realistic welcome experience:
  - **Multi-Section Layout**: Hero, Features (6 cards), How It Works (4 steps), Educational Excellence, Safety & Trust, Final CTA
  - **Enhanced Hero**: Two-column layout with compelling copy, dual CTAs (Start Adventure + Learn More with smooth scroll), social proof ("1,000+ young explorers"), animated elf in 3D card
  - **Professional Content**: Realistic value propositions, specific educational outcomes, clear user journey, parent-focused safety messaging
  - **Visual Improvements**: Gradient backgrounds, 3D card system, lucide-react icons, responsive design, proper hierarchy
  - **Trust Signals**: COPPA compliance, ad-free messaging, age-appropriate content badges, "Free to start" messaging
  - **Architect-Verified**: Production-ready with no design violations
- 2025-10-08: **EDUCATIONAL API INTEGRATION COMPLETE** - Dynamic question generation from real-world data:
  - **8 Free Educational APIs**: REST Countries, NASA APOD, Today in History, Numbers API, Open Meteo Weather, ISS Location, Open Trivia DB
  - **5 Question Types**: Geography (capitals, flags, populations), Math (with number facts), History (events by date), Space (NASA images), Trivia (general knowledge)
  - **API Utilities** (server/api-utils.ts): Fetch functions for all educational APIs with timeout protection and TypeScript types
  - **Question Generator** (server/question-generator.ts): Dynamic generation with HTML entity decoding, fallback questions, server-safe implementation
  - **Backend Endpoints**: `/api/questions/generate/{random|geography|math|history}`, `/api/facts/{country|space|history}` - all authenticated
  - **Frontend Integration**: Quest completion page displays real-time API-generated country facts with "LIVE" badge alongside static facts
  - **Bug Fix**: Corrected HTML encoding consistency in trivia questions (architect-verified)
- 2025-10-08: **3D CARD-BASED DESIGN SYSTEM COMPLETE** - Transformed entire UI with playful, child-friendly 3D design:
  - **Gradient Backgrounds**: Ocean (#E0F4FF→#BFEBFF), Sky (#D4E8FF→#A8D5FF), Green (#D4F4DD→#A8E6BC) gradients for thematic visual hierarchy
  - **3D Card System**: Implemented card-3d class with shadow-ultra (20px depth), shadow-elevated, and shadow-subtle for layered UI
  - **Pill Button Redesign**: All buttons converted to rounded-full pill style with btn-pill-action (primary) and btn-pill-white (secondary)
  - **Typography Enhancement**: Upgraded to font-bold/extrabold weights with uppercase headings for improved child readability
  - **Comprehensive Coverage**: All 11 pages redesigned (Welcome, COPPA, Auth, Character Create, Dashboard, Globe, Quest, Quest Complete, Inventory, Store, Loading)
  - **Consistency**: Unified visual language across platform with proper spacing, shadows, and interactive states
  - **Mobile-First**: Optimized touch targets and responsive layouts for primary mobile audience

## User Preferences
I want iterative development. Ask before making major changes. I prefer detailed explanations. I want clear, concise communication. Do not make changes to the folder `Z`. Do not make changes to the file `Y`. I prefer simple language. I like functional programming.

## System Architecture

### UI/UX Decisions
The application features a mobile-first, 3D card-based UI with a playful and child-friendly aesthetic.
- **Typography**: Primary font is Fredoka (display/headers), body font is Inter, and character speech uses Comic Neue. Typography is enhanced with bold/extrabold weights and uppercase headings for readability.
- **Color Schemes**: Gradient backgrounds are used thematically: Ocean Gradient (#E0F4FF → #BFEBFF) for welcome, auth, globe, store, inventory; Sky Gradient (#D4E8FF → #A8D5FF) for dashboard and quest pages; Green Gradient (#D4F4DD → #A8E6BC) for character creation and quest completion.
- **3D Card System**: A `card-3d` class provides a white background, rounded-3xl corners, and varying shadow depths (`shadow-ultra`, `shadow-elevated`, `shadow-subtle`) to create a layered, 3D effect.
- **Buttons**: Pill-shaped buttons (`btn-pill-action` for primary, `btn-pill-white` for secondary) with hover/active states that maintain elevation.

### Technical Implementations
- **Frontend**: React 18 with TypeScript, Wouter for routing, Tailwind CSS and Shadcn UI for styling, TanStack Query for server state management, and React Hook Form with Zod for form validation.
- **Backend**: Express.js server, PostgreSQL (Neon) database, Drizzle ORM, Replit Auth for authentication, and Replit Object Storage for file storage. Express sessions with a PostgreSQL store manage user sessions.

### Feature Specifications
- **Authentication**: COPPA-compliant flow with parental consent, multi-provider support (Apple, Google, Facebook, Email), and privacy policy acceptance.
- **Character Creation**: Customizable elf gender (3 options), 5 skin tones, 3 starter outfits, and a live preview.
- **Dashboard**: Overview of progress, recent adventures, and quick navigation.
- **Interactive Globe**: Destination selection, language hints, locked/unlocked states, and quest initiation.
- **Quest System**: Step-by-step questions (up to 10 per destination) with multiple types (multiple choice, math, image ID), hint system, and progress tracking.
- **Quest Completion**: Celebration screen, outfit unlocking, fun facts, and navigation options.
- **Inventory Management**: Tabbed interface for outfits and accessories with visual grids, lock states, equip/unequip functionality, and source tracking.
- **Virtual Store**: Premium items, featured sections, purchase flow with coin pricing, and informational content.
- **Loading Screen**: Animated elf, rotating educational messages, and loading indicators.

### System Design Choices
- **Mobile-First**: All layouts are responsive and touch-friendly.
- **Child-Safe**: Age-appropriate visuals and design.
- **Educational Focus**: Clear learning objectives embedded in quests.
- **Accessibility**: WCAG AA compliance, proper ARIA labels, and screen reader support.
- **COPPA Compliance**: Clear separation of parent and child interfaces.
- **State Management**: TanStack Query for all server data, localStorage for temporary client state (to be replaced with backend storage), optimistic updates, and robust error handling.

## External Dependencies
- **Replit Auth**: For multi-provider authentication (Google, Apple, Facebook, Email/Password).
- **Replit Object Storage**: For storing application files and assets.
- **Neon (PostgreSQL)**: As the primary database.
- **REST Countries API**: For generating geography-related questions and facts.
- **Numbers API**: For generating math questions and number facts.
- **Today in History API**: For generating history-related questions and facts.
- **NASA APOD (Astronomy Picture of the Day)**: For space-related content.
- **Open Meteo Weather**: Potentially for weather-related questions (integration status not explicitly detailed but listed as an available API).
- **ISS Location**: Potentially for space-related questions (integration status not explicitly detailed but listed as an available API).
- **Open Trivia DB**: For general knowledge trivia questions.
- **Fun Translations**: Potentially for language-related features (integration status not explicitly detailed but listed as an available API).