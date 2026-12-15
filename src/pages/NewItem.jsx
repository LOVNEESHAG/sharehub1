import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { useToast } from '../App';
import ChecklistForm from '../components/ChecklistForm';
import {
  Wrench,
  BookOpen,
  Smartphone,
  Dumbbell,
  UtensilsCrossed,
  Flower2,
  Package,
  Plus,
  FileCheck2,
} from 'lucide-react';

const CATEGORIES = [
  { id: 'tools', label: 'Tools & Hardware', icon: Wrench },
  { id: 'electronics', label: 'Electronics & Audio', icon: Smartphone },
  { id: 'books', label: 'Books & Literature', icon: BookOpen },
  { id: 'sports', label: 'Sports & Outdoors', icon: Dumbbell },
  { id: 'kitchen', label: 'Kitchen Appliances', icon: UtensilsCrossed },
  { id: 'garden', label: 'Lawn & Garden', icon: Flower2 },
  { id: 'other', label: 'Other Items', icon: Package },
];

export default function NewItem() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('tools');
  const [imageUrl, setImageUrl] = useState('');
  const [rentalFee, setRentalFee] = useState(0);
  const [depositAmount, setDepositAmount] = useState(0);
  const [depositNote, setDepositNote] = useState('');
  const [condition, setCondition] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!title.trim() || title.length < 3) {
      return showToast('Title must be at least 3 characters.', 'error');
    }
    if (!description.trim() || description.length < 10) {
      return showToast('Description must be at least 10 characters.', 'error');
    }

    setSubmitting(true);
    try {
      const res = await api.post('/api/items', {
        title,
        description,
        category,
        image_url: imageUrl,
        rental_fee: Number(rentalFee),
        deposit_amount: Number(depositAmount),
        deposit_note: depositNote,
        condition,
      });

      showToast('Item successfully added to community inventory!', 'success');
      navigate(`/items/${res.itemId}`);
    } catch (err) {
      showToast(err.message || 'Failed to list item', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-6 sm:px-8 py-10 sm:py-14 space-y-10">
      
      {/* Title */}
      <div className="pb-6 border-b border-beige-light">
        <h1 className="text-3xl sm:text-4xl font-display font-semibold text-brown-dark tracking-tight">
          Share an Item with Neighbors
        </h1>
        <p className="text-xs sm:text-sm text-brown-muted mt-1">
          Make equipment, power tools, textbooks, or outdoor gear available for neighborhood borrowing.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        
        {/* Core Item Info */}
        <div className="bg-white p-8 sm:p-10 rounded-3xl shadow-card border border-beige-light space-y-6">
          <h2 className="text-sm font-bold uppercase tracking-wider text-brown-dark border-b border-beige-light pb-3">
            1. Item Overview
          </h2>

          <div>
            <label className="block text-xs font-semibold text-brown-dark mb-1.5">
              Equipment Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Bosch GSB 600 Impact Drill (600W Professional with Depth Stop)"
              className="w-full border border-beige-light rounded-xl px-4 py-3 text-xs text-brown-dark bg-white focus:border-brown-rich focus:outline-hidden"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-semibold text-brown-dark mb-1.5">
                Department Category *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full border border-beige-light rounded-xl px-4 py-3 text-xs bg-white text-brown-dark focus:border-brown-rich focus:outline-hidden font-medium"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>{c.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-brown-dark mb-1.5">
                Product Photo URL (Optional)
              </label>
              <input
                type="url"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://images.unsplash.com/photo-..."
                className="w-full border border-beige-light rounded-xl px-4 py-3 text-xs text-brown-dark bg-white focus:border-brown-rich focus:outline-hidden"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-brown-dark mb-1.5">
              Detailed Description & Included Attachments *
            </label>
            <textarea
              rows={4}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Mention key specifications, included bits/chargers/attachments, power requirements, or handling recommendations..."
              className="w-full border border-beige-light rounded-xl p-4 text-xs text-brown-dark placeholder-brown-muted/60 focus:border-brown-rich focus:outline-hidden"
            />
          </div>
        </div>

        {/* Pricing & Terms */}
        <div className="bg-white p-8 sm:p-10 rounded-3xl shadow-card border border-beige-light space-y-6">
          <h2 className="text-sm font-bold uppercase tracking-wider text-brown-dark border-b border-beige-light pb-3">
            2. Lending Rates & Security Deposit
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-semibold text-brown-dark mb-1.5">
                Daily Fee (₹)
              </label>
              <input
                type="number"
                min="0"
                value={rentalFee}
                onChange={(e) => setRentalFee(e.target.value)}
                className="w-full border border-beige-light rounded-xl px-4 py-3 text-xs text-brown-dark bg-white font-semibold focus:border-brown-rich focus:outline-hidden"
              />
              <p className="text-[11px] text-brown-muted mt-1.5">Set to 0 for complimentary community sharing.</p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-brown-dark mb-1.5">
                Refundable Security Deposit (₹)
              </label>
              <input
                type="number"
                min="0"
                value={depositAmount}
                onChange={(e) => setDepositAmount(e.target.value)}
                className="w-full border border-beige-light rounded-xl px-4 py-3 text-xs text-brown-dark bg-white font-semibold focus:border-brown-rich focus:outline-hidden"
              />
              <p className="text-[11px] text-brown-muted mt-1.5">
                Settled directly offline between neighbors. Refunded on return inspection.
              </p>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-brown-dark mb-1.5">
              Deposit & Return Terms (Optional)
            </label>
            <input
              type="text"
              value={depositNote}
              onChange={(e) => setDepositNote(e.target.value)}
              placeholder="e.g. Deposit refunded immediately upon return condition match."
              className="w-full border border-beige-light rounded-xl px-4 py-3 text-xs text-brown-dark bg-white focus:border-brown-rich focus:outline-hidden"
            />
          </div>
        </div>

        {/* Mandatory Baseline Condition Checklist */}
        <div className="bg-white p-8 sm:p-10 rounded-3xl shadow-card border border-beige-light">
          <ChecklistForm
            category={category}
            onChange={setCondition}
            title="3. Mandatory Baseline Condition Audit"
          />
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="px-6 py-3 rounded-xl text-xs font-semibold text-brown-muted hover:text-brown-dark transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="px-8 py-3.5 bg-brown-rich hover:bg-brown-hover text-white rounded-xl font-semibold text-xs shadow-card transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            {submitting ? 'Publishing...' : 'Publish Item to Catalog'}
          </button>
        </div>
      </form>
    </div>
  );
}
