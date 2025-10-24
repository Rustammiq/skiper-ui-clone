// Global test setup
export default async function globalSetup() {
  console.log('🚀 Starting global test setup...')
  
  // Set up test environment variables
  process.env.NODE_ENV = 'test'
  process.env.NEXT_PUBLIC_SUPABASE_URL = 'http://localhost:54321'
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'test-anon-key'
  
  // Start Supabase if needed
  try {
    const { execSync } = require('child_process')
    console.log('📊 Starting Supabase for tests...')
    execSync('supabase start', { stdio: 'inherit' })
  } catch (error) {
    console.log('⚠️ Supabase already running or not available')
  }
  
  console.log('✅ Global test setup complete')
}
