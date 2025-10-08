# Where's My Elf - 3D Card Design System

## Design Philosophy
A playful, 3D card-based design system with gradient backgrounds, elevated surfaces, and child-friendly interactions. Inspired by modern mobile games with soft, magical aesthetics that emphasize depth, clarity, and adventure.

## Color Palette

### Primary Colors
- **Sky Blue**: `hsl(205, 80%, 50%)` - Primary interactive elements, links
- **Ocean Deep**: `hsl(210, 90%, 35%)` - Deep backgrounds, headers
- **Magical Green**: `hsl(145, 70%, 45%)` - Success, elf theme, correct answers
- **Soft Teal**: `hsl(180, 65%, 55%)` - Secondary accents, highlights

### Gradient Backgrounds
- **Ocean Gradient** (Auth/Onboarding screens):
  - From: `hsl(210, 90%, 35%)` (top)
  - To: `hsl(205, 80%, 60%)` (bottom)
  
- **Sky Gradient** (Game/Quest screens):
  - From: `hsl(195, 85%, 75%)` (top)
  - To: `hsl(200, 80%, 85%)` (bottom)
  
- **Green Gradient** (Character/Elf screens):
  - From: `hsl(145, 70%, 45%)` (top)
  - To: `hsl(150, 65%, 55%)` (bottom)

### Surface Colors
- **Pure White**: `hsl(0, 0%, 100%)` - Primary card backgrounds
- **Light Blue**: `hsl(200, 50%, 92%)` - Secondary cards, inputs
- **Soft Blue**: `hsl(200, 40%, 88%)` - Disabled states
- **Dark Text**: `hsl(220, 30%, 15%)` - Primary text on light backgrounds

### Accent Colors
- **Success Green**: `hsl(145, 70%, 50%)` - Correct answers, achievements
- **Warning Red**: `hsl(0, 75%, 55%)` - Errors, incorrect answers
- **Info Blue**: `hsl(200, 80%, 60%)` - Hints, information
- **Gentle Coral**: `hsl(15, 85%, 65%)` - Important CTAs

## Typography

### Font Stack
- **Display/Headers**: Fredoka (rounded, playful, perfect for kids)
- **Body Text**: Inter (clean, highly readable)
- **Character Speech**: Comic Neue (fun, speech bubble text)

### Size Scale
- **Hero**: `text-4xl` to `text-5xl` (36-48px) - Splash screens
- **Page Title**: `text-3xl` (30px) - Page headers
- **Card Title**: `text-xl` to `text-2xl` (20-24px) - Card headers
- **Body Large**: `text-lg` (18px) - Important content
- **Body**: `text-base` (16px) - Standard text
- **Small**: `text-sm` (14px) - Helper text, labels

### Weight Usage
- **Extra Bold** (800): Hero titles, splash screens
- **Bold** (700): Headers, button text
- **Semibold** (600): Subheaders, emphasis
- **Regular** (400): Body text

## 3D Card System

### Primary Card (Elevated White)
```
- Background: Pure white
- Border radius: 3xl (24px minimum)
- Padding: p-8 to p-12 (32-48px)
- Shadow: Layered for 3D depth
  - Main: shadow-[0_20px_60px_-15px_rgba(0,0,0,0.3)]
  - Accent: Optional colored glow
- Border: Optional 3-4px border in white/light-blue for extra depth
```

### Secondary Card (Light Blue)
```
- Background: Light blue (bg-blue-50 or bg-blue-100)
- Border radius: 3xl (24px)
- Padding: p-6 (24px)
- Shadow: Softer shadow-[0_10px_30px_-10px_rgba(0,0,0,0.15)]
```

### Input Card (Pill/Inset Style)
```
- Background: Light blue or white
- Border radius: Full (rounded-full for pill shape)
- Border: 2-3px solid with subtle color
- Shadow: Inner shadow for inset effect
- Padding: px-6 py-4
- Placeholder: Bold, uppercase, centered
```

## Button Styles

### Primary Button (White Elevated)
```
- Background: White
- Text: Bold, uppercase, dark
- Border radius: Full (rounded-full)
- Padding: px-12 py-5 (large touch target)
- Shadow: shadow-[0_10px_30px_-10px_rgba(0,0,0,0.2)]
- Hover: scale-105 transform
- Active: scale-95 transform
```

### Action Button (Colored)
```
- Background: Green/Blue/Coral
- Text: Bold, uppercase, white
- Border radius: Full (rounded-full)
- Padding: px-12 py-5
- Shadow: Colored shadow matching button
- Hover/Active: Same scale effects
```

### Circular Icon Button
```
- Size: w-16 h-16 or w-20 h-20
- Background: White or colored
- Border radius: Full circle
- Shadow: Floating shadow
- Icon: Centered, sized appropriately
```

## Layout Patterns

### Full-Screen Card Layout (Auth/Onboarding)
```
<div className="min-h-screen bg-gradient-ocean flex items-center justify-center p-4">
  <div className="w-full max-w-md">
    <Card className="rounded-3xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.3)] border-4 border-white/20">
      <CardContent className="p-8 space-y-6">
        {/* Content */}
      </CardContent>
    </Card>
  </div>
</div>
```

### Gradient Background Classes
```css
.bg-gradient-ocean {
  background: linear-gradient(to bottom, hsl(210, 90%, 35%), hsl(205, 80%, 60%));
}

.bg-gradient-sky {
  background: linear-gradient(to bottom, hsl(195, 85%, 75%), hsl(200, 80%, 85%));
}

.bg-gradient-green {
  background: linear-gradient(to bottom, hsl(145, 70%, 45%), hsl(150, 65%, 55%));
}
```

## Input Fields

### Text Input (Pill Style)
```
- Background: bg-blue-50 or bg-white
- Border: 3px solid light blue
- Border radius: rounded-full
- Padding: px-6 py-4
- Font: Bold placeholder text
- Focus: Ring effect, thicker border
```

### Label Style
```
- Position: Above input or as placeholder
- Font: Bold, uppercase
- Size: text-sm
- Color: Dark text
```

## Spacing System

### Card Padding
- **Large cards**: p-10 to p-12 (40-48px)
- **Medium cards**: p-6 to p-8 (24-32px)
- **Small cards**: p-4 (16px)

### Element Spacing
- **Section gaps**: gap-8 (32px)
- **Element gaps**: gap-4 to gap-6 (16-24px)
- **Tight spacing**: gap-2 to gap-3 (8-12px)

### Page Margins
- **Container**: max-w-6xl mx-auto px-4
- **Vertical**: py-8 to py-12

## Shadow System

### Elevation Levels
```css
/* Ultra Elevated - Primary Cards */
.shadow-ultra {
  box-shadow: 0 20px 60px -15px rgba(0, 0, 0, 0.3);
}

/* Elevated - Buttons, Secondary Cards */
.shadow-elevated {
  box-shadow: 0 10px 30px -10px rgba(0, 0, 0, 0.2);
}

/* Subtle - Nested Elements */
.shadow-subtle {
  box-shadow: 0 4px 12px -4px rgba(0, 0, 0, 0.1);
}

/* Inset - Input Fields */
.shadow-inset {
  box-shadow: inset 0 2px 8px rgba(0, 0, 0, 0.1);
}
```

## Interactive States

### Hover Effects
- **Scale**: hover:scale-105
- **Shadow**: Increase shadow depth
- **Brightness**: Subtle brightness increase

### Active/Press States
- **Scale**: active:scale-95
- **Shadow**: Reduce shadow slightly
- **Feedback**: Immediate visual response

### Disabled States
- **Opacity**: opacity-50
- **Cursor**: cursor-not-allowed
- **Grayscale**: Optional filter

## Special Components

### Character Display
- **Circular platform**: Soft gradient shadow beneath
- **3D character**: Centered, properly lit
- **Background**: Gradient matching theme
- **Controls**: Pill-style buttons below

### Globe Interface
- **3D globe**: Centered, large, with shading
- **Destination pins**: Elevated, colorful
- **Background**: Sky gradient
- **Navigation**: Fixed circular buttons

### Quest Cards
- **Large card**: White, elevated
- **Image**: Rounded corners, proper ratio
- **Text**: Well-spaced, hierarchical
- **Options**: Pill buttons, elevated
- **Progress**: 3D progress bar

### Store Items
- **Grid layout**: Responsive
- **Item card**: White, elevated, hover scale
- **Image**: Centered, large
- **Price**: Bold, colored
- **Button**: Elevated, full-width

## Accessibility

- **Touch targets**: Minimum 44px × 44px
- **Contrast**: WCAG AA (4.5:1 for text)
- **Focus**: Visible ring or border
- **ARIA**: Proper labels and roles
- **Mobile**: Optimized for touch

## Animation Principles

- **Subtle**: Gentle scale (95-105%)
- **Quick**: 200-300ms transitions
- **Smooth**: Ease-out timing
- **Purpose**: Only animate for feedback

## Key Visual Elements

### Elf Character
- Circular avatar with white border
- Shadow for depth
- Animated idle states (subtle)

### Success Indicators
- Confetti animations
- Scale up effects
- Green color accents

### Loading States
- Animated elf with bounce
- Rotating educational facts
- Progress indicators
