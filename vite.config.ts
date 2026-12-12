import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * LLM keys are read WITHOUT the VITE_ prefix so they are never inlined into
 * the client bundle. In dev, requests to /api/groq and /api/gemini go through
 * this proxy, which attaches the key server-side.
 *
 * In production the same /api/* calls go to the Netlify functions in
 * netlify/functions. Without keys the mascot simply "sleeps" for LLM features
 * while every scene and every curated fact keeps working.
 */
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const server = {
    // lets the voice engine use several CPU threads (SharedArrayBuffer); credentialless keeps Wikipedia images working
    headers: { 'Cross-Origin-Opener-Policy': 'same-origin', 'Cross-Origin-Embedder-Policy': 'credentialless' },
    proxy: {
      '/api/groq': {
        target: 'https://api.groq.com',
        changeOrigin: true,
        rewrite: (p: string) => p.replace(/^\/api\/groq/, '/openai/v1'),
        headers: env.GROQ_API_KEY ? { Authorization: `Bearer ${env.GROQ_API_KEY}` } : {},
      },
      '/api/gemini': {
        target: 'https://generativelanguage.googleapis.com',
        changeOrigin: true,
        rewrite: (p: string) => p.replace(/^\/api\/gemini/, '/v1beta'),
        headers: env.GEMINI_API_KEY ? { 'x-goog-api-key': env.GEMINI_API_KEY } : {},
      },
    },
  };
  return {
    base: './', // relative asset paths: the build also works from file://
    plugins: [react()],
    // the voice and listening engines run in workers; declare them so the dev server does not rebuild mid-session
    optimizeDeps: { include: ['onnxruntime-web'], exclude: ['@huggingface/transformers'] },
    worker: { format: 'es' },
    server,
    // `vite preview` serves the production build the way Netlify does
    preview: server,
    define: {
      // Only booleans leak to the client, never the keys themselves.
      __HAS_GROQ__: JSON.stringify(Boolean(env.GROQ_API_KEY)),
      __HAS_GEMINI__: JSON.stringify(Boolean(env.GEMINI_API_KEY)),
    },
    build: {
      target: 'es2022',
      chunkSizeWarningLimit: 1200,
      rollupOptions: {
        output: {
          manualChunks(id: string) {
            if (id.includes('node_modules/three/')) return 'three';
            if (id.includes('@react-three')) return 'r3f';
          },
        },
      },
    },
  };
});
