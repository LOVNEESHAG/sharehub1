import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import api from '../api';
import ItemCard from '../components/ItemCard';
import {
  Search,
  X,
  SlidersHorizontal,
  Package,
  Wrench,
  Smartphone,
  BookOpen,
  Dumbbell,
  UtensilsCrossed,
  Flower2,
} from 'lucide-react';

const CATEGORIES = [
  { id: 'all', label: 'All Items', icon: Package },
  { id: 'tools', label: 'Tools & Hardware', icon: Wrench },
  { id: 'electronics', label: 'Electronics & Audio', icon: Smartphone },
  { id: 'books', label: 'Books & Literature', icon: BookOpen },
  { id: 'sports', label: 'Sports & Outdoors', icon: Dumbbell },
  { id: 'kitchen', label: 'Kitchen Appliances', icon: UtensilsCrossed },
  { id: 'garden', label: 'Lawn & Garden', icon: Flower2 },
  { id: 'other', label: 'Other Items', icon: Package },
];

export default function Browse() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || 'all');
  const [sortBy, setSortBy] = useState('newest');

  const fetchItems = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (query.trim()) params.append('q', query.trim());
      if (selectedCategory && selectedCategory !== 'all') params.append('category', selectedCategory);

      const res = await api.get(`/api/items?${params.toString()}`);
      let list = res.items || [];

      // Sort in memory
      if (sortBy === 'price_low') {
        list.sort((a, b) => a.rental_fee - b.rental_fee);
      } else if (sortBy === 'price_high') {
        list.sort((a, b) => b.rental_fee - a.rental_fee);
      } else {
        list.sort((a, b) => b.id - a.id);
      }

      setItems(list);
    } catch (err) {
      console.error('Failed to fetch items:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, [selectedCategory, sortBy]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const params = {};
    if (query.trim()) params.q = query.trim();
    if (selectedCategory !== 'all') params.category = selectedCategory;
    setSearchParams(params);
    fetchItems();
  };

  const handleClear = () => {
    setQuery('');
    setSelectedCategory('all');
    setSearchParams({});
  };

  return (
    <div className="max-w-7xl mx-auto px-6 sm:px-8 py-12 sm:py-16 space-y-10">
      
      {/* Header and Search Container */}
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl sm:text-4xl font-display font-semibold text-brown-dark tracking-tight">
            Neighborhood Catalog
          </h1>
          <p className="text-xs sm:text-sm text-brown-muted mt-1">
            Browse verified community equipment available to borrow in your area.
          </p>
        </div>

        {/* Search & Sort Controls Bar */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          
          {/* Search Bar */}
          <form onSubmit={handleSearchSubmit} className="flex-1 max-w-2xl">
            <div className="relative flex items-center bg-white rounded-2xl border border-beige-light p-2 focus-within:border-brown-rich shadow-subtle focus-within:shadow-card transition-all">
              <Search className="w-5 h-5 text-brown-muted ml-3 shrink-0" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by equipment name, specs, or keyword..."
                className="w-full bg-transparent px-3.5 py-2 text-sm text-brown-dark placeholder-brown-muted/60 focus:outline-hidden"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="p-1.5 text-brown-muted hover:text-brown-dark mr-1"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-brown-rich text-white text-xs font-semibold hover:bg-brown-hover transition-colors shrink-0 shadow-subtle"
              >
                Search
              </button>
            </div>
          </form>

          {/* Sort Selector */}
          <div className="flex items-center gap-2 self-start md:self-auto">
            <span className="text-xs text-brown-muted font-medium">Sort:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-white border border-beige-light rounded-xl px-3.5 py-2.5 text-xs font-semibold text-brown-dark focus:border-brown-rich focus:outline-hidden shadow-subtle"
            >
              <option value="newest">Newly Listed</option>
              <option value="price_low">Rate: Low to High</option>
              <option value="price_high">Rate: High to Low</option>
            </select>
          </div>
        </div>

        {/* Category Pills Slider */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all duration-200 ${
                  isSelected
                    ? 'bg-brown-rich text-white shadow-subtle'
                    : 'bg-white border border-beige-light text-brown-muted hover:text-brown-dark hover:border-beige-300'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isSelected ? 'text-white' : 'text-brown-muted'}`} />
                <span>{cat.label}</span>
              </button>
            );
          })}

          {(query || selectedCategory !== 'all') && (
            <button
              onClick={handleClear}
              className="text-xs font-medium text-brown-rich hover:underline ml-2 whitespace-nowrap"
            >
              Reset filters
            </button>
          )}
        </div>
      </div>

      {/* Grid Content with Active Item Count */}
      <div className="space-y-6">
        <div className="flex items-center justify-between text-xs text-brown-muted">
          <span>Showing {items.length} community items</span>
        </div>

        {loading ? (
          <div className="py-28 flex justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-2 border-beige-light border-t-brown-rich" />
          </div>
        ) : items.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {items.map((item) => (
              <ItemCard
                key={item.id}
                item={item}
                onClick={() => navigate(`/items/${item.id}`)}
              />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-3xl border border-beige-light p-14 text-center space-y-4 max-w-lg mx-auto shadow-subtle">
            <h3 className="text-base font-semibold text-brown-dark">No matching items found</h3>
            <p className="text-xs text-brown-muted leading-relaxed">
              We couldn't find anything matching your search terms. Try searching for broader terms or post a request on the Needs Board.
            </p>
            <div className="pt-2 flex justify-center gap-3">
              <button
                onClick={handleClear}
                className="px-4 py-2 rounded-xl bg-beige-warm text-brown-dark text-xs font-semibold hover:bg-beige-light transition-colors"
              >
                Clear all filters
              </button>
              <button
                onClick={() => navigate('/needs')}
                className="px-4 py-2 rounded-xl bg-brown-rich text-white text-xs font-semibold hover:bg-brown-hover transition-colors shadow-subtle"
              >
                Post on Needs Board
              </button>
            </div>
          </div>
        )}
      </div>

    </div>
  );
}
