import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api';
import ItemCard from '../components/ItemCard';
import {
  Search,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  Wrench,
  BookOpen,
  Smartphone,
  Dumbbell,
  UtensilsCrossed,
  Flower2,
  FileCheck2,
  HeartHandshake,
  Leaf,
  Plus,
  Users,
  UserPlus,
} from 'lucide-react';

const CATEGORIES = [
  { id: 'tools', label: 'Tools & Hardware', icon: Wrench, count: '14 items' },
  { id: 'electronics', label: 'Electronics & Audio', icon: Smartphone, count: '18 items' },
  { id: 'books', label: 'Books & Literature', icon: BookOpen, count: '32 items' },
  { id: 'sports', label: 'Sports & Outdoors', icon: Dumbbell, count: '11 items' },
  { id: 'kitchen', label: 'Kitchen Appliances', icon: UtensilsCrossed, count: '9 items' },
  { id: 'garden', label: 'Lawn & Garden', icon: Flower2, count: '8 items' },
];

export default function Home() {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [activeCategory, setActiveCategory] = useState('all');
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    api
      .get('/api/items')
      .then((res) => {
        setItems(res.items || []);
      })
      .catch((err) => console.error('Failed to load items:', err))
      .finally(() => setLoading(false));
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/browse?q=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/browse');
    }
  };

  const filteredItems = items
    .filter((item) => activeCategory === 'all' || item.category === activeCategory)
    .slice(0, 6);

  return (
    <div className="space-y-20 sm:space-y-28 pb-24">
      
      {/* ─── Hero Section: Warm, High-Contrast & Centered ────────────────────── */}
      <section className="pt-12 sm:pt-20 px-6 sm:px-8 max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto space-y-6">
          
          {/* Community Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-beige-light shadow-subtle text-xs font-semibold text-brown-dark">
            <span className="w-2.5 h-2.5 rounded-full bg-brown-rich animate-pulse shrink-0" />
            <span>Hyper-local library of things for verified neighbors</span>
          </div>

          {/* Expressive Editorial Headline */}
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-display font-bold text-brown-dark tracking-tight leading-[1.08]">
            Borrow what you need. <br />
            <span className="font-serif italic font-normal text-brown-rich">
              Share what you own.
            </span>
          </h1>

          <p className="text-base sm:text-lg text-brown-muted font-normal max-w-xl mx-auto leading-relaxed">
            Why purchase power drills, camping tents, or textbooks you only use once? Access tools and gear from trusted neighbors with verified condition audits.
          </p>

          {/* Interactive Search Bar with High-Contrast Icon & Text */}
          <form onSubmit={handleSearch} className="max-w-2xl mx-auto pt-4">
            <div className="relative flex items-center bg-white rounded-2xl border-2 border-beige-light shadow-card p-2 focus-within:border-brown-rich focus-within:shadow-hover transition-all">
              <Search className="w-5 h-5 text-brown-rich ml-3 shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search power tools, cameras, textbooks, camping gear..."
                className="w-full bg-transparent px-3.5 py-2.5 text-sm text-brown-dark font-medium placeholder:text-brown-muted/80 focus:outline-hidden"
              />
              <button
                type="submit"
                className="px-6 py-3 rounded-xl bg-brown-rich text-white text-xs font-bold hover:bg-brown-hover transition-all shadow-subtle hover:scale-[1.02] active:scale-[0.98] shrink-0"
              >
                Search Catalog
              </button>
            </div>

            {/* Quick Keyword Pills */}
            <div className="flex items-center justify-center gap-2 pt-3 text-xs text-brown-muted flex-wrap">
              <span className="font-semibold text-brown-dark">Popular searches:</span>
              {['Impact Drill', 'DSLR Camera', 'Projector', 'Yoga Mat', 'Stand Mixer'].map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => navigate(`/browse?q=${encodeURIComponent(term)}`)}
                  className="px-3 py-1 rounded-lg bg-white border border-beige-light text-brown-dark font-medium hover:bg-beige-50 hover:border-beige-300 transition-colors shadow-2xs"
                >
                  {term}
                </button>
              ))}
            </div>
          </form>

        </div>

        {/* Dynamic Metric & Trust Banner */}
        <div className="mt-14 max-w-5xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div className="p-6 rounded-2xl bg-white border border-beige-light shadow-subtle flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-beige-50 border border-beige-light flex items-center justify-center text-brown-rich shrink-0">
              <FileCheck2 className="w-6 h-6 stroke-2" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-brown-dark">Mandatory Checklist</h4>
              <p className="text-xs text-brown-muted mt-0.5 leading-snug">Dual-signed condition audit at pickup prevents all disputes.</p>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-beige-light shadow-subtle flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-beige-50 border border-beige-light flex items-center justify-center text-brown-rich shrink-0">
              <ShieldCheck className="w-6 h-6 stroke-2" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-brown-dark">Verified Neighbors</h4>
              <p className="text-xs text-brown-muted mt-0.5 leading-snug">Every member is phone-verified before borrowing or sharing.</p>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-beige-light shadow-subtle flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-beige-50 border border-beige-light flex items-center justify-center text-brown-rich shrink-0">
              <HeartHandshake className="w-6 h-6 stroke-2" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-brown-dark">Direct Settlement</h4>
              <p className="text-xs text-brown-muted mt-0.5 leading-snug">Zero platform cut. Refundable deposits settled directly offline.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Category Explorer ────────────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-6 sm:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-beige-light pb-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-display font-bold text-brown-dark tracking-tight">
              Explore by Department
            </h2>
            <p className="text-xs sm:text-sm text-brown-muted mt-1">
              Browse curated categories of tools, electronics, books, and appliances.
            </p>
          </div>
          <Link
            to="/browse"
            className="text-xs font-bold text-brown-dark hover:text-brown-rich flex items-center gap-1.5 group"
          >
            <span>View all items</span>
            <ArrowRight className="w-4 h-4 text-brown-rich group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            return (
              <div
                key={cat.id}
                onClick={() => navigate(`/browse?category=${cat.id}`)}
                className="group bg-white rounded-2xl border border-beige-light p-5 hover:border-beige-300 hover:shadow-card transition-all duration-200 cursor-pointer flex flex-col justify-between h-40 shadow-2xs"
              >
                <div className="w-11 h-11 rounded-xl bg-beige-50 group-hover:bg-brown-rich group-hover:text-white flex items-center justify-center text-brown-rich transition-colors border border-beige-light">
                  <Icon className="w-5 h-5 stroke-2" />
                </div>
                <div>
                  <h3 className="font-bold text-xs text-brown-dark group-hover:text-brown-rich transition-colors">
                    {cat.label}
                  </h3>
                  <span className="text-[11px] font-semibold text-brown-muted mt-1 block">
                    {cat.count}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ─── Featured Neighborhood Items ─────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-6 sm:px-8 space-y-8">
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-beige-light pb-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-display font-bold text-brown-dark tracking-tight">
              Available Near You
            </h2>
            <p className="text-xs sm:text-sm text-brown-muted mt-1">
              Reserve tools and equipment ready for local pickup today.
            </p>
          </div>

          {/* Category Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
            <button
              onClick={() => setActiveCategory('all')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                activeCategory === 'all'
                  ? 'bg-brown-rich text-white shadow-subtle'
                  : 'bg-white border border-beige-light text-brown-muted hover:text-brown-dark'
              }`}
            >
              All Items
            </button>
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                  activeCategory === cat.id
                    ? 'bg-brown-rich text-white shadow-subtle'
                    : 'bg-white border border-beige-light text-brown-muted hover:text-brown-dark'
                }`}
              >
                {cat.label.split(' ')[0]}
              </button>
            ))}
          </div>
        </div>

        {/* Items Grid */}
        {loading ? (
          <div className="py-24 flex justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-2 border-beige-light border-t-brown-rich" />
          </div>
        ) : filteredItems.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredItems.map((item) => (
              <ItemCard
                key={item.id}
                item={item}
                onClick={() => navigate(`/items/${item.id}`)}
              />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-3xl border border-beige-light p-12 text-center space-y-4 max-w-md mx-auto shadow-subtle">
            <p className="text-xs font-medium text-brown-muted">No items available in this category yet.</p>
            <Link
              to="/items/new"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-brown-rich text-white rounded-xl text-xs font-bold shadow-subtle"
            >
              <Plus className="w-4 h-4" />
              <span>Share the First One</span>
            </Link>
          </div>
        )}

        <div className="text-center pt-4">
          <Link
            to="/browse"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-white border-2 border-beige-light text-brown-dark text-xs font-bold hover:bg-beige-50 shadow-subtle transition-all"
          >
            <span>Explore All Community Equipment</span>
            <ArrowRight className="w-4 h-4 text-brown-rich" />
          </Link>
        </div>

      </section>

      {/* ─── Community Needs Live Callout ────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-6 sm:px-8">
        <div className="bg-white rounded-3xl border-2 border-beige-light p-8 sm:p-12 shadow-card grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          
          <div className="md:col-span-8 space-y-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-beige-50 border border-beige-light text-xs font-bold text-brown-dark">
              <Sparkles className="w-4 h-4 text-brown-rich" />
              <span>Community Needs Board</span>
            </div>
            <h3 className="text-2xl sm:text-3xl font-display font-bold text-brown-dark leading-tight">
              Can you help out a neighbor?
            </h3>
            <p className="text-xs sm:text-sm text-brown-muted leading-relaxed max-w-xl">
              Community members post specific tools and items they need for upcoming home projects, garden maintenance, or study sessions. Check the board to lend a hand.
            </p>
          </div>

          <div className="md:col-span-4 flex flex-col sm:flex-row md:flex-col gap-3 justify-center">
            <Link
              to="/needs"
              className="px-6 py-3.5 rounded-xl bg-brown-rich text-white text-xs font-bold text-center hover:bg-brown-hover transition-colors shadow-subtle"
            >
              View Open Requests
            </Link>
            <Link
              to="/needs"
              className="px-6 py-3.5 rounded-xl bg-white border border-beige-light text-brown-dark text-xs font-bold text-center hover:bg-beige-50 transition-colors shadow-2xs"
            >
              Post a Requirement
            </Link>
          </div>

        </div>
      </section>

      {/* ─── 3 Peace-of-Mind Pillars ─────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-6 sm:px-8">
        <div className="text-center max-w-xl mx-auto space-y-3 mb-12">
          <h3 className="text-2xl sm:text-3xl font-display font-bold text-brown-dark">
            Sharing built on mutual respect
          </h3>
          <p className="text-xs sm:text-sm text-brown-muted">
            Three simple safeguards that protect both lenders and borrowers.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          <div className="p-8 rounded-3xl bg-white border border-beige-light shadow-subtle space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-beige-50 border border-beige-light flex items-center justify-center font-mono font-bold text-sm text-brown-rich">
              01
            </div>
            <h4 className="text-base font-bold text-brown-dark">Live Condition Audit</h4>
            <p className="text-xs text-brown-muted leading-relaxed">
              Before taking possession, lender and borrower complete an item checklist (scratches, parts, operation). This unalterable log serves as the return baseline.
            </p>
          </div>

          <div className="p-8 rounded-3xl bg-white border border-beige-light shadow-subtle space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-beige-50 border border-beige-light flex items-center justify-center font-mono font-bold text-sm text-brown-rich">
              02
            </div>
            <h4 className="text-base font-bold text-brown-dark">Signed Return Commitment</h4>
            <p className="text-xs text-brown-muted leading-relaxed">
              Borrowers digitally sign their return deadline before owner contact details unlock. Both parties know exactly when and where the item returns.
            </p>
          </div>

          <div className="p-8 rounded-3xl bg-white border border-beige-light shadow-subtle space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-beige-50 border border-beige-light flex items-center justify-center font-mono font-bold text-sm text-brown-rich">
              03
            </div>
            <h4 className="text-base font-bold text-brown-dark">Direct Security Deposit</h4>
            <p className="text-xs text-brown-muted leading-relaxed">
              Refundable security deposits are handed over directly offline. When the item returns in identical condition, the deposit is promptly returned in full.
            </p>
          </div>

        </div>
      </section>

      {/* ─── SECTION 3: Dedicated, Fully Visible & Functional "Join Community" Section ─── */}
      <section className="max-w-7xl mx-auto px-6 sm:px-8">
        <div className="bg-white rounded-3xl border-2 border-beige-light p-10 sm:p-16 text-center space-y-8 shadow-card">
          <div className="w-14 h-14 rounded-2xl bg-brown-rich text-white flex items-center justify-center mx-auto shadow-subtle border border-brown-hover">
            <Users className="w-7 h-7 text-white" />
          </div>

          <div className="space-y-3 max-w-2xl mx-auto">
            <h3 className="text-3xl sm:text-5xl font-display font-bold text-brown-dark tracking-tight leading-tight">
              Join Our Neighborhood Community
            </h3>
            <p className="text-sm sm:text-base text-brown-muted leading-relaxed font-normal">
              Become part of a trusted hyper-local sharing network. Borrow equipment you need for weekend projects, share idle items sitting on your shelves, and connect with verified neighbors.
            </p>
          </div>

          {/* Fully Visible & Unclipped Action Buttons */}
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-4 max-w-md mx-auto">
            <Link
              to="/register"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-4 bg-brown-rich hover:bg-brown-hover text-white rounded-2xl text-sm font-bold shadow-card transition-all hover:scale-[1.02] active:scale-[0.98] border border-brown-hover"
            >
              <UserPlus className="w-4 h-4" />
              <span>Join Community Today</span>
            </Link>
            
            <Link
              to="/browse"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 bg-beige-50 hover:bg-beige-light text-brown-dark rounded-2xl text-sm font-bold border border-beige-light transition-colors"
            >
              <span>Browse Catalog</span>
            </Link>
          </div>

          <div className="flex items-center justify-center gap-6 pt-4 text-xs font-semibold text-brown-muted">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-brown-rich" /> 100% Free Membership
            </span>
            <span>•</span>
            <span className="flex items-center gap-1.5">
              <Leaf className="w-4 h-4 text-brown-rich" /> Local & Sustainable
            </span>
          </div>
        </div>
      </section>

    </div>
  );
}
