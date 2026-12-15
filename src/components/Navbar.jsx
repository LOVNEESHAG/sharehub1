import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Plus,
  Menu,
  X,
  LogOut,
  User,
  Compass,
  MessageSquare,
  LayoutDashboard,
  Clock,
  Share2,
} from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navLinkClass = ({ isActive }) =>
    `inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-xl transition-all duration-200 ${
      isActive
        ? 'text-brown-dark bg-white shadow-subtle border border-beige-light'
        : 'text-brown-muted hover:text-brown-dark hover:bg-white/80'
    }`;

  const mobileNavLinkClass = ({ isActive }) =>
    `flex items-center gap-2.5 px-4 py-3 text-sm font-semibold rounded-xl transition-colors ${
      isActive
        ? 'text-brown-dark bg-beige-50 border border-beige-light'
        : 'text-brown-muted hover:text-brown-dark hover:bg-beige-50/70'
    }`;

  return (
    <header className="sticky top-0 z-40 w-full bg-[#F5F0E8]/95 backdrop-blur-md border-b border-beige-light">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 h-20 flex items-center justify-between">
        
        {/* Application Logo & Icon */}
        <Link to="/" className="flex items-center gap-3 group shrink-0">
          <div className="w-10 h-10 rounded-xl bg-brown-rich text-white flex items-center justify-center shadow-subtle group-hover:scale-105 transition-transform border border-brown-hover">
            <Share2 className="w-5 h-5 text-white" />
          </div>
          <div className="flex flex-col">
            <span className="font-display font-extrabold text-xl text-brown-dark tracking-tight leading-none">
              Share<span className="text-brown-rich font-serif italic font-normal">Hub</span>
            </span>
            <span className="text-[10px] uppercase font-bold tracking-widest text-brown-muted mt-0.5">
              Community Sharing
            </span>
          </div>
        </Link>

        {/* Centered Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-1.5 p-1.5 bg-beige-light/50 rounded-2xl border border-beige-light/80">
          <NavLink to="/browse" className={navLinkClass}>
            <Compass className="w-4 h-4 text-brown-rich" />
            <span>Browse Catalog</span>
          </NavLink>
          
          <NavLink to="/needs" className={navLinkClass}>
            <MessageSquare className="w-4 h-4 text-brown-rich" />
            <span>Needs Board</span>
          </NavLink>

          {user && user.is_verified === 1 && (
            <>
              <NavLink to="/dashboard" className={navLinkClass}>
                <LayoutDashboard className="w-4 h-4 text-brown-rich" />
                <span>Dashboard</span>
              </NavLink>
              <NavLink to="/history" className={navLinkClass}>
                <Clock className="w-4 h-4 text-brown-rich" />
                <span>History</span>
              </NavLink>
            </>
          )}
        </nav>

        {/* Right Actions */}
        <div className="hidden md:flex items-center gap-3 shrink-0">
          {user ? (
            <div className="flex items-center gap-3">
              <Link
                to="/items/new"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-brown-rich hover:bg-brown-hover transition-all duration-200 shadow-subtle hover:shadow-card hover:-translate-y-0.5"
              >
                <Plus className="w-4 h-4" />
                <span>Share an Item</span>
              </Link>

              <div className="h-5 w-px bg-beige-light" />

              <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-white border border-beige-light shadow-subtle">
                <div className="w-7 h-7 rounded-full bg-beige-warm text-brown-dark flex items-center justify-center font-bold text-xs border border-beige-light">
                  {user.name?.charAt(0) || 'U'}
                </div>
                <span className="text-xs text-brown-dark font-semibold max-w-[120px] truncate">
                  {user.name || user.email?.split('@')[0]}
                </span>
                <button
                  onClick={handleLogout}
                  className="p-1 text-brown-muted hover:text-brown-dark transition-colors ml-1"
                  title="Sign out"
                  aria-label="Sign out"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link
                to="/login"
                className="px-4 py-2 text-xs font-bold text-brown-dark hover:text-brown-rich transition-colors"
              >
                Sign in
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-brown-rich hover:bg-brown-hover transition-all duration-200 shadow-subtle hover:shadow-card hover:-translate-y-0.5"
              >
                <span>Join Community</span>
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Menu Button */}
        <div className="md:hidden flex items-center">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-brown-dark hover:bg-white rounded-xl transition-colors border border-beige-light"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-beige-light bg-white px-6 py-5 space-y-2.5 animate-in fade-in duration-150 shadow-card">
          <NavLink
            to="/browse"
            onClick={() => setMobileMenuOpen(false)}
            className={mobileNavLinkClass}
          >
            <Compass className="w-4 h-4 text-brown-rich" />
            <span>Browse Catalog</span>
          </NavLink>
          <NavLink
            to="/needs"
            onClick={() => setMobileMenuOpen(false)}
            className={mobileNavLinkClass}
          >
            <MessageSquare className="w-4 h-4 text-brown-rich" />
            <span>Needs Board</span>
          </NavLink>

          {user && user.is_verified === 1 && (
            <>
              <NavLink
                to="/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className={mobileNavLinkClass}
              >
                <LayoutDashboard className="w-4 h-4 text-brown-rich" />
                <span>Dashboard</span>
              </NavLink>
              <NavLink
                to="/history"
                onClick={() => setMobileMenuOpen(false)}
                className={mobileNavLinkClass}
              >
                <Clock className="w-4 h-4 text-brown-rich" />
                <span>History</span>
              </NavLink>
            </>
          )}

          <div className="pt-4 border-t border-beige-light flex flex-col gap-2.5">
            {user ? (
              <>
                <Link
                  to="/items/new"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-3 rounded-xl text-xs font-bold text-white bg-brown-rich shadow-subtle"
                >
                  Share an Item
                </Link>
                <button
                  onClick={() => {
                    handleLogout();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full text-center py-2.5 text-xs font-semibold text-brown-muted hover:text-brown-dark"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-3 text-xs font-bold text-brown-dark bg-beige-warm rounded-xl border border-beige-light"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-3 text-xs font-bold text-white bg-brown-rich rounded-xl shadow-subtle"
                >
                  Join Community
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
