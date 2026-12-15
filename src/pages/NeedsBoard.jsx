import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../App';
import NeedCard from '../components/NeedCard';
import Modal from '../components/Modal';
import EmptyState from '../components/EmptyState';
import { Plus } from 'lucide-react';

const CATEGORIES = [
  { id: 'all', label: 'All Items' },
  { id: 'tools', label: 'Tools' },
  { id: 'electronics', label: 'Electronics' },
  { id: 'books', label: 'Books' },
  { id: 'sports', label: 'Sports & Outdoors' },
  { id: 'kitchen', label: 'Kitchen' },
  { id: 'garden', label: 'Garden' },
  { id: 'other', label: 'Other' },
];

export default function NeedsBoard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [needs, setNeeds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');

  // Post a Need modal
  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('tools');
  const [urgency, setUrgency] = useState('medium');
  const [submitting, setSubmitting] = useState(false);

  const fetchNeeds = async () => {
    setLoading(true);
    try {
      const url = selectedCategory === 'all' ? '/api/needs' : `/api/needs?category=${selectedCategory}`;
      const res = await api.get(url);
      setNeeds(res.needs || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNeeds();
  }, [selectedCategory]);

  const handlePostNeed = async (e) => {
    e.preventDefault();
    if (!user) {
      showToast('Please sign in to post a request', 'error');
      return navigate('/login');
    }
    setSubmitting(true);
    try {
      await api.post('/api/needs', {
        title,
        description,
        category,
        urgency,
      });
      showToast('Request posted to the community board.', 'success');
      setModalOpen(false);
      setTitle('');
      setDescription('');
      fetchNeeds();
    } catch (err) {
      showToast(err.message || 'Failed to post request', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 sm:px-8 py-12 sm:py-16 space-y-10">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-beige-light">
        <div>
          <h1 className="text-3xl font-light text-brown-dark tracking-tight">
            Community Needs
          </h1>
          <p className="text-xs text-brown-muted mt-1">
            Looking for something specific? Ask neighbors if they have one to share.
          </p>
        </div>

        <button
          onClick={() => {
            if (!user) {
              showToast('Please sign in first', 'info');
              navigate('/login');
            } else {
              setModalOpen(true);
            }
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-brown-rich hover:bg-brown-hover text-white font-medium text-xs rounded-lg shadow-subtle transition-colors self-start sm:self-auto"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Post a Request</span>
        </button>
      </div>

      {/* Category Pills */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            onClick={() => setSelectedCategory(c.id)}
            className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
              selectedCategory === c.id
                ? 'bg-brown-rich text-white'
                : 'bg-white text-brown-muted border border-beige-light hover:text-brown-dark'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {/* Grid */}
      {loading ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-beige-light border-t-brown-rich" />
        </div>
      ) : needs.length === 0 ? (
        <EmptyState
          title="No open requests in this category"
          message="Post what you're looking for or check back later."
          action="Post a Request"
          onAction={() => setModalOpen(true)}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {needs.map((need) => (
            <NeedCard
              key={need.id}
              need={need}
              onClick={() => navigate(`/needs/${need.id}`)}
            />
          ))}
        </div>
      )}

      {/* Post Need Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Post a Community Request"
      >
        <form onSubmit={handlePostNeed} className="space-y-4 text-xs text-brown-dark">
          <div>
            <label className="block text-xs font-medium text-brown-dark mb-1">
              What are you looking for? *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Lawn aerator or grass spreader"
              className="w-full border border-beige-light rounded-xl p-2.5 text-xs text-brown-dark bg-white focus:border-brown-rich focus:outline-hidden"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-brown-dark mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full border border-beige-light rounded-xl p-2.5 text-xs bg-white text-brown-dark focus:border-brown-rich focus:outline-hidden"
              >
                {CATEGORIES.filter((c) => c.id !== 'all').map((c) => (
                  <option key={c.id} value={c.id}>{c.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-brown-dark mb-1">Urgency</label>
              <select
                value={urgency}
                onChange={(e) => setUrgency(e.target.value)}
                className="w-full border border-beige-light rounded-xl p-2.5 text-xs bg-white text-brown-dark focus:border-brown-rich focus:outline-hidden"
              >
                <option value="low">Flexible timeline</option>
                <option value="medium">Needed this week</option>
                <option value="high">Urgent</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-brown-dark mb-1">
              Details or Preferred Dates
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Explain how long you need it for and any details..."
              className="w-full border border-beige-light rounded-xl p-3 text-xs text-brown-dark placeholder-brown-muted/60 focus:border-brown-rich focus:outline-hidden"
            />
          </div>

          <div className="pt-3 flex justify-end gap-2 border-t border-beige-light">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 text-xs font-medium text-brown-muted hover:text-brown-dark"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 bg-brown-rich hover:bg-brown-hover text-white rounded-lg text-xs font-medium shadow-subtle transition-colors"
            >
              {submitting ? 'Posting...' : 'Post Request'}
            </button>
          </div>
        </form>
      </Modal>

    </div>
  );
}
