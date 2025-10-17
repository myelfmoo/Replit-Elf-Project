# Where's My Elf - Mobile-First Design System

## Design Philosophy
A vibrant, playful, mobile-app-inspired design system with bold colors, pill-shaped buttons, and child-friendly interactions. Features solid gradient backgrounds, elevated white cards, and a cheerful elf mascot that guides children through their educational adventure.

## Color Palette

### Mobile App Green Gradient System (PRIMARY)
Based on the approved mobile app design, these vibrant green gradients are now the primary brand colors:

- **Forest Green → Lime**: `#103C00` → `#27E32F` - Main elf character screens, customization backgrounds
- **Mid Green → Mint**: `#2E7D32` → `#69F0AE` - Secondary gradients, accent areas
- **Bright Lime Accent**: `#76FF03` - Active states, selection indicators, highlights
- **Light Sky Blue**: `#A1E2FF` - Quest backgrounds, complementary accents
- **Warm Orange**: `#C76542` - Correct answer feedback, achievements
- **Dark Orange**: `#A54F31` - Borders, depth on orange elements
- **Gold/Yellow**: `#FFBB50` - Coins, rewards, special items

### Original Brand Colors (LEGACY)
- **Elf Green**: `#00A651` - Character customization screens, success states, elf theme
- **Ocean Blue**: `#0D4DA1` to `#1E5BA8` - Game screens, quest backgrounds (gradient)
- **Sky Cyan**: `#B3E5FC` - Card content sections, light backgrounds
- **Pure White**: `#FFFFFF` - Primary cards, buttons, surfaces
- **Deep Black**: `#000000` - Text on light backgrounds, high contrast

### Interactive Colors
- **Active Green**: `#10B981` or `#76FF03` (Lime) - Selected state, correct answers, active toggles
- **Inactive Red**: `#EF4444` - Unselected state, incorrect answers, inactive toggles
- **Badge Blue**: `#0A3D7A` - Fact badges, labels, dark accents
- **Border White**: `rgba(255, 255, 255, 0.9)` - Card borders, selection indicators

### Background Gradients
```css
/* Character/Elf Screens - Solid Green */
.bg-elf-green {
  background: #00A651;
}

/* Game/Quest Screens - Blue Gradient */
.bg-game-blue {
  background: linear-gradient(to bottom, #0D4DA1, #1E5BA8);
}

/* Light Card Sections - Sky Cyan */
.bg-card-cyan {
  background: #B3E5FC;
}
```

## Typography

### Font Stack
- **Display/Headers**: Fredoka Extra Bold 800, Impact (for bold, playful titles)
- **Body Text**: Fredoka Bold 700 (for readability and consistency)
- **Character Speech**: Comic Neue Bold 700 (fun, speech bubble text)

### Typography Rules
1. **ALL CAPS for UI elements**: Buttons, labels, toggles, badges
2. **Bold weights only**: Use 700+ for all text (child-friendly clarity)
3. **High contrast**: Black on white, white on dark blue
4. **Large sizes**: Minimum 16px for body, 18-24px for buttons

### Size Scale
- **Hero Title**: `text-5xl` (48px) - "WHERE'S YOUR ELF HIDING?"
- **Page Title**: `text-3xl` (30px) - "WELCOME!", "FACT #1"
- **Button Text**: `text-xl` (20px) - All pill buttons, bold + uppercase
- **Body Text**: `text-lg` (18px) - Question text, descriptions
- **Small Labels**: `text-sm` (14px) - Helper text (rare)

## Button System

### Primary Pill Button (White)
```tsx
className="rounded-full bg-white text-black font-bold text-xl uppercase px-12 py-5 shadow-[0_8px_20px_rgba(0,0,0,0.15)] hover:scale-105 active:scale-95 transition-transform"
```
- Fully rounded (rounded-full)
- White background, black text
- Bold, uppercase, large text (text-xl)
- Large padding for touch (px-12 py-5)
- Shadow for elevation
- Scale animation on interaction

### Toggle Button System
```tsx
/* Active State (Green) */
className="rounded-full bg-[#10B981] text-white font-bold uppercase px-8 py-3"

/* Inactive State (Red) */
className="rounded-full bg-[#EF4444] text-white font-bold uppercase px-8 py-3"
```
- Three-button toggle (Hair/Gender/Outfit)
- Icons + text
- Red inactive, Green active
- Smooth state transitions

### Circular Icon Button
```tsx
className="w-16 h-16 rounded-full bg-white shadow-lg flex items-center justify-center hover:scale-110 transition-transform"
```
- Fixed size (w-16 h-16)
- White background
- Icon centered (Home, Settings, Edit)
- Shadow for depth

## Card System

### Primary White Card (Quest/Game)
```tsx
className="bg-white rounded-3xl shadow-[0_20px_60px_rgba(0,0,0,0.25)] overflow-hidden"
```
- Pure white background
- Very large border radius (rounded-3xl = 24px)
- Deep shadow for elevation
- Often contains light cyan section inside

### Light Cyan Content Section
```tsx
className="bg-[#B3E5FC] p-8"
```
- Inside white cards
- Contains question text, descriptions
- Soft, approachable color
- Good contrast with white

### Selection Card (Grid Items)
```tsx
/* Unselected */
className="aspect-square rounded-2xl bg-[#D4A574] border-4 border-white shadow-md hover:scale-105 transition-transform"

/* Selected */
className="aspect-square rounded-2xl bg-[#D4A574] border-4 border-[#10B981] ring-4 ring-[#10B981]/30 shadow-lg scale-105"
```
- Square aspect ratio
- Rounded corners (rounded-2xl)
- White border (unselected)
- Green border + ring (selected)
- Scale animation

## Layout Patterns

### Full-Screen Character (Green Background)
```tsx
<div className="min-h-screen bg-[#00A651] flex flex-col p-4">
  {/* Header: Home + Settings */}
  <div className="flex justify-between items-center mb-8">
    <button className="w-16 h-16 rounded-full bg-white">🏠</button>
    <button className="w-16 h-16 rounded-full bg-white">⚙️</button>
  </div>
  
  {/* Character Display */}
  <div className="flex-1 flex flex-col items-center justify-center">
    {/* Character image with platform */}
  </div>
  
  {/* Controls Below */}
  <div className="space-y-6">
    {/* Name input, toggles, grid */}
  </div>
</div>
```

### Full-Screen Quest (Blue Gradient)
```tsx
<div className="min-h-screen bg-gradient-to-b from-[#0D4DA1] to-[#1E5BA8] flex items-center justify-center p-4 relative">
  {/* Fact Badge - Top Right */}
  <div className="absolute top-4 right-4 bg-[#0A3D7A] text-white font-bold uppercase px-6 py-2 rounded-full">
    FACT #1
  </div>
  
  {/* White Card - Center */}
  <div className="bg-white rounded-3xl shadow-[0_20px_60px_rgba(0,0,0,0.25)] max-w-md w-full overflow-hidden">
    {/* Image */}
    <img className="w-full aspect-[4/3] object-cover" />
    
    {/* Light Cyan Section */}
    <div className="bg-[#B3E5FC] p-8 space-y-6">
      <p className="text-lg font-bold text-black text-center">
        Question text here
      </p>
      
      {/* Pill Buttons */}
      <button className="w-full rounded-full bg-white text-black font-bold text-xl uppercase py-5">
        OPTION 1
      </button>
    </div>
  </div>
  
  {/* Elf Mascot - Bottom Left */}
  <div className="absolute bottom-4 left-4 w-20 h-20">
    <img src="/elf-avatar.png" alt="Elf" className="w-full h-full" />
  </div>
</div>
```

## Special Components

### Name Input with Edit
```tsx
<div className="relative">
  <input 
    className="w-full rounded-full bg-white text-black font-bold text-2xl uppercase text-center px-16 py-4 border-4 border-white shadow-lg"
    placeholder="ENTER NAME"
  />
  <button className="absolute right-2 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-[#10B981] text-white flex items-center justify-center">
    ✏️
  </button>
</div>
```

### Toggle System (Hair/Gender/Outfit)
```tsx
<div className="flex gap-4 justify-center bg-white/20 backdrop-blur-sm rounded-full p-2">
  <button className="flex-1 rounded-full bg-[#EF4444] text-white font-bold uppercase px-6 py-3 flex items-center justify-center gap-2">
    🦱 HAIR
  </button>
  <button className="flex-1 rounded-full bg-[#10B981] text-white font-bold uppercase px-6 py-3 flex items-center justify-center gap-2">
    👤 GENDER
  </button>
  <button className="flex-1 rounded-full bg-[#EF4444] text-white font-bold uppercase px-6 py-3 flex items-center justify-center gap-2">
    👕 OUTFIT
  </button>
</div>
```

### Grid Selection (2x3)
```tsx
<div className="grid grid-cols-3 gap-4">
  {items.map(item => (
    <button 
      key={item.id}
      className={`
        aspect-square rounded-2xl border-4 shadow-md
        transition-all duration-200
        ${selected === item.id 
          ? 'border-[#10B981] ring-4 ring-[#10B981]/30 scale-105' 
          : 'border-white hover:scale-105'
        }
      `}
    >
      <img src={item.image} alt={item.name} className="w-full h-full object-cover rounded-xl" />
    </button>
  ))}
</div>
```

### Fact Badge
```tsx
<div className="bg-[#0A3D7A] text-white font-bold uppercase px-6 py-2 rounded-full text-sm shadow-lg">
  FACT #1
</div>
```

### Answer Feedback
```tsx
/* Correct - Green Border + Checkmark */
<div className="border-4 border-[#10B981] rounded-3xl relative">
  <div className="absolute -top-4 -right-4 w-12 h-12 bg-[#10B981] rounded-full flex items-center justify-center text-white text-2xl">
    ✓
  </div>
  {/* Content */}
</div>

/* Incorrect - Red Border + X */
<div className="border-4 border-[#EF4444] rounded-3xl relative">
  <div className="absolute -top-4 -right-4 w-12 h-12 bg-[#EF4444] rounded-full flex items-center justify-center text-white text-2xl">
    ✗
  </div>
  {/* Content */}
</div>
```

## Spacing & Sizing

### Card Padding
- **Large cards**: `p-8` to `p-12` (32-48px)
- **Content sections**: `p-6` to `p-8` (24-32px)
- **Compact elements**: `p-4` (16px)

### Button Padding
- **Large pill buttons**: `px-12 py-5` (48px x 20px)
- **Medium buttons**: `px-8 py-3` (32px x 12px)
- **Icon buttons**: Fixed size `w-16 h-16` or `w-12 h-12`

### Gap Spacing
- **Section gaps**: `gap-6` to `gap-8` (24-32px)
- **Element gaps**: `gap-4` (16px)
- **Tight spacing**: `gap-2` (8px)

### Border Radius
- **Pills/Buttons**: `rounded-full`
- **Large cards**: `rounded-3xl` (24px)
- **Medium cards**: `rounded-2xl` (16px)
- **Small elements**: `rounded-xl` (12px)

## Shadows

```css
/* Deep Card Shadow */
box-shadow: 0 20px 60px rgba(0, 0, 0, 0.25);

/* Button/Element Shadow */
box-shadow: 0 8px 20px rgba(0, 0, 0, 0.15);

/* Subtle Hover Shadow */
box-shadow: 0 12px 30px rgba(0, 0, 0, 0.2);

/* Selection Ring */
box-shadow: 0 0 0 4px rgba(16, 185, 129, 0.3);
```

## Animations

### Scale Effects
```tsx
/* Hover */
hover:scale-105

/* Active/Press */
active:scale-95

/* Selected State */
scale-105

/* Transition */
transition-transform duration-200
```

### Smooth Transitions
- Duration: 200-300ms
- Easing: Default ease or ease-out
- Properties: transform, opacity, colors

## Accessibility

### Touch Targets
- **Minimum size**: 44px × 44px (iOS/Android guidelines)
- **Buttons**: 48px height minimum (py-5 = 20px + text height)
- **Icon buttons**: 64px × 64px (w-16 h-16)

### Contrast Ratios (WCAG AA)
- **Black on White**: 21:1 ✓
- **White on Blue (#0D4DA1)**: 7.2:1 ✓
- **White on Green (#00A651)**: 3.7:1 ✓
- **Black on Cyan (#B3E5FC)**: 12.6:1 ✓

### Focus States
- Visible ring: `focus:ring-4 focus:ring-white`
- Offset: `focus:ring-offset-2`
- High contrast in dark backgrounds

## Mobile-First Principles

1. **Large touch targets**: Minimum 44px, prefer 56-64px
2. **Bold, clear text**: High contrast, large sizes
3. **Vibrant colors**: Solid backgrounds, no subtle grays
4. **Simple layouts**: Single column, centered content
5. **Immediate feedback**: Scale animations, color changes
6. **Elf mascot presence**: Always visible during gameplay (bottom-left)

## Key Visual Rules

1. ✅ **Always use pill buttons** with `rounded-full`
2. ✅ **Always use bold fonts** (700+) and UPPERCASE for UI
3. ✅ **Always use vibrant colors** - green for character, blue for game
4. ✅ **Always add shadows** for depth and elevation
5. ✅ **Always scale on interaction** - hover:scale-105, active:scale-95
6. ✅ **Always show elf mascot** in bottom-left during quests
7. ✅ **Always use white cards** with light cyan sections
8. ✅ **Always use large padding** for comfortable touch

## Color Reference Quick Guide

```css
/* Backgrounds */
--elf-green: #00A651;
--game-blue-start: #0D4DA1;
--game-blue-end: #1E5BA8;
--card-cyan: #B3E5FC;
--badge-blue: #0A3D7A;

/* Interactive */
--active-green: #10B981;
--inactive-red: #EF4444;
--white: #FFFFFF;
--black: #000000;

/* Borders */
--border-white: rgba(255, 255, 255, 0.9);
--border-green: #10B981;
--border-red: #EF4444;
```
