// ============================================================================
// Vite configuration
// ----------------------------------------------------------------------------
// Vite is the build tool that bundles our React code for production.
// The @vitejs/plugin-react plugin enables React's JSX syntax and fast refresh
// during development.
// ============================================================================

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
});
