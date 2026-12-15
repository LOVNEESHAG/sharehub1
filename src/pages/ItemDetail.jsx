import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../App';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import {
  ArrowLeft,
  Calendar,
  ShieldCheck,
  Check,
  MapPin,
  Package,
  Info,
  Sparkles,
  FileCheck2,
  CheckCircle2,
} from 'lucide-react';

export default function ItemDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [requestModalOpen, setRequestModalOpen] = useState(false);
  const [submittingRequest, setSubmittingRequest] = useState(false);

  // Dates
  const todayStr = new Date().toISOString().split('T')[0];
  const [startDate, setStartDate] = useState(todayStr);
  const [endDate, setEndDate] = useState(todayStr);
  const [message, setMessage] = useState('');

  const calculateDays = (start, end) => {
    if (!start || !end) return 1;
    const s = new Date(start);
    const e = new Date(end);
    const diffTime = e - s;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    return Math.max(1, diffDays);
  };

  const rentalDays = calculateDays(startDate, endDate);
  const totalRentalFee = (item?.rental_fee || 0) * rentalDays;

  const handleStartDateChange = (val) => {
    setStartDate(val);
    if (endDate < val) {
      setEndDate(val);
    }
  };

  const handleEndDateChange = (val) => {
    if (val < startDate) {
      setEndDate(startDate);
    } else {
      setEndDate(val);
    }
  };

  const fetchItem = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/api/items/${id}`);
      setItem(res.item);
    } catch (err) {
      showToast(err.message || 'Failed to load item', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItem();
  }, [id]);

  const handleBorrowSubmit = async (e) => {
    e.preventDefault();
    setSubmittingRequest(true);
    try {
      await api.post('/api/requests', {
        item_id: Number(id),
        start_date: startDate,
        end_date: endDate,
        message,
      });
      showToast('Borrow request sent to owner.', 'success');
      setRequestModalOpen(false);
      navigate('/dashboard?tab=outgoing');
    } catch (err) {
      showToast(err.message || 'Failed to send borrow request', 'error');
    } finally {
      setSubmittingRequest(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-28">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-beige-light border-t-brown-rich" />
      </div>
    );
  }

  if (!item) {
    return (
      <div className="max-w-md mx-auto py-24 text-center space-y-4">
        <h2 className="text-xl font-light text-brown-dark">Item Not Found</h2>
        <p className="text-brown-muted text-xs">This listing may have been removed or does not exist.</p>
        <Link
          to="/browse"
          className="inline-flex items-center gap-2 px-4 py-2 bg-brown-rich text-white rounded-lg text-xs font-medium"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Catalog</span>
        </Link>
      </div>
    );
  }

  const isOwner = user && user.id === item.owner_id;
  const isAvailable = item.status === 'available';

  return (
    <div className="max-w-7xl mx-auto px-6 sm:px-8 py-10 sm:py-14 space-y-10">
      
      {/* Back button */}
      <div>
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 text-xs font-semibold text-brown-muted hover:text-brown-dark transition-colors group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          <span>Back to Catalog</span>
        </button>
      </div>

      {/* Main Two-Column Product Container */}
      <div className="bg-white rounded-3xl border border-beige-light shadow-card overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        
        {/* Photo Container (Left Column) */}
        <div className="lg:col-span-6 relative bg-[#FAF8F5] flex items-center justify-center p-8 sm:p-12 border-b lg:border-b-0 lg:border-r border-beige-light min-h-[420px] lg:min-h-[520px]">
          {item.image_url ? (
            <img
              src={item.image_url}
              alt={item.title}
              className="w-full h-full max-h-[460px] object-cover rounded-2xl border border-beige-light shadow-subtle"
            />
          ) : (
            <div className="text-center space-y-3 text-brown-muted/40">
              <Package className="w-20 h-20 mx-auto stroke-1" />
              <p className="text-xs uppercase font-semibold tracking-widest text-brown-muted">{item.category}</p>
            </div>
          )}

          {/* Floating Category Tag */}
          <div className="absolute top-5 left-5">
            <span className="px-3.5 py-1.5 bg-white/95 rounded-xl text-xs font-semibold text-brown-dark capitalize border border-beige-light shadow-2xs">
              {item.category}
            </span>
          </div>

          {/* Floating Availability Status */}
          <div className="absolute top-5 right-5">
            <StatusBadge status={item.status} type="item" />
          </div>
        </div>

        {/* Details Column (Right Column) */}
        <div className="lg:col-span-6 p-8 sm:p-12 flex flex-col justify-between space-y-8">
          <div className="space-y-6">
            
            <div className="space-y-3">
              <h1 className="text-2xl sm:text-4xl font-display font-semibold text-brown-dark leading-tight tracking-tight">
                {item.title}
              </h1>
              <p className="text-brown-muted text-xs sm:text-sm leading-relaxed whitespace-pre-line">
                {item.description}
              </p>
            </div>

            {/* Price Box */}
            <div className="p-5 bg-[#FAF8F5] rounded-2xl border border-beige-light flex items-center justify-between">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-brown-muted block">
                  Rental Rate
                </span>
                <div className="text-2xl font-bold font-display text-brown-dark mt-1">
                  {item.rental_fee === 0 ? (
                    <span className="text-brown-rich">Free to borrow</span>
                  ) : (
                    <>
                      ₹{item.rental_fee}
                      <span className="text-xs font-normal text-brown-muted"> /day</span>
                    </>
                  )}
                </div>
              </div>

              <div className="text-right">
                <span className="text-[11px] font-bold uppercase tracking-wider text-brown-muted block">
                  Refundable Deposit
                </span>
                <div className="text-lg font-bold font-display text-brown-dark mt-1">
                  ₹{item.deposit_amount}
                </div>
              </div>
            </div>

            {item.deposit_note && (
              <div className="p-3.5 bg-[#FAF8F5] border border-beige-light rounded-xl text-xs text-brown-dark flex items-start gap-2.5">
                <Info className="w-4 h-4 text-brown-rich shrink-0 mt-0.5" />
                <span>
                  <strong>Deposit Terms:</strong> {item.deposit_note}
                </span>
              </div>
            )}

            {/* Owner Trust Snippet */}
            <div className="p-4 bg-white rounded-2xl border border-beige-light shadow-2xs flex items-center gap-3.5">
              <div className="h-11 w-11 rounded-xl bg-beige-warm text-brown-dark flex items-center justify-center font-bold text-sm shrink-0">
                {item.owner.name.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-xs text-brown-dark truncate">{item.owner.name}</p>
                <p className="text-[11px] text-brown-muted flex items-center gap-1 mt-0.5 truncate">
                  <MapPin className="w-3.5 h-3.5 text-brown-muted shrink-0" />
                  <span className="truncate">{item.owner.location || 'Verified Community Member'}</span>
                </p>
              </div>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-brown-dark bg-[#EDF3EE] text-[#2F4A33] border border-[#CCE0D0] px-2.5 py-1 rounded-lg shrink-0">
                <ShieldCheck className="w-3.5 h-3.5 text-[#3A6B43]" />
                Verified
              </span>
            </div>
          </div>

          {/* Action CTAs */}
          <div className="pt-4 border-t border-beige-light">
            {isOwner ? (
              <div className="p-4 bg-beige-50 text-brown-dark rounded-2xl text-xs font-medium text-center border border-beige-light">
                You are the listing owner. You can manage incoming borrow requests in your dashboard.
              </div>
            ) : isAvailable ? (
              user ? (
                <button
                  onClick={() => setRequestModalOpen(true)}
                  className="w-full py-4 bg-brown-rich hover:bg-brown-hover text-white font-semibold rounded-2xl shadow-card transition-all hover:scale-[1.01] active:scale-[0.99] flex items-center justify-center gap-2 text-xs"
                >
                  <Calendar className="w-4 h-4" />
                  <span>Request to Borrow</span>
                </button>
              ) : (
                <Link
                  to="/login"
                  className="block w-full py-4 bg-brown-rich hover:bg-brown-hover text-white text-center font-semibold rounded-2xl shadow-card transition-all text-xs"
                >
                  Sign In to Request
                </Link>
              )
            ) : (
              <button
                disabled
                className="w-full py-4 bg-beige-100 text-brown-muted font-semibold rounded-2xl cursor-not-allowed text-xs border border-beige-light"
              >
                Currently Borrowed
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Mandatory Condition Baseline Report */}
      {item.condition && (
        <div className="bg-white rounded-3xl border border-beige-light shadow-card p-8 sm:p-10 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-beige-light pb-4">
            <div>
              <h2 className="text-lg font-display font-semibold text-brown-dark flex items-center gap-2">
                <FileCheck2 className="w-5 h-5 text-brown-rich" />
                <span>Verified Condition Baseline</span>
              </h2>
              <p className="text-xs text-brown-muted mt-0.5">
                Recorded before publication — serves as legal audit benchmark for return inspection
              </p>
            </div>
            <span className="text-xs font-semibold text-brown-dark bg-[#EDF3EE] text-[#2F4A33] px-3 py-1 rounded-full border border-[#CCE0D0] self-start sm:self-auto">
              Audited Baseline
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
            <div className="p-4 bg-[#FAF8F5] rounded-2xl border border-beige-light">
              <span className="text-brown-muted text-[10px] uppercase font-bold tracking-wider block">Overall State</span>
              <span className="font-semibold text-brown-dark text-sm mt-1 block">
                {item.condition.overall_condition}
              </span>
            </div>
            <div className="p-4 bg-[#FAF8F5] rounded-2xl border border-beige-light">
              <span className="text-brown-muted text-[10px] uppercase font-bold tracking-wider block">Cleanliness</span>
              <span className="font-semibold text-brown-dark text-sm mt-1 block">
                {item.condition.cleanliness}
              </span>
            </div>
            <div className="p-4 bg-[#FAF8F5] rounded-2xl border border-beige-light">
              <span className="text-brown-muted text-[10px] uppercase font-bold tracking-wider block">Parts Present</span>
              <span className="font-semibold text-brown-dark text-sm mt-1 block">
                {item.condition.completeness}
              </span>
            </div>
            <div className="p-4 bg-[#FAF8F5] rounded-2xl border border-beige-light">
              <span className="text-brown-muted text-[10px] uppercase font-bold tracking-wider block">Operational</span>
              <span className="font-semibold text-brown-dark text-sm mt-1 block">
                {item.condition.functional_status}
              </span>
            </div>
          </div>

          {item.condition.completeness_note && (
            <div className="text-xs bg-[#FAF8F5] p-4 rounded-2xl border border-beige-light text-brown-dark">
              <strong className="font-semibold">Accessories & Attachments:</strong> {item.condition.completeness_note}
            </div>
          )}

          {/* Category Technical Points */}
          {item.condition.category_fields && Object.keys(item.condition.category_fields).length > 0 && (
            <div className="pt-2 space-y-3">
              <h4 className="text-[11px] font-bold text-brown-muted uppercase tracking-wider">
                Category Checklist Points
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {Object.entries(item.condition.category_fields).map(([key, val]) => (
                  <div key={key} className="p-3 bg-[#FAF8F5] rounded-xl border border-beige-light text-xs">
                    <span className="text-brown-muted capitalize">{key.replace(/_/g, ' ')}: </span>
                    <strong className="text-brown-dark font-semibold">{String(val)}</strong>
                  </div>
                ))}
              </div>
            </div>
          )}

          {item.condition.additional_notes && (
            <p className="text-xs text-brown-muted bg-[#FAF8F5]/60 p-4 rounded-2xl border border-beige-light italic">
              <strong>Owner remarks:</strong> "{item.condition.additional_notes}"
            </p>
          )}
        </div>
      )}

      {/* Borrow Request Modal */}
      <Modal isOpen={requestModalOpen} onClose={() => setRequestModalOpen(false)} title="Submit Borrow Request">
        <form onSubmit={handleBorrowSubmit} className="space-y-5">
          <div className="p-4 bg-[#FAF8F5] border border-beige-light rounded-2xl text-xs text-brown-dark leading-relaxed">
            <strong>Community Protocol:</strong> Once approved by the owner, you will sign a return commitment agreeing to the return date and refundable deposit. Contact details unlock upon commitment.
          </div>

          {/* Date Selection Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-brown-dark mb-1.5 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-brown-rich" />
                <span>Start Date <span className="text-[#8C3D2B]">*</span></span>
              </label>
              <input
                type="date"
                required
                min={todayStr}
                value={startDate}
                onChange={(e) => handleStartDateChange(e.target.value)}
                className="w-full border-2 border-beige-light rounded-xl p-3 text-xs text-brown-dark font-medium bg-white focus:border-brown-rich focus:outline-hidden"
              />
              <span className="text-[10px] text-brown-muted mt-1 block">Earliest: Today ({todayStr})</span>
            </div>

            <div>
              <label className="block text-xs font-bold text-brown-dark mb-1.5 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-brown-rich" />
                <span>Return Date <span className="text-[#8C3D2B]">*</span></span>
              </label>
              <input
                type="date"
                required
                min={startDate}
                value={endDate}
                onChange={(e) => handleEndDateChange(e.target.value)}
                className="w-full border-2 border-beige-light rounded-xl p-3 text-xs text-brown-dark font-medium bg-white focus:border-brown-rich focus:outline-hidden"
              />
              <span className="text-[10px] text-brown-muted mt-1 block">Must be on or after start date</span>
            </div>
          </div>

          {/* Live Loan Calculation Summary */}
          <div className="p-4 bg-[#FAF8F5] border border-beige-light rounded-2xl space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="text-brown-muted font-medium">Borrowing Duration:</span>
              <span className="font-bold text-brown-dark bg-white px-2.5 py-0.5 rounded-lg border border-beige-light">
                {rentalDays} {rentalDays === 1 ? 'day' : 'days'}
              </span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-brown-muted font-medium">Estimated Rental Charge:</span>
              <span className="font-bold text-brown-dark">
                {item.rental_fee > 0 ? `₹${totalRentalFee} (₹${item.rental_fee} /day)` : 'Free of charge'}
              </span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-brown-muted font-medium">Refundable Deposit:</span>
              <span className="font-bold text-brown-dark">₹{item.deposit_amount}</span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-brown-dark mb-1.5">
              Pickup Logistics & Usage Note (Optional)
            </label>
            <textarea
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="e.g. Planning weekend garden repairs. Can pick up Friday around 6 PM."
              className="w-full border-2 border-beige-light rounded-xl p-3.5 text-xs text-brown-dark font-medium placeholder:text-brown-muted/70 focus:border-brown-rich focus:outline-hidden"
            />
          </div>

          <div className="pt-3 flex justify-end gap-3 border-t border-beige-light">
            <button
              type="button"
              onClick={() => setRequestModalOpen(false)}
              className="px-4 py-2.5 text-xs font-bold text-brown-muted hover:text-brown-dark transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submittingRequest}
              className="px-6 py-2.5 bg-brown-rich hover:bg-brown-hover text-white rounded-xl text-xs font-bold shadow-subtle transition-colors"
            >
              {submittingRequest ? 'Sending Request...' : 'Send Request to Owner'}
            </button>
          </div>
        </form>
      </Modal>

    </div>
  );
}
