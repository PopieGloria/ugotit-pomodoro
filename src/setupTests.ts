// Jest setup for browser-like APIs shared across unit tests.
// Maintaining UTC across date utilities keeps timer math deterministic.
process.env.TZ = 'UTC'
