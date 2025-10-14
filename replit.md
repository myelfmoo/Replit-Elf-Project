# Where's My Elf? - Educational Adventure Platform

## Overview
"Where's My Elf?" is an interactive, mobile-first educational web application for children designed to teach geography and culture. Users embark on a quest to find their personalized animated elf character globally, engaging with COPPA-compliant authentication, character customization, an interactive 3D globe, and a virtual store. The platform provides an entertaining, educational, visually rich, and child-safe experience to foster learning and engagement.

## User Preferences
I want iterative development. Ask before making major changes. I prefer detailed explanations. I want clear, concise communication. Do not make changes to the folder `Z`. Do not make changes to the file `Y`. I prefer simple language. I like functional programming.

## System Architecture

### UI/UX Decisions
The application utilizes a mobile-first, 3D card-based UI with a playful, child-friendly aesthetic. Key design elements include specific typography (Fredoka, Inter, Comic Neue), thematic gradient backgrounds (Ocean, Sky, Green), a `card-3d` system for visual depth, and pill-shaped buttons with interactive states. Character customization features interactive hover previews, enhanced visual feedback, and multi-layered glow effects for elf visuals.

### Technical Implementations
The frontend is built with React 18, TypeScript, Wouter for routing, Tailwind CSS, Shadcn UI for styling, TanStack Query for state management, and React Hook Form with Zod for validation. The backend uses Express.js, PostgreSQL (Neon), Drizzle ORM, Replit Auth, and Replit Object Storage, with Express sessions for user management. A centralized outfit system employs a two-layer metadata architecture ensuring a single source of truth for all outfit data.

### Feature Specifications
- **Authentication**: COPPA-compliant with multi-provider support (Apple, Google, Facebook, Email) and parental consent.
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
The system is mobile-first, child-safe, and accessible (WCAG AA compliant). It integrates learning objectives into quests, provides real-time API-generated facts, and ensures COPPA compliance with distinct parent/child interfaces. TanStack Query manages server data with robust error handling and optimistic updates.

## External Dependencies
- **Replit Auth**: Authentication services.
- **Replit Object Storage**: File and asset storage.
- **Neon (PostgreSQL)**: Primary database.
- **REST Countries API**: Geography data for questions and facts.
- **Numbers API**: Math questions and number facts.
- **Today in History API**: Historical questions and facts.
- **NASA APOD**: Space-related content.
- **Open Trivia DB**: General knowledge trivia questions.

## Recent Bug Fixes (Completed)
### Quest Progression & Cache Management
- **Fixed 404 Errors**: Answer endpoint now validates questions across ALL accessible rounds (completed + global), eliminating "Question not found" errors during gameplay
- **Fixed Round Transitions**: Questions cache properly invalidates when rounds complete, ensuring new round questions appear immediately:
  - Mutation `onSettled` handler invalidates questions for non-flag round completions
  - Flag reward modal close handler invalidates questions and global status when users return to globe
- **Fixed Case-Insensitive Validation**: word_scramble and fill_in_blank questions accept answers in any case using `.toUpperCase().trim()` normalization
- **Completed Profile Personalization**: Quest pages display "WHERE'S MY ELF?" branding with user-specific headers ("[Name]'s ADVENTURE") and safe fallbacks for missing data

### Technical Implementation Notes
- **Accessible Rounds Calculation**: Questions endpoint filters by both `roundsCompleted` AND `currentGlobalRound` to ensure all answerable questions are returned
- **Cache Invalidation Strategy**: Both mutation completion AND flag modal closure trigger invalidation of questions, progress, and global-status queries
- **Answer Normalization**: Text-based question types (word_scramble, fill_in_blank) use case-insensitive comparison on both user input and stored correct answers