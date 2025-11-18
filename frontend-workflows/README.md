# Frontend Workflows - Nigerian Healthcare RCM

React components and workflows for the Nigerian Healthcare Revenue Cycle Management Platform.

## 📋 Overview

This directory contains production-ready React components built with TypeScript and styled using Tailwind CSS. All components are mobile-responsive and follow modern UI/UX best practices.

## 🎨 Components

### EligibilityCheckerForm

A modern, mobile-responsive form for checking patient insurance eligibility in real-time.

**Features:**
- ✅ Two input fields: Patient Policy Number & Provider NPI (TIN)
- ✅ Real-time field validation with error messages
- ✅ Disabled button state when form is invalid
- ✅ Loading state with spinner animation
- ✅ Beautiful gradient header with icons
- ✅ Helper text for each field
- ✅ Fully mobile-responsive
- ✅ Accessible (ARIA labels, keyboard navigation)

**Props:**
```typescript
interface EligibilityCheckerFormProps {
  onSubmit?: (data: EligibilityFormData) => void;
  isLoading?: boolean;
}
```

**Usage:**
```tsx
import EligibilityCheckerForm from './components/EligibilityCheckerForm';

function App() {
  const handleSubmit = (data) => {
    console.log('Checking eligibility:', data);
    // Make API call here
  };

  return (
    <EligibilityCheckerForm 
      onSubmit={handleSubmit}
      isLoading={false}
    />
  );
}
```

### EligibilityCheckerDemo

Complete demo/example showing how to integrate the Eligibility Checker with API calls and display results.

**Features:**
- ✅ Full page layout with responsive grid
- ✅ Loading, error, and success states
- ✅ Results display with patient details
- ✅ Mock API integration example
- ✅ Beautiful gradient background

## 🚀 Getting Started

### 1. Install Dependencies

```bash
cd frontend-workflows
npm install
```

### 2. Run Development Server

```bash
npm run dev
```

### 3. Build for Production

```bash
npm run build
```

## 🎨 Styling with Tailwind CSS

All components use Tailwind CSS utility classes for styling.

### Custom Colors

Nigerian-themed green color palette:
```javascript
'naija-green': {
  50: '#f0fdf4',
  100: '#dcfce7',
  ...
  900: '#14532d',
}
```

### Responsive Design

All components are mobile-first and responsive:
- **Mobile**: Full width, stacked layout
- **Tablet (md)**: 2-column grid
- **Desktop**: Optimized spacing

## 📝 Field Validation

### Patient Policy Number
- **Format**: 1-15 alphanumeric characters
- **Regex**: `/^[A-Z0-9]{1,15}$/i`
- **Example**: `POL123XYZ456`

### Provider NPI (TIN)
- **Format**: Exactly 11 digits
- **Regex**: `/^\d{11}$/`
- **Example**: `12345678901`

## 🎯 Component States

### 1. Initial State
- Empty form
- Disabled button
- Helper text visible

### 2. Filling State
- Real-time validation
- Error messages on blur
- Button enables when valid

### 3. Loading State
- Spinning loader
- "Checking..." text
- Disabled button

### 4. Success State (Demo)
- Green success banner
- Patient details displayed
- "Check Another Patient" button

### 5. Error State (Demo)
- Red error banner
- Error message
- "Try again" button

## 🏗️ Project Structure

```
frontend-workflows/
├── src/
│   ├── components/
│   │   ├── EligibilityCheckerForm.tsx    # Main form component
│   │   └── EligibilityCheckerDemo.tsx    # Complete demo/example
│   ├── types/
│   │   └── index.ts                      # TypeScript type definitions
│   └── styles/
│       └── index.css                     # Global styles + Tailwind imports
├── package.json                          # Dependencies
├── tailwind.config.js                    # Tailwind configuration
├── tsconfig.json                         # TypeScript configuration
└── README.md                             # This file
```

## 🔧 Configuration Files

### Tailwind CSS (`tailwind.config.js`)
- Custom colors (naija-green palette)
- Custom animations
- Content paths configured

### TypeScript (`tsconfig.json`)
- Strict mode enabled
- React JSX support
- Modern ES target

### Vite (`vite.config.ts`)
- Fast development server
- Hot module replacement
- Optimized builds

## 💡 Usage Examples

### Basic Integration

```tsx
import { useState } from 'react';
import EligibilityCheckerForm from './components/EligibilityCheckerForm';

function MyApp() {
  const [loading, setLoading] = useState(false);

  const handleCheck = async (data) => {
    setLoading(true);
    try {
      const response = await fetch('/api/eligibility/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      const result = await response.json();
      console.log(result);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <Eligibility CheckerForm
        onSubmit={handleCheck}
        isLoading={loading}
      />
    </div>
  );
}
```

### With Custom Styling

```tsx
<div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-8">
  <EligibilityCheckerForm
    onSubmit={handleSubmit}
    isLoading={false}
  />
</div>
```

## 🎨 Customization

### Changing Colors

Edit `tailwind.config.js`:
```javascript
theme: {
  extend: {
    colors: {
      primary: '#your-color',
    },
  },
}
```

### Modifying Validation

Edit validation logic in `EligibilityCheckerForm.tsx`:
```typescript
const validateField = (fieldName: keyof EligibilityFormData) => {
  // Your custom validation logic
};
```

## 📱 Mobile Responsiveness

All components are optimized for mobile devices:

- **Touch-friendly** input fields (44px minimum height)
- **Large text** for readability
- **Adequate spacing** between interactive elements
- **Responsive layout** adapts to screen size
- **Optimized performance** for mobile browsers

## 🔍 Browser Support

- Chrome/Edge (latest 2 versions)
- Firefox (latest 2 versions)
- Safari (latest 2 versions)
- Mobile browsers (iOS Safari, Chrome Mobile)

## 🧪 Testing

```bash
# Run linter
npm run lint

# Format code
npm run format
```

## 📦 Building for Production

```bash
npm run build
```

Output will be in the `dist/` directory.

## 🚀 Deployment

The built components can be:
1. Integrated into existing React applications
2. Deployed as standalone pages
3. Embedded in other frameworks

## 🤝 Contributing

When adding new components:
1. Follow the existing naming conventions
2. Include TypeScript interfaces
3. Add validation where appropriate
4. Ensure mobile responsiveness
5. Document props and usage

## 📄 License

TBD

---

**Version:** 1.0.0  
**Last Updated:** January 18, 2025  
**Framework:** React 18 + TypeScript + Tailwind CSS
