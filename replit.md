# Where's My Elf? - Educational Adventure Platform

## Overview
"Where's My Elf?" is an interactive, mobile-first educational web application for children. It aims to teach geography and culture through a quest-based system where users find their personalized animated elf character globally. The platform includes COPPA-compliant authentication, character customization, an interactive 3D globe, and a virtual store, providing an entertaining and educational experience. The project emphasizes a professional, visually rich, and child-safe environment to foster learning and engagement.

## User Preferences
I want iterative development. Ask before making major changes. I prefer detailed explanations. I want clear, concise communication. Do not make changes to the folder `Z`. Do not make changes to the file `Y`. I prefer simple language. I like functional programming.

## System Architecture

### UI/UX Decisions
The application features a mobile-first, 3D card-based UI with a playful and child-friendly aesthetic. Key elements include:
- **Typography**: Fredoka for display/headers, Inter for body, and Comic Neue for character speech, with bold/extrabold weights and uppercase headings for readability.
- **Color Schemes**: Thematic gradient backgrounds (Ocean, Sky, Green) are used across different sections of the application for visual hierarchy.
- **3D Card System**: A `card-3d` class with varying shadow depths (`shadow-ultra`, `shadow-elevated`, `shadow-subtle`) creates a layered, three-dimensional effect across the UI.
- **Buttons**: Pill-shaped buttons (`btn-pill-action` for primary, `btn-pill-white` for secondary) with interactive hover/active states.
- **Character Customization Visuals**: Interactive hover previews, enhanced visual feedback (check marks, animations), larger centered elf preview with glow effects, and icon-led sections for an immersive customization experience.
- **Elf Visuals**: Multi-layered glow effects, shadow depth, and sparkle accents for a realistic 3D appearance. Gender indicators are icon-based with color-coded rings.

### Technical Implementations
- **Frontend**: React 18 with TypeScript, Wouter for routing, Tailwind CSS and Shadcn UI for styling, TanStack Query for server state management, and React Hook Form with Zod for form validation.
- **Backend**: Express.js server, PostgreSQL (Neon) database, Drizzle ORM, Replit Auth for authentication, and Replit Object Storage for file storage. Express sessions manage user sessions.
- **Centralized Outfit System**: Two-layer metadata architecture with `shared/outfits.ts` (server-safe base metadata) and `client/src/lib/outfits.ts` (client-side with image imports). Single source of truth for all outfit data across components.

### Feature Specifications
- **Authentication**: COPPA-compliant flow, multi-provider support (Apple, Google, Facebook, Email), and parental consent.
- **Character Creation**: Customizable elf gender (3 options), 5 skin tones, age group selection (5 age ranges), 3 starter outfits with dynamic image selection, and live preview.
- **Interactive Globe**: Allows destination selection, provides language hints, and manages locked/unlocked states for quests.
- **Age-Based Quest System**: Delivers age-appropriate questions tailored to user's age group (5-6, 7-8, 9-10, 11-12, 12-13 years). Each destination has 10 questions per age group with progressive difficulty and balanced topic distribution.
- **Educational API Integration**: Dynamic question generation from 8 free educational APIs covering geography, math, history, space, and general trivia with age-appropriate complexity.
- **Inventory Management**: Tabbed interface for outfits and accessories with visual grids, lock states, and equip/unequip functionality.
- **Coin Economy System**: Users start with 1000 coins, earn coins through quests, spend coins in the virtual store. Atomic transaction protection prevents concurrent purchase exploits and negative balances.

### System Design Choices
- **Mobile-First**: Ensures all layouts are responsive and touch-friendly.
- **Child-Safe & Accessible**: Age-appropriate design, WCAG AA compliance, proper ARIA labels, and screen reader support.
- **Educational Focus**: Learning objectives are integrated into quests, complemented by real-time API-generated facts.
- **COPPA Compliance**: Clear separation of parent and child interfaces.
- **State Management**: TanStack Query is used for server data, with robust error handling and optimistic updates.

## Development Workflows

### Adding a New Outfit
To add a new outfit to the application:

1. **Update Shared Metadata** (`shared/outfits.ts`):
   - Add new entry to `OUTFIT_CATALOG` with unique ID, name, description, emoji, color, and gradient
   - Example: `'new_outfit': { id: 'new_outfit', name: 'New Outfit', description: '...', emoji: '🎨', color: 'bg-purple-500', gradient: '...' }`

2. **Add Client Image** (optional, `client/src/lib/outfits.ts`):
   - Import the outfit PNG image
   - Add to `OUTFIT_CATALOG` extension with `image` property
   - Images should be ~300KB or less for optimal performance

3. **Fallback Handling**:
   - Outfits without images will display emoji as fallback
   - Locked outfits show emoji with lock icon

4. **Bundle Monitoring**:
   - Current baseline: ~900KB for 3 starter outfits (280-320KB each)
   - Monitor total image payload; consider lazy loading or CDN at 2-3MB threshold

### Coin Economy System
The coin economy system uses atomic database transactions to prevent race conditions and ensure data integrity:

**Database Schema** (`shared/schema.ts`):
- `coins: integer().notNull().default(1000)` - Users start with 1000 coins

**Atomic Coin Operations** (`server/storage.ts`):
- `getUserCoins(userId)` - Retrieves current coin balance
- `deductUserCoins(userId, amount)` - **Atomic deduction** with concurrency protection
  - Uses conditional UPDATE: `WHERE coins >= amount`
  - Prevents race conditions by validating and deducting in single query
  - Throws error if insufficient funds (handles concurrent purchases)
- `addUserCoins(userId, amount)` - Adds coins (quest rewards)

**Purchase Flow** (`server/routes.ts` - `/api/store/purchase`):
1. Validate user doesn't already own item
2. Check item exists in store
3. **First validation**: Quick UX check for sufficient funds
4. **Atomic deduction**: Database-level protection against concurrent purchases
5. Add item to inventory on success
6. Return new balance and success message

**Concurrency Protection**:
- Two-layer validation prevents double-spending
- Database WHERE clause ensures atomic check-and-deduct
- No possibility of negative balances
- Graceful error handling for race conditions

### Age-Based Question System
The platform delivers age-appropriate educational content through a comprehensive question generation and filtering system:

**Age Groups** (5 ranges):
- 5-6 years: Simple concepts, basic math, visual recognition
- 7-8 years: Elementary knowledge, addition/subtraction, geography basics
- 9-10 years: Intermediate topics, multiplication/division, cultural awareness
- 11-12 years: Advanced concepts, fractions/decimals, historical context
- 12-13 years: Complex reasoning, algebraic thinking, scientific principles

**Question Topics** (8 categories):
- Math: Age-appropriate arithmetic, word problems, number facts
- English: Vocabulary, grammar, language patterns
- Geography: Countries, capitals, regions, landmarks
- City Info: Destination-specific facts, population, features
- Country Info: Cultural details, languages, currencies
- Culture: Traditions, customs, historical significance
- Science: Natural phenomena, space facts, general science
- History: Historical events, dates, notable figures

**Question Distribution** (per destination per age group):
- 10 questions total with balanced topic mix:
  - 2 math questions
  - 1 english question
  - 2 geography questions
  - 2 city/country info questions
  - 1 culture question
  - 1 science question
  - 1 history question

**Implementation Architecture** (`server/age-question-generators.ts`):
- 40 generator functions (8 topics × 5 age groups)
- Progressive difficulty scaling with age
- API integration with REST Countries, Numbers API, Today in History, NASA APOD
- Fallback questions for API failures
- Type-safe with Zod validation

**Seeding System** (`server/seed-questions.ts`):
- Atomic transaction-based question generation
- Generates 50 questions per destination (10 per age group)
- Gap-free stepOrder validation (1-10)
- Force reseed capability with rollback protection
- Admin endpoint: POST `/api/admin/seed-questions`

**Quest API Filtering** (`server/routes.ts`):
- GET `/api/destinations/:id/questions` - Returns questions filtered by user's age group
- POST `/api/progress/answer` - Validates answers against age-filtered question set
- Backward compatible: Users without age group see all questions
- Type-safe storage layer with `ageGroup?: AgeGroup` parameter

**Character Creation Integration** (`client/src/pages/CharacterCreate.tsx`):
- Age group selection UI with 5 options (Baby, Brush, Book, GraduationCap, Star icons)
- Selection updates `users.ageGroup` field (not character table)
- Enables immediate age-filtered quest experience
- Visual feedback with RadioGroup and check marks

**Data Flow**:
1. User selects age group during character creation
2. `users.ageGroup` field updated in database
3. Quest API queries user's age group
4. Questions filtered by matching `questions.ageGroup`
5. User sees only age-appropriate content

### Data Seeding System
The platform uses automated seeding scripts to populate destinations and questions for development and testing:

**Seeding Endpoints** (Admin Only):
- `POST /api/admin/seed-destinations` - Seeds 15 destinations from countries-data.ts
- `POST /api/admin/seed-questions` - Generates round-based questions for all destinations
  - Payload: `{ forceReseed?: boolean }` - Optional flag to regenerate existing questions

**Destination Seeding** (`server/seed-destinations.ts`):
- Creates 15 destinations from `shared/countries-data.ts`
- Populates all fields: name, country, flag, coordinates, greeting, cultural facts
- Maps city names to country data via slug inference

**Question Seeding** (`server/seed-questions.ts`):
- Generates 750 questions total (15 destinations × 5 age groups × 10 questions)
- Deterministic distribution per age group per destination:
  - Q1: Flag recognition (round='flag')
  - Q2: Capital identification (round='capital')
  - Q3-4: Culture questions (round='culture')
  - Q5-6: Geography questions (round='geography')
  - Q7: Math (round='advanced', topic='math')
  - Q8: English (round='advanced', topic='english')
  - Q9: Science (round='advanced', topic='science')
  - Q10: History (round='advanced', topic='history')
- Transaction-safe with rollback on failures
- Validates sequential stepOrder (1-10) per age group
- Forces reseed option to regenerate existing questions

**Seeding Order**:
1. Run destinations seeding first: `POST /api/admin/seed-destinations`
2. Then run questions seeding: `POST /api/admin/seed-questions`
3. Verify in database: 15 destinations, 750 questions with proper round/topic distribution

## External Dependencies
- **Replit Auth**: For multi-provider authentication.
- **Replit Object Storage**: For storing application files and assets.
- **Neon (PostgreSQL)**: Primary database.
- **REST Countries API**: For geography questions and facts.
- **Numbers API**: For math questions and number facts.
- **Today in History API**: For history questions and facts.
- **NASA APOD**: For space-related content.
- **Open Trivia DB**: For general knowledge trivia questions.