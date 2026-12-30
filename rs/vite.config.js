import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
// './' makes every asset path relative, so any repo subpath works
export default defineConfig({ base: './', plugins: [react()] });
