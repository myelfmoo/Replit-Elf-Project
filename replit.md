# Where's My Elf? - Educational Adventure Platform

## Project Overview
An interactive educational mobile-first web application where children find their animated elf character around the world by completing geography and culture-based learning challenges. The app features COPPA-compliant authentication, character customization, a 3D globe interface, quest-based learning, and a virtual store system.

## Architecture

### Frontend Stack
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight React router)
- **Styling**: Tailwind CSS + Shadcn UI components
- **State Management**: TanStack Query (React Query v5) for server state
- **Forms**: React Hook Form with Zod validation
- **Icons**: Lucide React + React Icons (for brand logos)

### Backend Stack
- **Server**: Express.js
- **Database**: PostgreSQL (Neon)
- **ORM**: Drizzle ORM
- **Authentication**: Replit Auth (supports Google, Apple, Facebook, Email/Password)
- **File Storage**: Replit Object Storage
- **Session Management**: Express sessions with PostgreSQL store

### Design System - 3D Card-Based UI
- **Primary Font**: Fredoka (display/headers) - Friendly, rounded, child-appropriate
- **Body Font**: Inter - Clean, highly readable  
- **Character Speech Font**: Comic Neue - Playful for elf dialogue
- **Typography Enhancement**: Bold/extrabold weights, uppercase headings for playful child-friendly readability

#### 3D Visual Language
- **Gradient Backgrounds**:
  - Ocean Gradient (#E0F4FF → #BFEBFF) - Welcome, COPPA, Auth, Globe, Store, Inventory
  - Sky Gradient (#D4E8FF → #A8D5FF) - Dashboard, Quest pages
  - Green Gradient (#D4F4DD → #A8E6BC) - Character Creation, Quest Completion celebrations
  
- **3D Card System**:
  - `card-3d` class: White background, rounded-3xl corners, shadow-ultra depth
  - `shadow-ultra`: 0 20px 50px rgba(0,0,0,0.3) - Maximum 3D depth
  - `shadow-elevated`: 0 10px 30px rgba(0,0,0,0.2) - Secondary elements
  - `shadow-subtle`: 0 4px 15px rgba(0,0,0,0.1) - Gentle depth

- **Button Styles**:
  - `btn-pill-action`: Primary CTA buttons (rounded-full, bold, uppercase)
  - `btn-pill-white`: Secondary white pill buttons
  - All buttons maintain hover/active states with proper elevation

## Key Features Implemented

### Phase 1: Schema & Frontend ✓

1. **Authentication Flow**
   - COPPA-compliant consent form with 2-step process
   - Parental email verification
   - Multi-provider auth UI (Apple, Google, Facebook, Email)
   - Privacy policy and terms acceptance

2. **Character Creation**
   - Customizable gender (3 options: Boy, Girl, Neutral)
   - 5 skin tone options with visual selection
   - 3 default starter outfits
   - Live preview of character

3. **Dashboard**
   - Progress overview (destinations, outfits, quests)
   - Recent adventures display
   - Quick navigation to Globe, Inventory, Store

4. **Interactive Globe**
   - Destination selection interface
   - Language hints for each location
   - Locked/unlocked destination states
   - Quest initiation

5. **Quest System**
   - Step-by-step question flow (up to 10 per destination)
   - Multiple question types: multiple choice, math, image ID
   - Hint system for each question
   - Progress tracking with visual progress bar
   - Conditional progression (correct = advance, incorrect = retry)

6. **Quest Completion**
   - Celebration screen with stats
   - Outfit unlocking mechanism
   - Fun facts display
   - Navigation to inventory or dashboard

7. **Inventory Management**
   - Tabbed interface (Outfits & Accessories)
   - Visual grid of items with lock states
   - Equip/unequip functionality
   - Source tracking (default, destination, purchase)

8. **Virtual Store**
   - Premium outfits and accessories
   - Featured items section
   - Purchase flow with coin pricing
   - Informational content about earning coins

9. **Loading Screen**
   - Animated elf with bouncing animation
   - Rotating educational messages
   - Loading indicators

## Database Schema

### Core Tables
- **users**: User accounts with COPPA compliance fields (parent email, consent date/IP)
- **characters**: Elf customization (name, gender, skin tone, current outfit)
- **destinations**: Locations around the world with coordinates, greetings, unlock rewards
- **questions**: Educational content with multiple types, options, correct answers, hints
- **userProgress**: Tracks completion status for each destination
- **inventory**: User's collected outfits and accessories
- **storeItems**: Available items for purchase

### Relations
- Users → Characters (one-to-one)
- Users → Progress (one-to-many)
- Users → Inventory (one-to-many)
- Destinations → Questions (one-to-many)
- Destinations → Progress (one-to-many)

## File Structure
```
client/
├── src/
│   ├── components/
│   │   └── ui/          # Shadcn UI components
│   ├── pages/           # All route pages
│   │   ├── Welcome.tsx
│   │   ├── CoppaConsent.tsx
│   │   ├── Auth.tsx
│   │   ├── CharacterCreate.tsx
│   │   ├── Dashboard.tsx
│   │   ├── Globe.tsx
│   │   ├── Quest.tsx
│   │   ├── QuestComplete.tsx
│   │   ├── Inventory.tsx
│   │   ├── Store.tsx
│   │   └── Loading.tsx
│   ├── lib/
│   │   └── queryClient.ts
│   ├── App.tsx
│   └── index.css
server/
├── db.ts               # Database connection
├── storage.ts          # Data access layer
├── routes.ts           # API endpoints
└── index.ts
shared/
└── schema.ts           # Drizzle schema + Zod types
```

## Routes

### Frontend Pages
- `/` - Welcome landing page
- `/coppa-consent` - COPPA compliance and parental consent
- `/auth` - Multi-provider authentication
- `/character-create` - Elf customization
- `/dashboard` - Main user dashboard
- `/globe` - Interactive globe for destination selection
- `/quest/:id` - Educational quest gameplay
- `/quest-complete/:id` - Quest completion celebration
- `/inventory` - Outfit and accessory management
- `/store` - Virtual store for purchases
- `/loading` - Loading screen with animations

### API Endpoints (To Be Implemented)
- `POST /api/auth/*` - Authentication endpoints (via Replit Auth)
- `POST /api/characters` - Create character
- `GET /api/characters/:userId` - Get character
- `PATCH /api/characters/:id` - Update character
- `GET /api/destinations` - List all destinations
- `GET /api/destinations/:id/questions` - Get quest questions
- `POST /api/progress` - Update quest progress
- `GET /api/progress/:userId` - Get user progress
- `GET /api/inventory/:userId` - Get user inventory
- `POST /api/inventory` - Add item to inventory
- `GET /api/store/items` - List store items
- `POST /api/store/purchase` - Process purchase

## Development Guidelines

### Design Principles
1. **Mobile-First**: All layouts responsive and touch-friendly (min 44px targets)
2. **Child-Safe**: Age-appropriate visuals, no dark patterns
3. **Educational Focus**: Clear learning objectives in every quest
4. **Accessibility**: WCAG AA compliance, proper ARIA labels, screen reader support
5. **COPPA Compliance**: Clear parent/child interface separation

### Component Patterns
- Use Shadcn UI components consistently
- Apply `hover-elevate` and `active-elevate-2` for interactions
- Use `data-testid` attributes on all interactive elements
- Follow font hierarchy (Fredoka for headers, Inter for body, Comic Neue for character speech)
- Implement beautiful loading and error states everywhere

### State Management
- TanStack Query for all server data
- localStorage for temporary client state (to be replaced with backend in integration)
- Optimistic updates for character changes
- Proper error handling and retry logic

## Completed Tasks

### Task 2: Backend Implementation ✓
- [x] Set up Replit Auth with multi-provider support (Google, GitHub, X, Apple, Email/Password)
- [x] Implemented all API endpoints with isAuthenticated middleware
- [x] Database schema with sessions table for auth persistence
- [x] COPPA compliance tracking (parent email, consent date, IP address)
- [x] Session management with PostgreSQL store
- [x] Database seeding with test destinations and questions
- [x] Business logic: Sequential quest progression, outfit unlocking on completion
- [x] Fixed session cookie for HTTP dev mode (secure only in production)
- [x] Fixed quest progression to enforce sequential answering

### Task 3: Integration & Testing ✓
- [x] Connected all frontend to backend APIs
- [x] Updated Welcome page to use Replit Auth login flow (/api/login)
- [x] Implemented useAuth hook throughout the app
- [x] Added unauthorized error handling (with auto-redirect to login)
- [x] Replaced mock data with real API calls (TanStack Query)
- [x] Added comprehensive error handling
- [x] Implemented loading states with TanStack Query
- [x] End-to-end testing of authentication & onboarding flow (PASSED)
- [x] Fixed critical routing issues:
  - COPPA and character creation routes now available to authenticated users
  - Dashboard properly handles 404 from /api/characters/me as "no character"
  - COPPA consent redirect properly gates character creation redirect
  - apiRequest calls fixed (method, url, data) signature
- [x] Verified complete user journey: login → COPPA → character creation → dashboard

## Running the Project
```bash
npm run dev  # Starts both frontend (Vite) and backend (Express) on same port
npm run db:push  # Sync database schema
```

## Environment Variables
- `DATABASE_URL` - PostgreSQL connection string
- `SESSION_SECRET` - Express session secret
- `DEFAULT_OBJECT_STORAGE_BUCKET_ID` - Replit object storage bucket
- `PUBLIC_OBJECT_SEARCH_PATHS` - Public asset paths
- `PRIVATE_OBJECT_DIR` - Private object directory

## Recent Changes
- 2025-10-08: **3D CARD-BASED DESIGN SYSTEM COMPLETE** - Transformed entire UI with playful, child-friendly 3D design:
  - **Gradient Backgrounds**: Ocean (#E0F4FF→#BFEBFF), Sky (#D4E8FF→#A8D5FF), Green (#D4F4DD→#A8E6BC) gradients for thematic visual hierarchy
  - **3D Card System**: Implemented card-3d class with shadow-ultra (20px depth), shadow-elevated, and shadow-subtle for layered UI
  - **Pill Button Redesign**: All buttons converted to rounded-full pill style with btn-pill-action (primary) and btn-pill-white (secondary)
  - **Typography Enhancement**: Upgraded to font-bold/extrabold weights with uppercase headings for improved child readability
  - **Pages Updated**: Welcome, COPPA Consent, Auth, Character Creation (green gradient), Dashboard (sky), Globe, Quest, QuestComplete (green celebration), Store (ocean), Inventory (ocean)
  - **Maintained Functionality**: All test IDs preserved, no breaking changes, full e2e test passed
  - **Design Documentation**: Updated design_guidelines.md with comprehensive 3D design specifications
- 2025-10-08: **COMPLETE MVP INTEGRATION** - All frontend pages now fully connected to backend APIs with real data. Tasks 4-8 complete:
  - **Globe Integration**: Fetches destinations and progress from backend, implements sequential unlocking
  - **Quest System**: Real question fetching, answer submission, sequential progression enforced by backend
  - **Quest Completion**: Displays completion stats, unlocked outfits, fun facts from destination data
  - **Inventory**: Full integration with equip functionality, proper locked states for all outfit types (default, destination, store)
  - **Store**: Purchase flow with proper inventory invalidation, ownership validation, error handling
  - **Critical Fixes**: 
    - Inventory locked state now correctly prevents equipping unpurchased store items (`locked: !inventoryItem`)
    - Store purchase bug fixed: `getStoreItemById` now searches by `itemId` field instead of numeric `id`
  - **Schema Enhancement**: Added `flag` (text) and `funFacts` (jsonb) to destinations table
  - **E2E Test PASSED**: Complete store→purchase→inventory→equip flow verified successfully
- 2025-10-08: Task 3 Complete - Full frontend-backend integration with TanStack Query. Fixed critical routing issues (COPPA/character creation flow, 404 handling, apiRequest signature). End-to-end test PASSED for complete authentication & onboarding journey.
- 2025-10-08: Task 2 Complete - Backend implementation with Replit Auth, all API endpoints, quest progression logic, and database seeding. Fixed critical issues: session cookie for HTTP dev mode and sequential quest progression enforcement.
- 2025-10-08: Task 1 Complete - All schemas and frontend components built with exceptional visual quality following design guidelines
