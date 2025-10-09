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
- **Character Creation**: Customizable elf gender (3 options), 5 skin tones, 3 starter outfits with dynamic image selection, and live preview.
- **Interactive Globe**: Allows destination selection, provides language hints, and manages locked/unlocked states for quests.
- **Quest System**: Delivers step-by-step questions (up to 10 per destination) of various types (multiple choice, math, image ID), includes a hint system, and tracks progress.
- **Educational API Integration**: Dynamic question generation from 8 free educational APIs covering geography, math, history, space, and general trivia.
- **Inventory Management**: Tabbed interface for outfits and accessories with visual grids, lock states, and equip/unequip functionality.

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

## External Dependencies
- **Replit Auth**: For multi-provider authentication.
- **Replit Object Storage**: For storing application files and assets.
- **Neon (PostgreSQL)**: Primary database.
- **REST Countries API**: For geography questions and facts.
- **Numbers API**: For math questions and number facts.
- **Today in History API**: For history questions and facts.
- **NASA APOD**: For space-related content.
- **Open Trivia DB**: For general knowledge trivia questions.