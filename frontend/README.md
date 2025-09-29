# Food Donation & NGO Connect Platform - Frontend

## 🎯 Overview
A React-based frontend for connecting food donors with NGOs who collect leftover food and distribute it to those in need.

## 🛠️ Tech Stack
- **React 18** with Vite
- **TailwindCSS** for styling
- **Framer Motion** for animations
- **React Leaflet** for interactive maps
- **react-three-fiber** (ready for 3D elements)

## 🚀 Features Implemented

### ✅ Donor Food Submission Form
- **Responsive Design**: Mobile-first, works on all screen sizes
- **Food Type Selection**: Dropdown with Vegetarian, Non-Vegetarian, Vegan, Mixed options
- **Quantity Input**: Number input with validation (1-500 servings)
- **Expiry Date & Time**: DateTime picker with future date validation
- **Pickup Address**: Textarea with detailed address input
- **Food Description**: Optional textarea for additional details
- **Interactive Map**: React Leaflet integration for location selection
- **Real-time Validation**: Client-side validation with error messages
- **Accessibility Features**: ARIA labels, keyboard navigation, screen reader support
- **Smooth Animations**: Framer Motion for form entrance and interactions

### 🗺️ Map Integration
- **Interactive Location Selection**: Click to select pickup location
- **Current Location Detection**: Button to use user's current location
- **Nearby NGO Display**: Shows partner NGOs on the map
- **Responsive Map**: Works well on all devices

### ✨ UX Features
- **Success Toast**: Animated notification on form submission
- **Loading States**: Button loading animation during submission
- **Error Handling**: Real-time validation with helpful error messages
- **Smooth Transitions**: Framer Motion animations throughout
- **Premium Design**: Glass effects, gradients, and modern styling

## 📁 Project Structure
```
frontend/
├── src/
│   ├── components/
│   │   ├── DonorForm.jsx      # Main donation form component
│   │   └── MapSelector.jsx    # Interactive map component
│   ├── utils/
│   │   └── validation.js      # Form validation utilities
│   ├── App.jsx               # Main app component
│   ├── index.css             # Tailwind CSS and custom styles
│   └── main.jsx              # App entry point
├── index.html
├── package.json
├── tailwind.config.js
├── postcss.config.js
└── vite.config.js
```

## 🏃‍♂️ Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation
1. Navigate to the frontend directory:
   ```bash
   cd "frontend"
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open your browser and visit: `http://localhost:5173`

## 🎨 Design Features

### Color Scheme
- **Primary**: Green tones for food/environmental theme
- **Secondary**: Blue accents for trust and reliability
- **Neutral**: Gray scale for text and backgrounds

### Animations
- **Form Entrance**: Slide-up animation with stagger effect
- **Button Interactions**: Hover and tap animations
- **Success Toast**: Smooth fade-in notification
- **Loading States**: Spinner animation during submission

### Accessibility
- **ARIA Labels**: Comprehensive labeling for screen readers
- **Keyboard Navigation**: Full keyboard support
- **Error Announcements**: Validation errors announced to screen readers
- **Skip Links**: Navigation shortcuts for assistive technology
- **High Contrast**: Clear visual hierarchy and color contrast

## 🔧 Form Validation
- **Required Fields**: Food type, quantity, expiry date, pickup address, location
- **Data Validation**: 
  - Quantity: 1-500 servings
  - Expiry: Must be future date, max 30 days ahead
  - Address: Minimum 10 characters, max 200 characters
  - Description: Optional, max 300 characters
- **Real-time Feedback**: Validation on blur and form submission
- **Error Focus**: Automatic focus on first error field

## 🗺️ Map Features
- **OpenStreetMap Integration**: Free, open-source mapping
- **Location Selection**: Click anywhere to set pickup location
- **Current Location**: GPS-based location detection
- **NGO Partners**: Visual markers showing nearby NGO locations
- **Responsive Design**: Optimized for mobile and desktop

## 📱 Responsive Design
- **Mobile First**: Optimized for mobile devices
- **Tablet Support**: Adaptive layout for medium screens
- **Desktop Enhancement**: Full-featured experience on large screens
- **Touch Friendly**: Large touch targets and smooth interactions

## 🚀 Next Steps (Future Development)
1. **Backend Integration**: Connect to actual API endpoints
2. **Donor Dashboard**: View donation history and impact stats
3. **Badge System**: Bronze/Silver/Gold donor recognition
4. **Real-time Notifications**: Push notifications for pickup updates
5. **3D Background Elements**: Subtle floating shapes using react-three-fiber
6. **NGO Dashboard**: Separate interface for NGO users
7. **Real-time Chat**: Communication between donors and NGOs
8. **Analytics Dashboard**: Impact tracking and reporting

## 🎯 Current Status
✅ **Phase 1 Complete**: Donor Food Submission Form
- Fully functional donation form
- Interactive map integration
- Complete validation system
- Accessibility compliance
- Premium UX with animations

**Ready for**: Backend integration and additional features

## 🤝 Contributing
This project follows a modular approach. Each component is self-contained and well-documented for easy maintenance and enhancement.

## 📄 License
This project is part of a food donation platform aimed at reducing food waste and helping communities in need.+ Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
