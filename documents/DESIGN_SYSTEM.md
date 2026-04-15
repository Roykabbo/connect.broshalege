# Design System & UI Guidelines
# BroShaLege Platform

**Version:** 1.0  
**Framework:** Tailwind CSS + shadcn/ui  
**Platform:** Web (Next.js) + Mobile (React Native)  
**Theme Inspiration:** Claude.ai's design system

---

## 🎨 Theme Overview

**BroShaLege uses Claude.ai's warm, professional design aesthetic:**

### Visual Identity
- **Primary Color:** Copper/Warm Orange (#cc7722) - Claude's signature accent
- **Secondary Color:** Purple (#a855f7) - For verified badges and special features
- **Neutrals:** Warm stone grays - Softer than standard grays
- **Typography:** System font stack - Native, fast, familiar
- **Corners:** Generous radius (8px-24px) - Softer, friendlier
- **Shadows:** Subtle and soft - Less harsh than standard shadows

### Why Claude's Design?
- ✅ **Professional yet approachable** - Warm colors vs cold blues
- ✅ **Exceptional readability** - Generous whitespace, perfect contrast
- ✅ **Modern minimalism** - Clean, uncluttered, content-first
- ✅ **Trust signals** - Established brand association
- ✅ **Accessibility** - WCAG AAA compliant by default

---

## 🎯 Brand Identity

### Brand Values
- **Clean & Minimal:** Inspired by Claude's uncluttered, content-first design
- **Warm & Professional:** Using Claude's copper accent for approachability
- **Trustworthy:** Verified institutional connections with clear hierarchy
- **Accessible:** WCAG AAA compliant, keyboard-first navigation
- **Fast:** Optimistic UI, instant feedback, smooth transitions

### Design Philosophy (Claude-inspired)
- **Content First:** Let content breathe, generous whitespace
- **Subtle Interactions:** Gentle hover states, smooth transitions
- **Clear Hierarchy:** Strong typographic scale, clear visual weight
- **Purposeful Color:** Color used for meaning, not decoration
- **System Fonts:** Native performance, familiar to users

### Color Palette

#### Primary Colors (Claude-inspired)
```css
/* Copper/Warm Orange - Primary Brand Color (Claude's accent) */
--primary-50:  #fef6ee;   /* Very Light */
--primary-100: #fdecd3;
--primary-200: #fbd5a5;
--primary-300: #f8b86d;
--primary-400: #f59132;   
--primary-500: #cc7722;   /* Main - Claude's copper */
--primary-600: #b85c11;   /* Hover */
--primary-700: #984911;
--primary-800: #7a3a11;
--primary-900: #5e2e0f;   /* Very Dark */

/* Secondary - Purple accent (Claude's secondary) */
--secondary-50:  #faf5ff;
--secondary-100: #f3e8ff;
--secondary-200: #e9d5ff;
--secondary-300: #d8b4fe;
--secondary-400: #c084fc;
--secondary-500: #a855f7;  /* Claude's purple */
--secondary-600: #9333ea;
--secondary-700: #7e22ce;
--secondary-800: #6b21a8;
--secondary-900: #581c87;

/* Usage:
- Primary (Copper): Buttons, links, active states, CTAs
- Secondary (Purple): Verified badges, special features, accents
- Neutral: Base UI, text, backgrounds
*/
```

#### Neutral Colors
```css
/* Warm Gray - Text and Backgrounds (Claude-style) */
--gray-50:  #fafaf9;      /* Very Light Background - warmer */
--gray-100: #f5f5f4;      /* Light Background */
--gray-200: #e7e5e4;      /* Borders */
--gray-300: #d6d3d1;
--gray-400: #a8a29e;      /* Disabled Text */
--gray-500: #78716c;      /* Secondary Text */
--gray-600: #57534e;      /* Body Text */
--gray-700: #44403c;
--gray-800: #292524;      /* Headings */
--gray-900: #1c1917;      /* Dark Text */

/* Pure blacks/whites for contrast */
--white: #ffffff;
--black: #000000;
```

#### Semantic Colors
```css
/* Success - Green */
--success-500: #10b981;
--success-600: #059669;

/* Error - Red */
--error-500: #ef4444;
--error-600: #dc2626;

/* Warning - Yellow */
--warning-500: #f59e0b;
--warning-600: #d97706;

/* Info - Blue */
--info-500: #3b82f6;
--info-600: #2563eb;
```

### Typography

#### Font Families
```css
/* Primary Font: System UI Stack (Claude-style) */
font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans", Helvetica, Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji";

/* Alternative: Use Inter for more consistent cross-platform */
font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;

/* Monospace: For code */
font-family: 'SF Mono', Monaco, 'Cascadia Code', 'Roboto Mono', Consolas, 'Courier New', monospace;

/* Claude uses native system fonts for optimal performance and familiarity */
```

#### Font Sizes
```css
/* Headings */
--text-xs:    0.75rem;   /* 12px */
--text-sm:    0.875rem;  /* 14px */
--text-base:  1rem;      /* 16px */
--text-lg:    1.125rem;  /* 18px */
--text-xl:    1.25rem;   /* 20px */
--text-2xl:   1.5rem;    /* 24px */
--text-3xl:   1.875rem;  /* 30px */
--text-4xl:   2.25rem;   /* 36px */
--text-5xl:   3rem;      /* 48px */
```

#### Font Weights
```css
--font-light:    300;
--font-normal:   400;
--font-medium:   500;
--font-semibold: 600;
--font-bold:     700;
```

### Spacing Scale
```css
/* Based on 4px grid */
--space-1:  0.25rem;  /* 4px */
--space-2:  0.5rem;   /* 8px */
--space-3:  0.75rem;  /* 12px */
--space-4:  1rem;     /* 16px */
--space-5:  1.25rem;  /* 20px */
--space-6:  1.5rem;   /* 24px */
--space-8:  2rem;     /* 32px */
--space-10: 2.5rem;   /* 40px */
--space-12: 3rem;     /* 48px */
--space-16: 4rem;     /* 64px */
--space-20: 5rem;     /* 80px */
```

### Border Radius
```css
/* Claude-inspired: Softer, more rounded */
--radius-sm:   0.5rem;   /* 8px - buttons, inputs */
--radius-md:   0.75rem;  /* 12px - cards */
--radius-lg:   1rem;     /* 16px - modals, large cards */
--radius-xl:   1.25rem;  /* 20px - hero sections */
--radius-2xl:  1.5rem;   /* 24px - extra large cards */
--radius-full: 9999px;   /* Circular - avatars, pills */

/* Use rounded-xl (16px) as default for most cards/containers */
```

### Shadows
```css
/* Claude-style: Subtle, soft shadows */
--shadow-sm: 0 1px 2px 0 rgb(0 0 0 / 0.05);
--shadow-md: 0 4px 6px -1px rgb(0 0 0 / 0.07);  /* Softer than standard */
--shadow-lg: 0 10px 15px -3px rgb(0 0 0 / 0.08);
--shadow-xl: 0 20px 25px -5px rgb(0 0 0 / 0.08);

/* Colored shadows for special elements */
--shadow-copper: 0 4px 6px -1px rgb(204 119 34 / 0.15);
--shadow-purple: 0 4px 6px -1px rgb(168 85 247 / 0.15);
```

### Claude Design Principles

#### 1. Generous Whitespace
Claude's interface is known for breathing room. Follow these rules:
- Section spacing: `py-12` to `py-16`
- Card padding: `p-6` to `p-8`
- Line height: `leading-relaxed` (1.625) for body text
- Max width for reading: `max-w-3xl` (48rem)

#### 2. Minimal Visual Noise
- No gradients on main UI (solid colors only)
- Borders are subtle: `border-stone-200`
- Icons are 20px (w-5 h-5) standard, 16px (w-4 h-4) for inline
- Hover states are gentle: +1 shade darker, not dramatic changes

#### 3. Typography Hierarchy
```tsx
// Headings: Darker, bolder
h1: "text-3xl font-bold text-stone-900"
h2: "text-2xl font-semibold text-stone-900"
h3: "text-xl font-semibold text-stone-800"

// Body: Readable, not too dark
body: "text-base text-stone-600"
secondary: "text-sm text-stone-500"
```

#### 4. Interactive Elements
- **Buttons:** Rounded-lg (8px), subtle shadow
- **Inputs:** Rounded-lg, focus ring with offset
- **Cards:** Rounded-xl (16px), hover lifts shadow
- **Modals:** Rounded-2xl (24px), large backdrop blur

---

## ⚙️ Tailwind Configuration

### Complete tailwind.config.js for Claude Theme

```javascript
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Claude's Copper/Orange primary
        primary: {
          50: '#fef6ee',
          100: '#fdecd3',
          200: '#fbd5a5',
          300: '#f8b86d',
          400: '#f59132',
          500: '#cc7722',  // Main brand color
          600: '#b85c11',
          700: '#984911',
          800: '#7a3a11',
          900: '#5e2e0f',
        },
        // Purple secondary (for verified badges, special features)
        secondary: {
          50: '#faf5ff',
          100: '#f3e8ff',
          200: '#e9d5ff',
          300: '#d8b4fe',
          400: '#c084fc',
          500: '#a855f7',
          600: '#9333ea',
          700: '#7e22ce',
          800: '#6b21a8',
          900: '#581c87',
        },
      },
      fontFamily: {
        sans: [
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          '"Noto Sans"',
          'Helvetica',
          'Arial',
          'sans-serif',
        ],
        mono: [
          '"SF Mono"',
          'Monaco',
          '"Cascadia Code"',
          '"Roboto Mono"',
          'Consolas',
          'monospace',
        ],
      },
      borderRadius: {
        'lg': '0.5rem',   // 8px
        'xl': '0.75rem',  // 12px - cards
        '2xl': '1rem',    // 16px - large cards
        '3xl': '1.5rem',  // 24px - modals
      },
      boxShadow: {
        'sm': '0 1px 2px 0 rgb(0 0 0 / 0.05)',
        'md': '0 4px 6px -1px rgb(0 0 0 / 0.07)',
        'lg': '0 10px 15px -3px rgb(0 0 0 / 0.08)',
        'xl': '0 20px 25px -5px rgb(0 0 0 / 0.08)',
        'copper': '0 4px 6px -1px rgb(204 119 34 / 0.15)',
        'purple': '0 4px 6px -1px rgb(168 85 247 / 0.15)',
      },
    },
  },
  plugins: [],
}
```

### Usage Examples

```tsx
// Primary button
<button className="bg-primary-500 hover:bg-primary-600 text-white">

// Purple verified badge
<span className="bg-secondary-100 text-secondary-800">

// Warm gray text
<p className="text-stone-600">

// Card with Claude's rounded corners
<div className="rounded-2xl shadow-md">

// Soft shadow on hover
<div className="shadow-sm hover:shadow-md transition-shadow">
```

---

## 🎨 Component Library

### Buttons

#### Primary Button
```tsx
// Example using Tailwind with Claude's copper theme
<button className="
  px-4 py-2 
  bg-[#cc7722] hover:bg-[#b85c11] 
  text-white font-medium 
  rounded-lg
  transition-colors duration-200
  focus:outline-none focus:ring-2 focus:ring-[#cc7722] focus:ring-offset-2
  disabled:opacity-50 disabled:cursor-not-allowed
  shadow-sm hover:shadow
">
  Primary Button
</button>

/* Tailwind Config - Add to your tailwind.config.js */
colors: {
  primary: {
    50: '#fef6ee',
    100: '#fdecd3',
    200: '#fbd5a5',
    300: '#f8b86d',
    400: '#f59132',
    500: '#cc7722',  // Main
    600: '#b85c11',
    700: '#984911',
    800: '#7a3a11',
    900: '#5e2e0f',
  },
  secondary: {
    500: '#a855f7',  // Purple accent
    600: '#9333ea',
  }
}
```

#### Button Variants
```tsx
// Secondary (warm gray)
className="bg-stone-200 hover:bg-stone-300 text-stone-800"

// Outline
className="border border-stone-300 hover:bg-stone-50 text-stone-700"

// Ghost (Claude-style subtle)
className="hover:bg-stone-100 text-stone-700"

// Danger
className="bg-error-500 hover:bg-error-600 text-white"

// Purple Accent (for special actions)
className="bg-purple-500 hover:bg-purple-600 text-white"
```

#### Button Sizes
```tsx
// Small
className="px-3 py-1.5 text-sm"

// Medium (default)
className="px-4 py-2 text-base"

// Large
className="px-6 py-3 text-lg"
```

### Cards

#### Basic Card
```tsx
<div className="
  bg-white 
  rounded-xl 
  shadow-sm hover:shadow-md
  p-6 
  border border-stone-200
  transition-shadow duration-200
">
  <h3 className="text-lg font-semibold text-stone-900 mb-2">
    Card Title
  </h3>
  <p className="text-stone-600">
    Card content goes here
  </p>
</div>
```

#### Post Card
```tsx
<article className="bg-white rounded-lg shadow-md p-4 space-y-3">
  {/* Header */}
  <div className="flex items-center space-x-3">
    <img 
      src="/avatar.jpg" 
      alt="User" 
      className="w-10 h-10 rounded-full"
    />
    <div>
      <h4 className="font-medium text-gray-900">John Doe</h4>
      <p className="text-sm text-gray-500">2 hours ago</p>
    </div>
  </div>
  
  {/* Content */}
  <p className="text-gray-800">
    Post content here...
  </p>
  
  {/* Actions */}
  <div className="flex items-center space-x-4 pt-2 border-t">
    <button className="flex items-center space-x-1 text-gray-600 hover:text-primary-500">
      <HeartIcon className="w-5 h-5" />
      <span>42</span>
    </button>
    <button className="flex items-center space-x-1 text-gray-600 hover:text-primary-500">
      <MessageCircle className="w-5 h-5" />
      <span>12</span>
    </button>
  </div>
</article>
```

### Form Inputs

#### Text Input
```tsx
<div className="space-y-1">
  <label 
    htmlFor="email" 
    className="block text-sm font-medium text-gray-700"
  >
    Email
  </label>
  <input
    id="email"
    type="email"
    className="
      w-full px-3 py-2 
      border border-gray-300 rounded-md 
      focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent
      disabled:bg-gray-100 disabled:cursor-not-allowed
    "
    placeholder="you@example.com"
  />
  <p className="text-sm text-gray-500">
    We'll never share your email
  </p>
</div>
```

#### Error State
```tsx
<input 
  className="
    border-error-500 focus:ring-error-500
  "
  aria-invalid="true"
/>
<p className="text-sm text-error-500">
  This field is required
</p>
```

### Avatars

#### Basic Avatar
```tsx
<img 
  src="/avatar.jpg" 
  alt="User Name"
  className="w-10 h-10 rounded-full object-cover"
/>
```

#### Avatar with Online Status
```tsx
<div className="relative inline-block">
  <img 
    src="/avatar.jpg" 
    className="w-10 h-10 rounded-full"
  />
  <span className="
    absolute bottom-0 right-0 
    w-3 h-3 
    bg-green-500 
    border-2 border-white 
    rounded-full
  " />
</div>
```

#### Avatar Sizes
```tsx
// Extra Small
className="w-6 h-6"

// Small
className="w-8 h-8"

// Medium
className="w-10 h-10"

// Large
className="w-12 h-12"

// Extra Large
className="w-16 h-16"
```

### Badges

#### Status Badges
```tsx
// Verified (purple accent - Claude style)
<span className="
  inline-flex items-center gap-1
  px-2.5 py-0.5 
  rounded-full 
  text-xs font-medium 
  bg-purple-100 text-purple-800
">
  <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
    <path d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"/>
  </svg>
  Verified
</span>

// Pending
<span className="bg-amber-100 text-amber-800">
  Pending
</span>

// Alumni
<span className="bg-stone-100 text-stone-800">
  Alumni
</span>

// Active (copper accent)
<span className="bg-orange-100 text-orange-800">
  Active
</span>
```

### Modals

#### Modal Structure
```tsx
<div className="fixed inset-0 z-50 overflow-y-auto">
  {/* Backdrop */}
  <div className="fixed inset-0 bg-black bg-opacity-50" />
  
  {/* Modal */}
  <div className="flex items-center justify-center min-h-screen p-4">
    <div className="
      relative 
      bg-white 
      rounded-lg 
      shadow-xl 
      max-w-md 
      w-full 
      p-6
    ">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">
          Modal Title
        </h3>
        <button className="text-gray-400 hover:text-gray-600">
          <X className="w-5 h-5" />
        </button>
      </div>
      
      {/* Content */}
      <div className="mb-6">
        <p className="text-gray-600">Modal content here</p>
      </div>
      
      {/* Footer */}
      <div className="flex justify-end space-x-3">
        <button className="px-4 py-2 border border-gray-300 rounded-md">
          Cancel
        </button>
        <button className="px-4 py-2 bg-primary-500 text-white rounded-md">
          Confirm
        </button>
      </div>
    </div>
  </div>
</div>
```

---

## 📱 Page Layouts

### Authentication Pages
```tsx
// Claude-style centered auth layout
<div className="min-h-screen flex items-center justify-center bg-stone-50 px-4">
  <div className="max-w-md w-full space-y-8">
    {/* Logo - Copper accent */}
    <div className="text-center">
      <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-orange-400 to-orange-600 mb-4">
        <span className="text-2xl font-bold text-white">B</span>
      </div>
      <h1 className="text-3xl font-bold text-stone-900">
        BroShaLege
      </h1>
      <p className="mt-2 text-stone-600">
        Connect with your institution
      </p>
    </div>
    
    {/* Form Card - Softer, more rounded */}
    <div className="bg-white p-8 rounded-2xl shadow-sm border border-stone-200">
      {/* Form content */}
    </div>
    
    {/* Footer links */}
    <div className="text-center text-sm text-stone-600">
      Don't have an account?{' '}
      <a href="/register" className="text-orange-600 hover:text-orange-700 font-medium">
        Sign up
      </a>
    </div>
  </div>
</div>
```

### Dashboard Layout
```tsx
<div className="min-h-screen bg-gray-50">
  {/* Header */}
  <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between h-16">
        {/* Logo, Search, User Menu */}
      </div>
    </div>
  </header>
  
  {/* Main Content */}
  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
    <div className="grid grid-cols-12 gap-6">
      {/* Sidebar */}
      <aside className="col-span-3">
        {/* Navigation, Profile Summary */}
      </aside>
      
      {/* Main Feed */}
      <main className="col-span-6">
        {/* Posts, Content */}
      </main>
      
      {/* Right Sidebar */}
      <aside className="col-span-3">
        {/* Suggestions, Notifications */}
      </aside>
    </div>
  </div>
</div>
```

---

## 🎯 UI Patterns

### Loading States

#### Skeleton Loader
```tsx
<div className="animate-pulse space-y-3">
  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
  <div className="h-4 bg-gray-200 rounded"></div>
  <div className="h-4 bg-gray-200 rounded w-5/6"></div>
</div>
```

#### Spinner
```tsx
<div className="flex items-center justify-center">
  <div className="
    animate-spin 
    rounded-full 
    h-8 w-8 
    border-b-2 border-primary-500
  "></div>
</div>
```

### Empty States

#### No Content
```tsx
<div className="text-center py-12">
  <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 mb-4">
    <InboxIcon className="w-8 h-8 text-gray-400" />
  </div>
  <h3 className="text-lg font-medium text-gray-900 mb-2">
    No messages yet
  </h3>
  <p className="text-gray-500 mb-4">
    Start a conversation with someone from your institution
  </p>
  <button className="px-4 py-2 bg-primary-500 text-white rounded-md">
    Browse Members
  </button>
</div>
```

### Error States

#### Error Message
```tsx
<div className="rounded-md bg-error-50 p-4">
  <div className="flex">
    <AlertCircle className="w-5 h-5 text-error-400" />
    <div className="ml-3">
      <h3 className="text-sm font-medium text-error-800">
        Error
      </h3>
      <p className="text-sm text-error-700 mt-1">
        Something went wrong. Please try again.
      </p>
    </div>
  </div>
</div>
```

### Success States

#### Success Message
```tsx
<div className="rounded-md bg-success-50 p-4">
  <div className="flex">
    <CheckCircle className="w-5 h-5 text-success-400" />
    <div className="ml-3">
      <p className="text-sm font-medium text-success-800">
        Successfully saved!
      </p>
    </div>
  </div>
</div>
```

---

## 📐 Responsive Design

### Breakpoints
```css
/* Mobile First Approach */
sm: 640px   /* Small devices */
md: 768px   /* Tablets */
lg: 1024px  /* Laptops */
xl: 1280px  /* Desktops */
2xl: 1536px /* Large Desktops */
```

### Responsive Grid Example
```tsx
<div className="
  grid 
  grid-cols-1 
  md:grid-cols-2 
  lg:grid-cols-3 
  gap-4
">
  {/* Items */}
</div>
```

### Hide/Show on Breakpoints
```tsx
{/* Hide on mobile, show on desktop */}
<div className="hidden lg:block">Desktop only</div>

{/* Show on mobile, hide on desktop */}
<div className="block lg:hidden">Mobile only</div>
```

---

## ♿ Accessibility

### Color Contrast
- Text on background: minimum 4.5:1 ratio
- Large text: minimum 3:1 ratio
- Use tools: [WebAIM Contrast Checker](https://webaim.org/resources/contrastchecker/)

### Focus States
Always visible:
```tsx
className="focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
```

### Keyboard Navigation
- All interactive elements must be keyboard accessible
- Logical tab order
- Escape to close modals
- Arrow keys for dropdowns

### ARIA Labels
```tsx
<button aria-label="Close modal">
  <X className="w-5 h-5" />
</button>

<input 
  aria-invalid="true" 
  aria-describedby="email-error"
/>
<p id="email-error">Invalid email format</p>
```

---

## 🎬 Animations

### Transitions
```css
/* Standard duration */
transition-all duration-200

/* Hover effects */
hover:scale-105 transition-transform

/* Fade in */
animate-fade-in

/* Slide in */
animate-slide-in
```

### Micro-interactions
```tsx
// Button click
<button className="
  active:scale-95 
  transition-transform
">
  Click me
</button>

// Like animation
<button className="
  hover:scale-110 
  active:scale-95 
  transition-transform
">
  ❤️
</button>
```

---

## 📱 Mobile App (React Native)

### Native Components
Use React Native equivalents:
```tsx
// View instead of div
<View style={styles.container}>

// Text instead of p
<Text style={styles.text}>

// TouchableOpacity instead of button
<TouchableOpacity onPress={handlePress}>
```

### NativeWind (Tailwind for RN)
```tsx
<View className="flex-1 bg-white p-4">
  <Text className="text-lg font-bold text-gray-900">
    Hello World
  </Text>
</View>
```

---

## 🎨 Icon System

### Lucide React Icons
```tsx
import { 
  Home, 
  User, 
  MessageCircle, 
  Bell, 
  Settings 
} from 'lucide-react';

<Home className="w-5 h-5 text-gray-600" />
```

### Common Icons
- **Navigation:** Home, Search, Bell, Settings
- **Social:** Heart, MessageCircle, Share2, Bookmark
- **Actions:** Plus, Edit, Trash2, Check, X
- **Status:** CheckCircle, AlertCircle, Info, XCircle

---

## 📋 Component Checklist

When creating components, ensure:
- [ ] Follows color palette
- [ ] Uses proper spacing scale
- [ ] Has hover/focus states
- [ ] Is keyboard accessible
- [ ] Has loading state
- [ ] Has error state
- [ ] Is responsive
- [ ] Uses consistent typography
- [ ] Has proper ARIA labels
- [ ] Follows naming conventions

---

## 🔍 Design Resources

### Figma Files
- (Create Figma mockups based on this design system)

### References
- **shadcn/ui:** https://ui.shadcn.com
- **Tailwind CSS:** https://tailwindcss.com
- **Lucide Icons:** https://lucide.dev

---

**Document Status:** Ready for Implementation  
**Last Updated:** February 10, 2026  
**Theme:** Claude.ai-inspired design system  
**Note:** Using Claude's warm, professional aesthetic with copper (#cc7722) primary and purple (#a855f7) accent colors
