import React from 'react';
import { BrowserRouter as Router } from 'react-router-dom';

import Navbar from './components/Navbar';
import Footer from './components/Footer';
import SmoothScroll from './components/SmoothScroll';
import CartDrawer from './components/CartDrawer';
import { CartProvider } from './context/CartContext';
import { LanguageProvider } from './context/LanguageContext';

import AnimatedRoutes from './components/AnimatedRoutes';

const App: React.FC = () => {
    return (
        <LanguageProvider>
        <CartProvider>
            <Router>
                <SmoothScroll />
                <div className="app min-h-screen flex flex-col overflow-x-clip">
                    <Navbar />
                    <CartDrawer />
                    <main className="grow relative min-h-svh">
                        <AnimatedRoutes />
                    </main>
                    <Footer />
                </div>
            </Router>
        </CartProvider>
        </LanguageProvider>
    );
};

export default App;
