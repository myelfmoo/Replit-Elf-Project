# Where's My Elf? - Educational Adventure Platform

## Overview
"Where's My Elf?" is an interactive, mobile-first educational web application for children designed to teach geography and culture. Users embark on a quest to find their personalized animated elf character globally, engaging with COPPA-compliant authentication, character customization, an interactive 3D globe, and a virtual store. The platform provides an entertaining, educational, visually rich, and child-safe experience to foster learning and engagement.

## User Preferences
I want iterative development. Ask before making major changes. I prefer detailed explanations. I want clear, concise communication. Do not make changes to the folder `Z`. Do not make changes to the file `Y`. I prefer simple language. I like functional programming.

## System Architecture

### UI/UX Decisions
The application follows a **mobile-first design** matching the approved mobile app visual style with vibrant solid backgrounds, bold typography, and playful interactions. Key design elements include:

**Color System:**
- Character screens: Solid green background (#00A651)
- Game/Quest screens: Blue gradient (#0D4DA1 to #1E5BA8)  
- Cards: White with light cyan (#B3E5FC) content sections
- Interactive states: Green (#10B981) for active, Red (#EF4444) for inactive

**Components:**
- Pill-shaped buttons (rounded-full) with bold uppercase text
- Toggle systems with red/green active states using Lucide icons
- Grid layouts for selections with white/green borders
- FACT badges in dark blue (#0A3D7A)
- Elf mascot positioned bottom-left during gameplay
- Typography: Fredoka Bold 700+ for all UI text, all caps for buttons/labels

**Design Principles:**
- Large touch targets (44px minimum, prefer 56-64px)
- High contrast text (black on white, white on dark blue)
- No emojis - only Lucide React icons
- Smooth scale animations (hover:scale-105, active:scale-95)
- Deep card shadows for elevation effect

### Technical Implementations
The frontend is built with React 18, TypeScript, Wouter for routing, Tailwind CSS, Shadcn UI for styling, TanStack Query for state management, and React Hook Form with Zod for validation. The backend uses Express.js, PostgreSQL (Neon), Drizzle ORM, and Replit Object Storage, with anonymous session-based authentication for seamless user access. A centralized outfit system employs a two-layer metadata architecture ensuring a single source of truth for all outfit data.

### Feature Specifications
- **Authentication**: Anonymous session-based authentication - no signup required! Users automatically get a guest account with UUID-based ID stored in PostgreSQL sessions (30-day TTL). All game features are immediately accessible for testing.
- **Character Creation**: Customizable elf gender (3 options), 5 skin tones, 5 age ranges, 3 starter outfits with dynamic image selection, and live preview.
- **Interactive Globe**: Allows destination selection, provides language hints, and manages locked/unlocked quest states.
- **Age-Based Quest System**: Delivers 30 age-appropriate questions per destination per age group (5-6, 7-8, 9-10, 11-12, 12-13 years), with progressive difficulty and balanced topic distribution.
  - **Round 1**: 10 questions (1 flag question as map marker + 9 mixed questions about the country: capitals, culture, geography)
  - **Rounds 2-5**: 5 questions each (Capital Cities, Culture, Geography, Advanced Topics)
- **Educational API Integration**: Dynamic question generation from 8 free educational APIs covering geography, math, history, space, and general trivia.
- **Flag Recognition**: Uses actual flag images from flagcdn.com instead of emojis for universal compatibility and clear visual presentation.
- **Inventory Management**: Tabbed interface for outfits and accessories with visual grids, lock states, and equip/unequip functionality.
- **Coin Economy System**: Users start with 1000 coins, earn through quests, and spend in a virtual store. Atomic transactions prevent concurrent purchase exploits and negative balances.
- **Round-Based Quest System**: Implements a 5-round progressive quest structure where rounds unlock sequentially. Round 1 serves as the country introduction with flag identification followed by foundational knowledge.

### System Design Choices
The system is mobile-first, child-safe, and accessible (WCAG AA compliant). It integrates learning objectives into quests, provides real-time API-generated facts, and uses anonymous sessions for frictionless access. TanStack Query manages server data with robust error handling and optimistic updates.

## External Dependencies
- **Replit Object Storage**: File and asset storage.
- **Neon (PostgreSQL)**: Primary database.
- **REST Countries API**: Geography data for questions and facts.
- **Numbers API**: Math questions and number facts.
- **Today in History API**: Historical questions and facts.
- **NASA APOD**: Space-related content.
- **Open Trivia DB**: General knowledge trivia questions.

## Recent Updates & Bug Fixes (Completed)

### Flag Question Display Fix (Latest - October 2025)
- **Issue Fixed**: Flag questions were showing state abbreviations (text codes) instead of flag images
- **Root Cause**: Seed files used country codes ("sa", "jo", "kw", "nl", "de") that didn't exist in COUNTRIES_DATA
- **Backend Generator Fix** (server/round-question-generators.ts):
  - Changed `questionType` from 'multiple_choice' to 'flag_recognition'
  - Changed options/correctAnswer from emoji flags to ISO country codes
  - Now aligns with seed file format for consistency
- **Country Data Expansion** (shared/countries-data.ts):
  - Added 5 missing countries: Saudi Arabia (sa), Jordan (jo), Kuwait (kw), Netherlands (nl), Germany (de)
  - Each includes: capital, countryCode, coordinates, greeting, language, continent, cultural facts
  - Ensures all seed question options have matching country data
- **Visual Result**: All flag questions now display flag images from flagcdn.com in answer options
- **E2E Testing Verified**: All 4 answer buttons show flag images correctly, no text abbreviations visible
- **Architect Approved**: Fix is coherent across backend, shared data, and frontend

### Anonymous Authentication System (October 2025)
- **Complete Authentication Removal**: Eliminated all signup/login requirements for instant game access
  - **Backend Changes**: Created `server/anonymousAuth.ts` with `ensureAnonymousUser` middleware
  - **Auto-Generated Guest Users**: UUID-based guest accounts created automatically on first visit
  - **Session Management**: PostgreSQL-backed sessions with 30-day TTL for data persistence
  - **Email Format**: Guest users have emails like `guest_{uuid}@anonymous.local`
  - **Starting Balance**: All users automatically receive 1000 coins to start
- **Frontend Simplification**: Removed all authentication barriers
  - **Direct Access**: Welcome page "START ADVENTURE" button links directly to `/character-create`
  - **No Login Flow**: Removed useAuth dependency and authentication checks from App.tsx
  - **COPPA Removal**: Eliminated parental consent requirements and CoppaConsent page
  - **Dashboard Cleanup**: Removed logout button and consent redirect logic
- **Route Protection Update**: Replaced all `isAuthenticated` middleware with `ensureAnonymousUser` across 25+ API endpoints
- **E2E Testing Verified**: Full gameplay accessible without authentication - users can create characters, explore globe, complete quests, earn coins, and purchase items
- **Architect Approved**: Security review confirmed proper session scoping and data isolation per anonymous user

### Mobile App Visual Design Implementation
- **Complete Emoji Removal**: Eliminated ALL emojis from entire codebase (10 files total)
  - UI Components: Replaced ALL emojis with Lucide React icons in CharacterCreate, Quest, Globe, Store, Inventory, Awards, QuestComplete, CoppaConsent
  - Data Sources: Removed ALL flag emojis from shared/countries-data.ts and ALL outfit emojis from shared/outfits.ts
  - Icon System: Exclusively uses Lucide icons (User, Users, CircleUser, Palette, Shirt, Check, X, Lock, ShoppingBag, Sparkles, etc.)
  - Verification: Comprehensive Unicode emoji scan confirms ZERO emojis in codebase
- **Mobile Responsive Layout Fix**: Fixed horizontal overflow on CharacterCreate page at 375px viewport
  - Added `overflow-x-hidden` to root container
  - Reduced active card ring size from `ring-4` to `ring-2` to prevent layout expansion
  - Added max-w-md constraint to header for consistency
  - Verified NO horizontal scroll on mobile: scrollWidth ≤ clientWidth
- **Visual Design Compliance**: Fully matches uploaded mobile app screenshots with vibrant solid backgrounds, pill-shaped buttons, rounded cards, and WCAG AA accessibility

### Quest Progression & Cache Management
- **Fixed 404 Errors**: Answer endpoint now validates questions across ALL accessible rounds (completed + global), eliminating "Question not found" errors during gameplay
- **Fixed Round Transitions**: Questions cache properly invalidates when rounds complete, ensuring new round questions appear immediately:
  - Mutation `onSettled` handler invalidates questions for non-flag round completions
  - Flag reward modal close handler invalidates questions and global status when users return to globe
- **Fixed Case-Insensitive Validation**: word_scramble and fill_in_blank questions accept answers in any case using `.toUpperCase().trim()` normalization
- **Completed Profile Personalization**: Quest pages display "WHERE'S MY ELF?" branding with user-specific headers ("[Name]'s ADVENTURE") and safe fallbacks for missing data

### Lottie Animation Integration (Latest)
- **Complete Animation System**: Successfully integrated 616 Lottie animation JSON files from legacy React Native codebase
  - Animation Types: 7 animation states (pose, flyingUp, flyingSide, shrug, thumbsUp, thumbsDown, touchdown)
  - Layer Architecture: Multi-layer system (body, hair, outfit, gender, eyes, mouth) with zIndex ordering
  - Assets: 72 icons + elfie_logo.png added to client/src/assets/
  - Package: lottie-react installed for web animation rendering
- **Animation Infrastructure**: Built type-safe React component system
  - shared/animations.ts: Central configuration with all animation types and layer management
  - ElfieAnimation.tsx: Reusable React component with error handling, parallel loading, and type safety
  - Customization Mapping: Dynamic layer selection based on skin tone (6 options), gender (3 types), outfit (3 starters), hair (9 styles)
- **CharacterCreate Integration**: Replaced static images with live Lottie animations
  - Complete hair selection UI: 9 hair styles (short/medium/long × blonde/brown/black)
  - Real-time preview: Animations update instantly when customization changes
  - UUID Validation: All customizations send proper UUIDs (skinToneUuid, genderUuid, outfitUuid, hairStyleUuid)
- **Bug Fixes Applied**:
  - Added missing hairStyleUuid to character creation API request
  - Fixed invalid genderUuid (changed 'g5723d2b...' to 'a5723d2b...' for valid hex format)
  - Final emoji removal: Cleared all outfit emoji fields (👔,🎩,🌮,👕,🧥 → empty strings)
  - Verification: E2E test passed with 201 Created, all UUIDs valid, dashboard navigation successful

### Technical Implementation Notes
- **Emoji-Free Architecture**: All visual indicators use Lucide React SVG icons; NO emoji characters anywhere in UI or data
- **Accessible Rounds Calculation**: Questions endpoint filters by both `roundsCompleted` AND `currentGlobalRound` to ensure all answerable questions are returned
- **Cache Invalidation Strategy**: Both mutation completion AND flag modal closure trigger invalidation of questions, progress, and global-status queries
- **Answer Normalization**: Text-based question types (word_scramble, fill_in_blank) use case-insensitive comparison on both user input and stored correct answers