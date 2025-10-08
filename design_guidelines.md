# Design Guidelines for Where's My Elf?

## Design Approach: Reference-Based (Children's EdTech)

**Primary References**: Duolingo (gamification & character design), Khan Academy Kids (educational content), Pokémon GO (location-based interaction)

**Core Principle**: Create a magical, adventure-filled learning experience that feels like a game children want to play, not a lesson they have to complete.

---

## Color Palette

### Primary Colors
- **Magical Purple**: 270 75% 60% - Main brand color for primary actions and elf character
- **Adventure Teal**: 180 65% 55% - Secondary color for interactive globe and discovery moments
- **Warm Canvas**: 35 25% 95% - Background for light mode
- **Deep Night**: 250 30% 12% - Background for dark mode

### Accent Colors
- **Success Green**: 145 70% 50% - Correct answers and achievements
- **Gentle Coral**: 15 85% 65% - Important CTAs and highlights
- **Sky Blue**: 200 80% 60% - Information and hints

### Educational Content
- **Question Cards**: White/Dark card backgrounds with soft shadows
- **Region-Specific Colors**: Dynamic colors based on destination (e.g., warm oranges for Africa, cool blues for Antarctica)

---

## Typography

**Font Families** (via Google Fonts):
- **Display/Headers**: 'Fredoka' - Friendly, rounded, child-appropriate
- **Body/UI**: 'Inter' - Clean, highly readable for educational content
- **Elf Character Speech**: 'Comic Neue' - Playful for character dialogue

**Hierarchy**:
- Hero/Page Titles: text-4xl to text-5xl, font-bold (Fredoka)
- Section Headers: text-2xl to text-3xl, font-semibold (Fredoka)
- Body Text: text-base to text-lg, font-normal (Inter)
- Button Text: text-sm to text-base, font-semibold (Inter)
- Character Speech: text-lg, font-medium (Comic Neue)

---

## Layout System

**Spacing Primitives**: Use Tailwind units of 2, 4, 6, 8, 12, 16 for consistency
- Component padding: p-4 (mobile), p-6 (tablet), p-8 (desktop)
- Section spacing: space-y-8 (mobile), space-y-12 (desktop)
- Card gaps: gap-4 (mobile), gap-6 (desktop)

**Container Strategy**:
- Full-bleed: Globe interface, character creation
- Constrained: max-w-6xl for educational content
- Mobile-first: All layouts stack to single column on mobile

---

## Core Components

### Authentication & Onboarding
- **COPPA Consent Screen**: Large, parent-friendly cards with clear legal language and child-safe iconography
- **Login Options**: Large, colorful branded buttons (Apple, Google, Facebook, Email) with icons - min-h-14
- **Character Creator**: Full-screen immersive experience with live preview, swipeable option carousels

### Interactive Globe
- **3D Globe View**: Full viewport height with floating UI controls, pin drops with animated bounce
- **Location Discovery**: Glowing pulse effects on current location, trail lines showing elf's journey
- **Progress Indicators**: Circular progress rings around the globe showing completion

### Educational Content Cards
- **Question Cards**: Elevated cards with rounded-3xl corners, generous padding (p-8), hero image at top
- **Answer Options**: Large touch targets (min-h-16), icon + text layout, hover/active states with scale transforms
- **Multimedia Display**: Full-width image/video containers with overlay controls, caption overlays

### Character & Profile
- **Elf Avatar Display**: Circular or rounded-square frames with decorative borders, size variants (small, medium, large)
- **Outfit Inventory**: Grid layout (grid-cols-2 md:grid-cols-3) with locked/unlocked states, purchase buttons
- **Progress Dashboard**: Stats cards with large numbers, colorful icon badges for achievements

### Virtual Store
- **Product Cards**: Image-first layout, spotlight effects on featured items, clear pricing and "unlock" CTAs
- **Purchase Flow**: Modal overlays with confirmation steps, parent verification gates

### Loading States
- **Animated Elf Loader**: Centered character animation with bouncing ball physics, rotating educational facts text beneath

---

## Visual Effects & Animation

**Sparingly Applied**:
- **Micro-interactions**: Scale on tap (scale-95 to scale-100), success confetti on correct answers
- **Page Transitions**: Slide and fade between screens (duration-300)
- **Globe Rotation**: Smooth CSS transforms when finding locations
- **Character Movements**: Subtle idle animations for elf (bobbing, blinking)

**Avoid**: Excessive decorative animations that distract from learning

---

## Images

### Hero/Featured Images
- **Globe Preview**: 3D rendered globe showing pins and elf character - use as app icon and splash screen background
- **Elf Character Showcase**: Hero image showing the customizable elf in different outfits for marketing/onboarding
- **Destination Imagery**: High-quality photos of landmarks, cultural scenes, and regional highlights for educational content

### Educational Content
- **Landmark Photos**: Famous buildings, natural wonders (provided by client)
- **Cultural Videos**: Traditional dances, celebrations (provided by client)
- **Regional Icons**: Emoji-style illustrations for math problems (camels, pandas, pyramids)

### Character Assets
- **Customization Preview**: Real-time rendered elf with selected skin tone, gender expression, and outfit
- **Inventory Items**: Clear product shots of unlockable outfits and accessories

---

## Mobile-First Considerations

- **Touch Targets**: Minimum 44x44px (h-11) for all interactive elements
- **Thumb-Friendly**: Primary actions within bottom third of screen
- **Swipe Gestures**: Implement for outfit selection, answer navigation
- **Haptic Feedback**: Vibration on correct answers, unlocks (native implementation)
- **Orientation**: Portrait-only for consistent educational experience

---

## Accessibility & Safety

- **COPPA Compliance**: Clear visual separation between parent and child interfaces
- **Color Contrast**: WCAG AA minimum (4.5:1 for text)
- **Font Sizing**: Scalable text, minimum 16px for body content
- **Screen Reader**: Proper ARIA labels for all interactive elements
- **Age-Appropriate**: No dark patterns, clear child-safe visual language