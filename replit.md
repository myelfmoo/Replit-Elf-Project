# Where's My Elf? - Educational Adventure Platform

## Overview
"Where's My Elf?" is an interactive, mobile-first educational web application designed for children. Its core purpose is to engage young users in learning geography and culture through a quest-based system where they "find" their personalized animated elf character around the world. The platform integrates COPPA-compliant authentication, character customization, an interactive 3D globe, and a virtual store, aiming to provide an entertaining and educational experience.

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