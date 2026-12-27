import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode, isSsrBuild }) => {
    const env = loadEnv(mode, '.', '');
    return {
        server: {
            port: 3000,
            host: '0.0.0.0',
        },
        plugins: [react()],
        define: {
            'import.meta.env.VITE_GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY)
        },
        resolve: {
            alias: {
                '@': path.resolve(__dirname, '.'),
            }
        },
        // The page-writing step runs in plain Node, so everything goes in one file
        ssr: { noExternal: true },
        build: {
            copyPublicDir: !isSsrBuild,
            rollupOptions: isSsrBuild ? {} : {
                output: {
                    manualChunks: {
                        'vendor-react': ['react', 'react-dom', 'react-router-dom'],
                        'vendor-framer': ['framer-motion'],
                        'vendor-icons': ['lucide-react'],
                    }
                }
            },
            chunkSizeWarningLimit: 1000
        }
    };
});
