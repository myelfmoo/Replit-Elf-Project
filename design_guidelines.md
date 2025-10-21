# Where's My Elf - Educational Adventure Design System

## Design Philosophy
A vibrant, mobile-app-inspired educational platform with bold double-gradient buttons, solid gradient backgrounds, and playful child-friendly interactions. Features the exact game aesthetic: Fredoka bold typography (weight 700), gold-orange gradient buttons with white inner glow, forest-to-lime character screens, and ocean blue quest backgrounds.

## Color Palette

### Character & Customization Screens
- **Background Gradient**: Forest Green `#103C00` → Lime `#27E32F` (vertical gradient, top to bottom)
- **Accent Lime**: `#76FF03` - Inactive toggle states, highlights, selection indicators
- **Active Red**: `#FA0017` - Active toggle states, selected options
- **Pure White**: `#FFFFFF` - Cards, buttons inner gradient, text overlays

### Quest & Game Screens
- **Background Gradient**: Ocean Blue `#0D4DA1` → `#1E5BA8` (vertical gradient, top to bottom)
- **Sky Cyan**: `#B3E5FC` - Card content sections, light backgrounds
- **Badge Blue**: `#0A3D7A` - Fact badges, labels, dark accents

### Button Double-Gradient System
- **Outer Gradient**: Gold `#FFBB50` → Orange `#C76542` (creates warm border effect)
- **Inner Gradient**: White `#FFFFFF` → Light Gray `#F5F5F5` (subtle depth)
- **Border**: Dark Orange `#A54F31` - 3-4px solid border between gradients
- **Text**: Black `#000000` - Bold, uppercase, high contrast

### Interactive States
- **Correct Answer**: Warm Orange `#C76542` background, white checkmark
- **Incorrect Answer**: Red `#FA0017` background, white X mark
- **Selection Ring**: Bright Lime `#76FF03` with 30% opacity outer glow
- **Border Highlight**: White `rgba(255, 255, 255, 0.9)` for emphasis

## Typography

### Font Family
**Fredoka** (weight 700 - bold) for ALL text - headers, buttons, body, labels, inputs. No secondary fonts.

### Text Styling Rules
1. **ALL CAPS** for every UI element - buttons, labels, headings, toggles, badges, input placeholders
2. **Bold weight (700)** - Fredoka at weight 700 for consistent, readable typography
3. **Black text on white/light** - `#000000` for maximum contrast
4. **White text on dark/gradients** - `#FFFFFF` for backgrounds and colored buttons

### Size Scale
- **Hero Title**: 48-56px - "WHERE'S YOUR ELF HIDING?"
- **Page Headers**: 32-36px - "WELCOME!", "CUSTOMIZE YOUR ELF"
- **Button Text**: 18-24px - All pill buttons, large touch targets
- **Body/Questions**: 16-20px - Question text, descriptions
- **Badges/Labels**: 14-16px - Fact badges, small indicators

## Button System

### Primary Double-Gradient Pill Button
Structure (outer to inner):
1. **Outermost layer**: Gold-to-orange gradient background `#FFBB50` → `#C76542`
2. **Border layer**: 3-4px solid dark orange `#A54F31` border
3. **Inner layer**: White-to-light-gray gradient `#FFFFFF` → `#F5F5F5`
4. **Content**: Black bold uppercase text, centered

Visual specs:
- Fully rounded (`border-radius: 9999px`)
- Large padding: 48-56px horizontal, 20-24px vertical
- Deep shadow: `0 8px 24px rgba(0, 0, 0, 0.2)`
- Scale on hover: 105%
- Scale on press: 95%
- Inner white area should be 85-90% of total button size

### Toggle Button System
Three-state toggles for Hair/Gender/Outfit customization:

**Active State** (Red):
- Background: `#FA0017` solid
- Text: White, bold, uppercase
- Icon + label combined
- No border or gradient

**Inactive State** (Lime):
- Background: `#76FF03` solid
- Text: Black, bold, uppercase
- Icon + label combined
- Reduced opacity: 70-80%

Container:
- Three buttons side-by-side
- Subtle white background (20% opacity) with backdrop blur
- Rounded pill container with 8px padding
- Equal width distribution

### Icon Buttons (Navigation)
- Circular: 56-64px diameter
- White background
- Black icons (home, settings, edit)
- Deep shadow: `0 6px 20px rgba(0, 0, 0, 0.15)`
- Scale to 110% on hover

## Card System

### Primary White Quest Card
- Pure white background `#FFFFFF`
- Very large rounded corners: 24-32px radius
- Deep elevation shadow: `0 20px 60px rgba(0, 0, 0, 0.25)`
- Contains image at top (4:3 aspect ratio)
- Light cyan section below for content

### Light Cyan Content Section
- Background: `#B3E5FC`
- Sits inside white card
- Contains question text, option buttons
- Padding: 32-40px all sides
- Good contrast with white card border

### Selection Cards (Grid System)
- Square aspect ratio (1:1)
- Rounded corners: 16-20px
- Default: 4px white border, subtle shadow
- Selected: 4px lime `#76FF03` border with glowing ring effect (4px ring, 30% opacity)
- Hover: Scale to 105%
- Active: Scale to 105% + bright lime ring

## Layout Patterns

### Character Customization Screen (Green Gradient)
Background: Forest Green to Lime vertical gradient

Header (top):
- Home button (left): White circle, 56px, black home icon
- Settings button (right): White circle, 56px, black gear icon
- Spacing: 16px from edges

Center area:
- Character display with circular platform shadow
- Large elf avatar (200-250px)
- Platform effect with subtle shadow beneath

Bottom section:
- Name input with integrated edit button (right side)
- Toggle system (Hair/Gender/Outfit) in frosted container
- 3-column grid (2 rows) for customization options
- Continue button with double-gradient at very bottom

### Quest Screen (Blue Gradient)
Background: Ocean Blue gradient vertical

Top right corner:
- Fact badge: Dark blue `#0A3D7A`, white text, uppercase "FACT #1", rounded pill

Center:
- Large white card (max-width 400-500px on mobile)
- Hero image at top (full width, 4:3 ratio)
- Light cyan section below with question and option buttons
- Spacing between option buttons: 16-20px

Bottom left corner:
- Elf mascot avatar: 72-80px circular image
- Positioned 16-20px from edges
- Provides guidance and encouragement

## Component Specifications

### Name Input Field
- Full rounded pill shape
- White background
- Black bold uppercase text, centered
- Large padding: 16-20px vertical, 56-64px horizontal (to accommodate edit button)
- 4px white border
- Integrated edit button: 44-48px circle, lime `#76FF03` background, white pencil icon, positioned absolute right with 8px offset

### Fact Badge
- Dark blue `#0A3D7A` background
- White bold uppercase text
- Pill shape, fully rounded
- Padding: 24px horizontal, 8-12px vertical
- Shadow for slight elevation
- Always positioned top-right corner of quest screens

### Answer Feedback Indicators
Correct Answer:
- 4px orange `#C76542` border around selected card
- Checkmark circle: 44-48px, orange background, white ✓ icon
- Positioned top-right corner of card (-16px offset)

Incorrect Answer:
- 4px red `#FA0017` border around selected card
- X circle: 44-48px, red background, white ✗ icon
- Positioned top-right corner of card (-16px offset)

### Mascot Elf Avatar
- Always present in bottom-left during quests
- 72-80px circular image
- Subtle drop shadow
- Positioned 16-20px from bottom and left edges
- Character changes expression based on progress/feedback

## Spacing & Sizing

### Touch Targets
- Minimum: 44px × 44px (accessibility standard)
- Preferred: 56-64px for primary buttons
- Icon buttons: 56-64px diameter
- Toggle buttons: 48px minimum height

### Card Padding
- Large cards: 0px (white container), 32-40px in cyan section
- Medium sections: 24-32px
- Compact areas: 16-20px

### Gap Spacing
- Between major sections: 32-40px
- Between buttons in stack: 16-20px
- Between grid items: 16px
- Between toggle buttons: 8-12px

### Border Radius Scale
- Pill buttons/inputs: 9999px (fully rounded)
- Large cards: 24-32px
- Medium elements: 16-20px
- Small cards: 12-16px

### Shadows
Deep card elevation: `0 20px 60px rgba(0, 0, 0, 0.25)`
Button depth: `0 8px 24px rgba(0, 0, 0, 0.2)`
Hover emphasis: `0 12px 32px rgba(0, 0, 0, 0.3)`
Selection ring: `0 0 0 4px rgba(118, 255, 3, 0.3)`

## Images

### Character Customization Assets
- Elf avatar variations: Transparent PNG, 250×250px minimum
- Hair options: 6 variations (3 columns × 2 rows), square thumbnails
- Gender options: 3 variations, square thumbnails
- Outfit options: 6 variations (3 columns × 2 rows), square thumbnails
- Platform shadow: Circular gradient PNG beneath character

### Quest Screen Images
- Location photos: 4:3 aspect ratio (800×600px minimum)
- High-quality, bright, child-friendly photography
- Elf mascot expressions: 80×80px circular avatars (happy, encouraging, celebrating)
- Fit to full width of white card container, no letterboxing

### Badge & Icon System
Use icon font (Font Awesome, Heroicons) for:
- Home, settings, edit icons (navigation)
- Checkmark and X (feedback indicators)
- Hair, gender, outfit icons (toggle labels)

## Key Visual Rules

1. Use BowlbyOneSC font for ALL text elements
2. Apply double-gradient system to primary buttons (gold-orange outer, white inner, dark orange border)
3. Use Forest Green to Lime gradient for character screens
4. Use Ocean Blue gradient for quest screens
5. Toggle states: RED for active, LIME for inactive
6. Maintain ALL CAPS throughout interface
7. Apply deep shadows for elevation and depth
8. Scale animations: hover 105%, active 95%
9. Show elf mascot in bottom-left during all quest interactions
10. Use 4:3 aspect ratio for quest location images
11. Selection indicators: Lime ring with glow effect
12. Answer feedback: Orange for correct, red for incorrect