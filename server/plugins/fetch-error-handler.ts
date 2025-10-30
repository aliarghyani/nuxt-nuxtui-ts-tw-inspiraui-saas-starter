// Suppress harmless "Premature close" errors from DevTools fetch handlers
// These occur during development when connections close during hot reload
export default defineNitroPlugin((nitroApp) => {
  // Intercept error logging before it reaches console
  const originalError = console.error.bind(console)
  
  // Override console.error globally to filter premature close errors
  if (typeof process !== 'undefined' && process.env.NODE_ENV === 'development') {
    // @ts-ignore
    globalThis.console.error = (...args: any[]) => {
      const message = args.map(arg => String(arg)).join(' ')
      // Suppress harmless premature close errors
      if (message.includes('Premature close') && 
          (message.includes('Fetch handler error') || message.includes('end-of-stream'))) {
        return // Don't log these harmless errors
      }
      originalError(...args)
    }
  }

  // Hook into Nitro's error handler
  nitroApp.hooks.hook('error', (error, { event }) => {
    const errorMessage = error?.message || String(error) || ''
    if (errorMessage.includes('Premature close') || 
        errorMessage.includes('fetch handler error')) {
      return false // Suppress error logging
    }
  })
})

