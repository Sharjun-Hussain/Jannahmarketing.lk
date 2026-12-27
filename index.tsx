import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

const rootElement = document.getElementById('root');
if (!rootElement) {
    throw new Error("Could not find root element to mount to");
}

import { HelmetProvider } from 'react-helmet-async';
import { enterLang } from './lib/lang';

enterLang();

// A refresh starts at the top, instead of the browser jumping down before the page is there
window.history.scrollRestoration = 'manual';

const root = ReactDOM.createRoot(rootElement);
root.render(
    <React.StrictMode>
        <HelmetProvider>
            <App />
        </HelmetProvider>
    </React.StrictMode>
);
