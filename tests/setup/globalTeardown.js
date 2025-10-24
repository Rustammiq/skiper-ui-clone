// Global test teardown
export default async function globalTeardown() {
  console.log('🧹 Starting global test teardown...')
  
  // Stop Supabase if needed
  try {
    const { execSync } = require('child_process')
    console.log('🛑 Stopping Supabase...')
    execSync('supabase stop', { stdio: 'inherit' })
  } catch (error) {
    console.log('⚠️ Supabase stop failed or not running')
  }
  
  console.log('✅ Global test teardown complete')
}
