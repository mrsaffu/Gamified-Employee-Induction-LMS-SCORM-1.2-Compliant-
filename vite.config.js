import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  // 🔥 SCORM / LMS ke liye MOST IMPORTANT
  // Ye ensure karta hai ki assets relative path se load ho
  base: './',

  plugins: [react()],

  build: {
    // Build output folder
    outDir: 'dist',

    // Assets folder
    assetsDir: 'assets',

    // Clean build
    emptyOutDir: true,

    rollupOptions: {
      output: {
        // Manual chunking for better performance
        manualChunks: {
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          'animation-vendor': ['framer-motion']
        }
      }
    }
  }
})
