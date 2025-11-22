# Vite React TypeScript PWA

A modern web development stack featuring Vite, React, TypeScript, Tailwind CSS, PWA capabilities, and comprehensive development tooling.

## 🚀 Features

- ⚡ **Vite** - Fast build tool with HMR
- ⚛️ **React 18** - Modern React with hooks
- 🔷 **TypeScript** - Type-safe development
- 🎨 **Tailwind CSS** - Utility-first CSS framework
- 📱 **PWA** - Progressive Web App with service worker
- 🎭 **Framer Motion** - Smooth animations
- 🔥 **Firebase** - Backend services ready
- 🔍 **ESLint** - Code linting with TypeScript rules
- 💄 **Prettier** - Code formatting
- 🪝 **Husky** - Git hooks for code quality

## 🛠️ Tech Stack

- **Build Tool**: Vite 5.0
- **Framework**: React 18 with TypeScript
- **Styling**: Tailwind CSS 3.3 with PostCSS
- **Animations**: Framer Motion 10
- **PWA**: vite-plugin-pwa with Workbox
- **Backend**: Firebase SDK 10
- **Code Quality**: ESLint, Prettier, Husky

## 📦 Installation

```bash
# Clone the repository
git clone <repository-url>
cd vite-react-ts-pwa

# Install dependencies
npm install

# Start development server
npm run dev
```

## 🚀 Available Scripts

### Development
- `npm run dev` - Start development server on localhost:5173
- `npm run build` - Build for production
- `npm run preview` - Preview production build locally

### Code Quality
- `npm run lint` - Run ESLint checks
- `npm run lint:fix` - Fix ESLint issues automatically
- `npm run format` - Format code with Prettier
- `npm run format:check` - Check code formatting

### Git Hooks
- `npm run prepare` - Set up Husky git hooks

## 🔧 Environment Variables

Create a `.env.local` file in the root directory for Firebase configuration:

```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

## 📱 PWA Features

This application includes PWA capabilities:

- **Service Worker**: Automatic caching and offline support
- **Web App Manifest**: Installable on mobile devices
- **Offline Fallback**: Basic offline functionality
- **Cache Strategy**: Optimized caching for fonts and assets

## 🎨 Tailwind CSS Usage

The project is configured with Tailwind CSS. Example usage:

```tsx
<div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
  <h1 className="text-4xl font-bold text-gray-800">Hello World</h1>
</div>
```

## 🎭 Framer Motion Examples

Add smooth animations to your components:

```tsx
import { motion } from 'framer-motion';

<motion.div
  initial={{ opacity: 0, y: -20 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.5 }}
>
  Animated content
</motion.div>
```

## 🔥 Firebase Integration

Firebase SDK is pre-installed and ready to use:

```tsx
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

const app = initializeApp({
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
});

const auth = getAuth(app);
```

## 📋 Code Quality Standards

This project enforces code quality through:

### ESLint Rules
- TypeScript and React recommended rules
- No unused variables
- No explicit `any` types (warning)
- React refresh only exports components

### Prettier Configuration
- 2-space indentation
- Single quotes
- Trailing commas (ES5)
- 80-character line width

### Git Hooks
- Pre-commit: Runs lint-staged to format and lint changed files
- Ensures code quality before commits

## 🏗️ Project Structure

```
vite-react-ts-pwa/
├── public/                 # Static assets
├── src/
│   ├── App.tsx            # Main application component
│   ├── App.css            # Additional styles
│   ├── index.css          # Tailwind imports
│   └── main.tsx           # Application entry point
├── .eslintrc.cjs          # ESLint configuration
├── .prettierrc            # Prettier configuration
├── .gitignore             # Git ignore rules
├── index.html             # HTML template
├── package.json           # Dependencies and scripts
├── postcss.config.js      # PostCSS configuration
├── tailwind.config.js     # Tailwind configuration
├── tsconfig.json          # TypeScript configuration
├── tsconfig.node.json     # Node TypeScript config
└── vite.config.ts         # Vite configuration
```

## 🚀 Deployment

### Build for Production

```bash
npm run build
```

The build output will be in the `dist` directory and includes:

- Optimized JavaScript and CSS
- PWA manifest and service worker
- Asset optimization and caching

### Environment-Specific Builds

The project supports environment variables prefixed with `VITE_` for client-side configuration.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Make your changes
4. Run linting and formatting: `npm run lint:fix && npm run format`
5. Commit your changes: `git commit -m 'Add amazing feature'`
6. Push to the branch: `git push origin feature/amazing-feature`
7. Open a pull request

## 📄 License

This project is licensed under the MIT License.

## 🔗 Resources

- [Vite Documentation](https://vitejs.dev/)
- [React Documentation](https://react.dev/)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [Framer Motion Documentation](https://www.framer.com/motion/)
- [Firebase Documentation](https://firebase.google.com/docs)
- [PWA Documentation](https://web.dev/progressive-web-apps/)