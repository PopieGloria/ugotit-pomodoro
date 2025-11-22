#!/bin/bash

# Setup script for Vite React TypeScript PWA
echo "🚀 Setting up Vite React TypeScript PWA..."

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Set up git hooks
echo "🪝 Setting up git hooks..."
npm run prepare

# Create .env.local from example if it doesn't exist
if [ ! -f .env.local ]; then
  echo "📝 Creating .env.local from template..."
  cp .env.example .env.local
  echo "⚠️  Please update .env.local with your Firebase configuration"
fi

# Make pre-commit hook executable
chmod +x .husky/pre-commit

echo "✅ Setup complete!"
echo ""
echo "🎯 Next steps:"
echo "1. Update .env.local with your Firebase configuration"
echo "2. Run 'npm run dev' to start the development server"
echo "3. Open http://localhost:5173 in your browser"
echo ""
echo "📚 Available commands:"
echo "  npm run dev        - Start development server"
echo "  npm run build      - Build for production"
echo "  npm run test       - Run tests"
echo "  npm run lint       - Run ESLint"
echo "  npm run format     - Format code with Prettier"
echo "  npm run preview    - Preview production build"