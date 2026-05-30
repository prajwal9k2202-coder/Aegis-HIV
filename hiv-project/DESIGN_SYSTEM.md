# HIV Awareness Platform - Design System

## Design Philosophy
Elegant, trustworthy, and professional. The design conveys medical authority while maintaining warmth and approachability. Every detail is intentional and refined, creating a premium experience that respects the sensitivity of the topic.

## Color Palette

### Primary Colors
- **Teal/Cyan**: `#0D9488` - Trust, health, medical authority
- **Deep Teal**: `#0F766E` - Accent, emphasis
- **Light Teal**: `#F0FDFA` - Backgrounds, subtle emphasis

### Supporting Colors
- **Warm Neutral**: `#F5F3F0` - Primary background
- **Charcoal**: `#1F2937` - Text, dark elements
- **Slate**: `#6B7280` - Secondary text, descriptions
- **Success Green**: `#10B981` - Positive actions, low-risk results
- **Warning Orange**: `#F59E0B` - Moderate-risk results
- **Alert Red**: `#EF4444` - High-risk results, critical information

### Semantic Colors
- **Background**: `#FAFAF9` (warm neutral, slightly off-white)
- **Surface**: `#FFFFFF` (clean white)
- **Border**: `#E5E7EB` (light gray)
- **Text Primary**: `#1F2937` (charcoal)
- **Text Secondary**: `#6B7280` (slate)
- **Text Tertiary**: `#9CA3AF` (light gray)

## Typography

### Font Family
- **Primary**: "Inter" (sans-serif) - Modern, clean, professional
- **Fallback**: System fonts (ui-sans-serif)

### Font Sizes & Weights
- **Display**: 48px, weight 700 (bold)
- **Heading 1**: 36px, weight 700 (bold)
- **Heading 2**: 28px, weight 600 (semibold)
- **Heading 3**: 24px, weight 600 (semibold)
- **Body Large**: 18px, weight 400 (regular)
- **Body**: 16px, weight 400 (regular)
- **Body Small**: 14px, weight 400 (regular)
- **Label**: 12px, weight 600 (semibold)

### Line Heights
- Display: 1.2
- Headings: 1.3
- Body: 1.6
- Compact: 1.4

## Spacing System
- **2xs**: 2px
- **xs**: 4px
- **sm**: 8px
- **md**: 16px
- **lg**: 24px
- **xl**: 32px
- **2xl**: 48px
- **3xl**: 64px

## Component Styling

### Buttons
- **Primary**: Teal background, white text, rounded corners (8px)
- **Secondary**: Transparent background, teal text, teal border
- **Tertiary**: No background, teal text
- **Padding**: 12px 24px (md), 10px 20px (sm)
- **Hover**: Darker teal, subtle shadow
- **Disabled**: Gray, reduced opacity

### Cards
- **Background**: White
- **Border**: 1px solid light gray
- **Border Radius**: 12px
- **Padding**: 24px
- **Shadow**: Subtle (0 1px 3px rgba(0,0,0,0.1))
- **Hover**: Slight elevation, enhanced shadow

### Inputs
- **Background**: White
- **Border**: 1px solid light gray
- **Border Radius**: 8px
- **Padding**: 12px 16px
- **Focus**: Teal border, subtle shadow
- **Error**: Red border

### Badges/Tags
- **Low Risk**: Green background, green text (light)
- **Moderate Risk**: Orange background, orange text (light)
- **High Risk**: Red background, red text (light)
- **Border Radius**: 6px
- **Padding**: 6px 12px

## Layout & Grid
- **Max Width**: 1280px (container)
- **Gutter**: 24px
- **Column Grid**: 12 columns
- **Mobile Breakpoints**:
  - Mobile: 320px - 640px
  - Tablet: 641px - 1024px
  - Desktop: 1025px+

## Spacing Rules
- **Section Padding**: 64px vertical, 24px horizontal (desktop); 48px vertical, 16px horizontal (mobile)
- **Component Spacing**: 16px between related components
- **Text Spacing**: 24px between sections, 16px between paragraphs

## Imagery & Icons
- **Icon Style**: Lucide React icons (modern, clean, 24px default)
- **Icon Color**: Teal for primary, slate for secondary
- **Image Style**: Photography should be warm, inclusive, diverse
- **Illustrations**: Minimal, modern, medical-appropriate

## Accessibility
- **Contrast Ratio**: Minimum WCAG AA (4.5:1 for text)
- **Focus States**: Visible teal outline (3px)
- **Font Size**: Minimum 14px for body text
- **Touch Targets**: Minimum 44px x 44px
- **Keyboard Navigation**: All interactive elements accessible via keyboard

## Animation & Motion
- **Transitions**: 200ms ease-in-out for state changes
- **Hover Effects**: Subtle scale (1.02) or shadow enhancement
- **Loading**: Smooth spinners, progress indicators
- **Page Transitions**: Fade in/out (150ms)

## Dark Mode (Optional Future)
If dark mode is implemented:
- **Background**: `#0F172A`
- **Surface**: `#1E293B`
- **Text Primary**: `#F1F5F9`
- **Accent**: `#14B8A6` (lighter teal)
