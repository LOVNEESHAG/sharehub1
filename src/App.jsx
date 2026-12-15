import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import { ShieldCheck, HeartHandshake, Leaf, ArrowUpRight, Share2 } from 'lucide-react';

const Placeholder = ({ name }) => (
  <div className="flex-1 flex items-center justify-center py-24">
    <p className="text-brown-muted text-sm">{name} is loading...</p>
  </div>
);

const Home = React.lazy(() => import('./pages/Home').catch(() => ({ default: () => <Placeholder name="Home" /> })));
const Login = React.lazy(() => import('./pages/Login').catch(() => ({ default: () => <Placeholder name="Login" /> })));
const Register = React.lazy(() => import('./pages/Register').catch(() => ({ default: () => <Placeholder name="Register" /> })));
const Verify = React.lazy(() => import('./pages/Verify').catch(() => ({ default: () => <Placeholder name="Verify" /> })));
const Browse = React.lazy(() => import('./pages/Browse').catch(() => ({ default: () => <Placeholder name="Browse" /> })));
const NewItem = React.lazy(() => import('./pages/NewItem').catch(() => ({ default: () => <Placeholder name="NewItem" /> })));
const ItemDetail = React.lazy(() => import('./pages/ItemDetail').catch(() => ({ default: () => <Placeholder name="ItemDetail" /> })));
const Dashboard = React.lazy(() => import('./pages/Dashboard').catch(() => ({ default: () => <Placeholder name="Dashboard" /> })));
const NeedsBoard = React.lazy(() => import('./pages/NeedsBoard').catch(() => ({ default: () => <Placeholder name="NeedsBoard" /> })));
const NeedDetail = React.lazy(() => import('./pages/NeedDetail').catch(() => ({ default: () => <Placeholder name="NeedDetail" /> })));
const History = React.lazy(() => import('./pages/History').catch(() => ({ default: () => <Placeholder name="History" /> })));

// ─── Toast Context ───────────────────────────────────────────────────────────
const ToastContext = createContext(null);

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}

function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = 'info') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <ToastContainer toasts={toasts} removeToast={removeToast} />
    </ToastContext.Provider>
  );
}

function ToastContainer({ toasts, removeToast }) {
  return (
    <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-2.5 max-w-sm">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onDismiss={() => removeToast(toast.id)} />
      ))}
    </div>
  );
}

function ToastItem({ toast, onDismiss }) {
  useEffect(() => {
    const timer = setTimeout(onDismiss, 3500);
    return () => clearTimeout(timer);
  }, [onDismiss]);

  return (
    <div
      className="bg-white border border-beige-light text-brown-dark px-4 py-3 rounded-2xl shadow-card flex items-center gap-3 animate-in fade-in slide-in-from-bottom-2 duration-200"
      role="alert"
    >
      <span className="w-2.5 h-2.5 rounded-full bg-brown-rich shrink-0" />
      <p className="flex-1 text-xs font-medium leading-relaxed">{toast.message}</p>
      <button
        onClick={onDismiss}
        className="text-brown-muted hover:text-brown-dark transition-colors text-base leading-none p-1"
        aria-label="Dismiss"
      >
        ×
      </button>
    </div>
  );
}

function PageSpinner() {
  return (
    <div className="flex-1 flex items-center justify-center py-28">
      <div className="animate-spin rounded-full h-8 w-8 border-2 border-beige-light border-t-brown-rich" />
    </div>
  );
}

// ─── App ─────────────────────────────────────────────────────────────────────
export default function App() {
  return (
    <ToastProvider>
      <div className="flex flex-col min-h-screen bg-beige-warm text-brown-dark font-sans selection:bg-beige-light selection:text-brown-dark">
        <Navbar />

        <main className="flex-1">
          <React.Suspense fallback={<PageSpinner />}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/verify" element={<Verify />} />
              <Route path="/browse" element={<Browse />} />
              <Route
                path="/items/new"
                element={
                  <ProtectedRoute requireVerified>
                    <NewItem />
                  </ProtectedRoute>
                }
              />
              <Route path="/items/:id" element={<ItemDetail />} />
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute requireVerified>
                    <Dashboard />
                  </ProtectedRoute>
                }
              />
              <Route path="/needs" element={<NeedsBoard />} />
              <Route path="/needs/:id" element={<NeedDetail />} />
              <Route
                path="/history"
                element={
                  <ProtectedRoute requireVerified>
                    <History />
                  </ProtectedRoute>
                }
              />
            </Routes>
          </React.Suspense>
        </main>

        {/* Modern, Human-Centered Centered Footer */}
        <footer className="border-t border-beige-light bg-[#FAF8F5] pt-16 pb-12 mt-20">
          <div className="max-w-7xl mx-auto px-6 sm:px-8 space-y-12">
            
            <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
              
              {/* Brand Statement */}
              <div className="md:col-span-5 space-y-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-brown-rich text-white flex items-center justify-center shadow-subtle border border-brown-hover">
                    <Share2 className="w-4 h-4 text-white" />
                  </div>
                  <span className="font-display font-bold text-lg text-brown-dark tracking-tight">
                    Share<span className="text-brown-rich font-serif italic">Hub</span>
                  </span>
                </div>
                <p className="text-xs text-brown-muted leading-relaxed max-w-sm">
                  A hyper-local sharing platform connecting verified neighbors to borrow tools, textbooks, camping gear, and appliances with condition-verified peace of mind.
                </p>
                <div className="flex items-center gap-4 text-xs font-medium text-brown-dark pt-1">
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-brown-rich" /> Verified Neighbors
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Leaf className="w-4 h-4 text-brown-rich" /> Zero Waste
                  </span>
                </div>
              </div>

              {/* Quick Links */}
              <div className="md:col-span-2 space-y-3">
                <span className="text-xs font-bold uppercase tracking-wider text-brown-dark block">
                  Explore
                </span>
                <ul className="space-y-2 text-xs text-brown-muted">
                  <li><Link to="/browse?category=tools" className="hover:text-brown-dark transition-colors">Tools & Hardware</Link></li>
                  <li><Link to="/browse?category=books" className="hover:text-brown-dark transition-colors">Books & Literature</Link></li>
                  <li><Link to="/browse?category=electronics" className="hover:text-brown-dark transition-colors">Electronics & Audio</Link></li>
                  <li><Link to="/browse?category=sports" className="hover:text-brown-dark transition-colors">Outdoor & Sports</Link></li>
                </ul>
              </div>

              {/* Community */}
              <div className="md:col-span-2 space-y-3">
                <span className="text-xs font-bold uppercase tracking-wider text-brown-dark block">
                  Community
                </span>
                <ul className="space-y-2 text-xs text-brown-muted">
                  <li><Link to="/needs" className="hover:text-brown-dark transition-colors">Community Needs Board</Link></li>
                  <li><Link to="/items/new" className="hover:text-brown-dark transition-colors">Share an Item</Link></li>
                  <li><Link to="/browse" className="hover:text-brown-dark transition-colors">Neighborhood Catalog</Link></li>
                  <li><Link to="/history" className="hover:text-brown-dark transition-colors">Audit & Verification</Link></li>
                </ul>
              </div>

              {/* Trust & Safety Box */}
              <div className="md:col-span-3 p-5 rounded-2xl bg-white border border-beige-light space-y-2.5 shadow-subtle">
                <span className="text-xs font-bold text-brown-dark flex items-center gap-1.5">
                  <HeartHandshake className="w-4 h-4 text-brown-rich" />
                  <span>Trust Guarantee</span>
                </span>
                <p className="text-[11px] text-brown-muted leading-relaxed">
                  Every loan is backed by mandatory joint condition audits at handover and direct return settlement to safeguard shared equipment.
                </p>
              </div>

            </div>

            {/* Bottom Credits */}
            <div className="pt-8 border-t border-beige-light flex flex-col sm:flex-row items-center justify-between text-xs text-brown-muted gap-4">
              <p>© {new Date().getFullYear()} ShareHub. Borrow lightly. Share generously.</p>
              <div className="flex items-center gap-6">
                <span>Direct Local Settlement</span>
                <span>•</span>
                <span>Open Community Library</span>
              </div>
            </div>

          </div>
        </footer>
      </div>
    </ToastProvider>
  );
}
