import { render, screen } from '@testing-library/react'
import App from './App'

test('renders Vite React TypeScript PWA title', () => {
  render(<App />)
  const titleElement = screen.getByText(/Vite React TypeScript PWA/i)
  expect(titleElement).toBeInTheDocument()
})

test('renders features list', () => {
  render(<App />)
  const featuresElement = screen.getByText(/Features Included/i)
  expect(featuresElement).toBeInTheDocument()
})

test('renders action buttons', () => {
  render(<App />)
  const getStartedButton = screen.getByText(/Get Started/i)
  const learnMoreButton = screen.getByText(/Learn More/i)
  expect(getStartedButton).toBeInTheDocument()
  expect(learnMoreButton).toBeInTheDocument()
})