/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { MessageCircle, AlertTriangle, RefreshCw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("Uncaught error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 text-center text-[#1F2933]">
          <div className="max-w-md w-full bg-white rounded-3xl shadow-2xl p-8 border border-red-100">
            <div className="bg-red-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
              <AlertTriangle className="w-10 h-10 text-red-500" />
            </div>
            <h1 className="text-2xl font-bold mb-4">Something went wrong</h1>
            <p className="text-slate-600 mb-8">
              The application encountered an unexpected error. This might be due to missing configuration or a network issue.
            </p>
            <div className="bg-slate-50 rounded-xl p-4 mb-8 text-left overflow-auto max-h-32 border border-slate-100">
              <code className="text-xs text-red-600 font-mono">
                {this.state.error?.message || "Unknown error"}
              </code>
            </div>
            <button 
              onClick={() => window.location.reload()}
              className="w-full bg-[#1F2933] text-white font-bold py-4 rounded-xl hover:bg-black transition-all flex items-center justify-center shadow-lg shadow-gray-200"
            >
              <RefreshCw className="w-5 h-5 mr-2" />
              Refresh Application
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
import { Navigation } from './components/Navigation';
import { Footer } from './components/Footer';
import { QuoteModal } from './components/QuoteModal';
import { HomeView } from './pages/Home';
import { CategoriesIndexView } from './pages/Categories';
import { CategoryDetailView } from './pages/CategoryDetail';
import { AdminSecretDashboard } from './pages/AdminSecretDashboard';

export default function App() {
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isQuoteModalOpen, setIsQuoteModalOpen] = useState(false);
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);
  
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [quotePreselect, setQuotePreselect] = useState({ category: '', product: '' });
  
  const navigate = useNavigate();
  const location = useLocation();

  // Scroll effect
  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => {
      window.removeEventListener('scroll', handleScroll);
    }
  }, []);

  const navigateTo = (view: string, payload: any = null) => {
    if (view === 'categoryDetail' && payload) {
      setSelectedCategory(payload);
      // Let's create a URL friendly slug
      const slug = payload.title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      navigate(`/category/${slug}`, { state: { category: payload }});
    } else if (view === 'categories') {
      navigate('/categories');
    } else if (view === 'home') {
      navigate('/');
    }
    
    window.scrollTo(0, 0);
    setMobileMenuOpen(false);
  };

  const openQuoteModalFor = (categoryTitle: string, productName = '') => {
    setQuotePreselect({ category: categoryTitle, product: productName });
    setIsQuoteModalOpen(true);
  };

  const isHome = location.pathname === '/';
  const isDashboard = location.pathname === '/admin-secret-dashboard';

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-[#F4F6F8] font-body text-[#1F2933] selection:bg-[#F5B800] selection:text-[#1F2933]">
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');
          .font-heading { font-family: 'Outfit', sans-serif; }
          .font-body { font-family: 'Plus Jakarta Sans', sans-serif; }
        `}</style>

        {/* WHATSAPP FLOATING BUTTON */}
        <a href="https://wa.me/01718604464" target="_blank" rel="noopener noreferrer" className="fixed bottom-6 right-6 z-[90] group text-decoration-none">
          <div className="bg-[#25D366] p-4 rounded-full shadow-[0_8px_30px_rgba(37,211,102,0.3)] text-white hover:scale-110 transition-transform relative flex items-center justify-center">
            <MessageCircle className="w-7 h-7" />
            <span className="absolute 0 right-0 flex h-3 w-3"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span><span className="relative inline-flex rounded-full h-3 w-3 bg-white"></span></span>
          </div>
        </a>

        {isHome && (
          <Navigation 
            isScrolled={isScrolled}
            mobileMenuOpen={mobileMenuOpen}
            setMobileMenuOpen={setMobileMenuOpen}
            isAdminLoggedIn={isAdminLoggedIn}
            navigateTo={navigateTo}
            openQuoteModalFor={openQuoteModalFor}
          />
        )}

        <Routes>
          <Route path="/" element={<HomeView navigateTo={navigateTo} openQuoteModalFor={openQuoteModalFor} />} />
          <Route path="/categories" element={<CategoriesIndexView navigateTo={navigateTo} />} />
          <Route path="/category/:slug" element={<CategoryDetailView selectedCategory={selectedCategory} navigateTo={navigateTo} openQuoteModalFor={openQuoteModalFor} />} />
          <Route path="/admin-secret-dashboard" element={<AdminSecretDashboard />} />
        </Routes>

        {isHome && (
          <Footer 
            setIsAdminModalOpen={() => {
              navigate('/admin-secret-dashboard');
            }}
            navigateTo={navigateTo}
            openQuoteModalFor={openQuoteModalFor}
            isAdminLoggedIn={isAdminLoggedIn}
          />
        )}

        <QuoteModal 
          isQuoteModalOpen={isQuoteModalOpen} 
          setIsQuoteModalOpen={setIsQuoteModalOpen} 
          quotePreselect={quotePreselect} 
          setQuotePreselect={setQuotePreselect} 
        />
      </div>
    </ErrorBoundary>
  );
}
