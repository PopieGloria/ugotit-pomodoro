import { motion } from 'framer-motion'
import { Button } from './components'
import './App.css'

function App() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center"
        >
          <h1 className="text-4xl font-bold text-gray-800 mb-4">
            Vite React TypeScript PWA
          </h1>
          <p className="text-lg text-gray-600 mb-8">
            Modern web development stack with Tailwind CSS
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="max-w-md mx-auto bg-white rounded-lg shadow-lg p-6"
        >
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">
            Features Included
          </h2>
          <ul className="space-y-2">
            <li className="flex items-center text-gray-600">
              <span className="w-2 h-2 bg-green-500 rounded-full mr-3"></span>
              Vite + React + TypeScript
            </li>
            <li className="flex items-center text-gray-600">
              <span className="w-2 h-2 bg-green-500 rounded-full mr-3"></span>
              Tailwind CSS with PostCSS
            </li>
            <li className="flex items-center text-gray-600">
              <span className="w-2 h-2 bg-green-500 rounded-full mr-3"></span>
              Framer Motion animations
            </li>
            <li className="flex items-center text-gray-600">
              <span className="w-2 h-2 bg-green-500 rounded-full mr-3"></span>
              Firebase SDK ready
            </li>
            <li className="flex items-center text-gray-600">
              <span className="w-2 h-2 bg-green-500 rounded-full mr-3"></span>
              PWA with service worker
            </li>
            <li className="flex items-center text-gray-600">
              <span className="w-2 h-2 bg-green-500 rounded-full mr-3"></span>
              ESLint + Prettier + Husky
            </li>
          </ul>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="mt-8 text-center"
        >
          <div className="inline-flex gap-4">
            <Button variant="primary">
              Get Started
            </Button>
            <Button variant="secondary">
              Learn More
            </Button>
          </div>
        </motion.div>
      </div>
    </div>
  )
}

export default App