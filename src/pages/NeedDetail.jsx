import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../App';
import StatusBadge from '../components/StatusBadge';
import OfferCard from '../components/OfferCard';
import Modal from '../components/Modal';
import { ArrowLeft, Plus } from 'lucide-react';

export default function NeedDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [need, setNeed] = useState(null);
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Offer modal state
  const [offerModalOpen, setOfferModalOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [offeredFee, setOfferedFee] = useState(0);
  const [userItems, setUserItems] = useState([]);
  const [selectedItemId, setSelectedItemId] = useState('');
  const [submittingOffer, setSubmittingOffer] = useState(false);

  const fetchNeed = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/api/needs/${id}`);
      setNeed(res.need);
      setOffers(res.offers || []);
    } catch (err) {
      showToast(err.message || 'Failed to load request details', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchUserItems = async () => {
    if (!user) return;
    try {
      const res = await api.get(`/api/items?owner=${user.id}&status=available`);
      setUserItems(res.items || []);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    fetchNeed();
    fetchUserItems();
  }, [id]);

  const handleMakeOffer = async (e) => {
    e.preventDefault();
    if (!user) {
      showToast('Please sign in to make an offer', 'info');
      return navigate('/login');
    }
    setSubmittingOffer(true);
    try {
      await api.post(`/api/needs/${id}/offers`, {
        item_id: selectedItemId ? Number(selectedItemId) : null,
        message,
        offered_fee: Number(offeredFee),
      });
      showToast('Your offer has been submitted to the requester.', 'success');
      setOfferModalOpen(false);
      setMessage('');
      fetchNeed();
    } catch (err) {
      showToast(err.message || 'Failed to submit offer', 'error');
    } finally {
      setSubmittingOffer(false);
    }
  };

  const handleAcceptOffer = async (offerId) => {
    try {
      await api.patch(`/api/needs/${id}/offers/${offerId}/accept`);
      showToast('Offer accepted! You can now coordinate handover.', 'success');
      fetchNeed();
    } catch (err) {
      showToast(err.message || 'Failed to accept offer', 'error');
    }
  };

  const handleDeclineOffer = async (offerId) => {
    try {
      await api.patch(`/api/needs/${id}/offers/${offerId}/decline`);
      showToast('Offer declined.', 'info');
      fetchNeed();
    } catch (err) {
      showToast(err.message || 'Failed to decline offer', 'error');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-28">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-beige-light border-t-brown-rich" />
      </div>
    );
  }

  if (!need) {
    return (
      <div className="max-w-md mx-auto py-24 text-center space-y-4">
        <h2 className="text-xl font-light text-brown-dark">Request Not Found</h2>
        <button
          onClick={() => navigate('/needs')}
          className="px-4 py-2 bg-brown-rich text-white rounded-lg text-xs font-medium"
        >
          Back to Needs Board
        </button>
      </div>
    );
  }

  const isPoster = user && user.id === need.requester_id;

  return (
    <div className="max-w-4xl mx-auto px-6 py-12 space-y-10">
      
      {/* Back button */}
      <div>
        <button
          onClick={() => navigate('/needs')}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-brown-muted hover:text-brown-dark transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Needs Board</span>
        </button>
      </div>

      {/* Main Request Card */}
      <div className="bg-white rounded-3xl border border-beige-light p-8 sm:p-10 shadow-subtle space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1.5">
            <span className="text-[11px] font-medium text-brown-muted uppercase tracking-wider block">
              {need.category} • Urgency: {need.urgency}
            </span>
            <h1 className="text-2xl sm:text-3xl font-light text-brown-dark">
              {need.title}
            </h1>
          </div>
          <StatusBadge status={need.status} type="need" />
        </div>

        <p className="text-xs text-brown-dark leading-relaxed whitespace-pre-line">
          {need.description}
        </p>

        <div className="pt-4 border-t border-beige-light flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-brown-muted">
          <div>
            <span>Requested by <strong className="text-brown-dark font-medium">{need.requester_name}</strong></span>
          </div>

          {!isPoster && need.status === 'open' && (
            <button
              onClick={() => {
                if (!user) {
                  showToast('Please sign in to offer an item', 'info');
                  navigate('/login');
                } else {
                  setOfferModalOpen(true);
                }
              }}
              className="px-5 py-2.5 bg-brown-rich hover:bg-brown-hover text-white rounded-xl text-xs font-medium shadow-subtle transition-colors inline-flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Offer an Item</span>
            </button>
          )}
        </div>
      </div>

      {/* Community Offers Section */}
      <div className="space-y-6">
        <h2 className="text-lg font-light text-brown-dark">
          Neighbor Offers ({offers.length})
        </h2>

        {offers.length === 0 ? (
          <div className="bg-white rounded-2xl border border-beige-light p-8 text-center text-xs text-brown-muted">
            No neighbors have made an offer on this request yet.
          </div>
        ) : (
          <div className="space-y-4">
            {offers.map((offer) => (
              <OfferCard
                key={offer.id}
                offer={offer}
                role={isPoster ? 'poster' : 'viewer'}
                onAccept={() => handleAcceptOffer(offer.id)}
                onDecline={() => handleDeclineOffer(offer.id)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Offer Modal */}
      <Modal
        isOpen={offerModalOpen}
        onClose={() => setOfferModalOpen(false)}
        title="Offer an Item to Neighbor"
      >
        <form onSubmit={handleMakeOffer} className="space-y-4 text-xs text-brown-dark">
          <div>
            <label className="block text-xs font-medium text-brown-dark mb-1">
              Select an item from your inventory (Optional)
            </label>
            <select
              value={selectedItemId}
              onChange={(e) => setSelectedItemId(e.target.value)}
              className="w-full border border-beige-light rounded-xl p-2.5 text-xs bg-white text-brown-dark focus:border-brown-rich focus:outline-hidden"
            >
              <option value="">-- Custom item not in inventory --</option>
              {userItems.map((item) => (
                <option key={item.id} value={item.id}>{item.title}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-brown-dark mb-1">
              Daily Fee (₹)
            </label>
            <input
              type="number"
              min="0"
              value={offeredFee}
              onChange={(e) => setOfferedFee(e.target.value)}
              className="w-full border border-beige-light rounded-xl p-2.5 text-xs text-brown-dark bg-white focus:border-brown-rich focus:outline-hidden"
            />
            <p className="text-[11px] text-brown-muted mt-1">Set to 0 to offer for free.</p>
          </div>

          <div>
            <label className="block text-xs font-medium text-brown-dark mb-1">
              Message to Requester *
            </label>
            <textarea
              rows={3}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="e.g. I have a 5-step ladder in my garage you can borrow this weekend..."
              className="w-full border border-beige-light rounded-xl p-3 text-xs text-brown-dark placeholder-brown-muted/60 focus:border-brown-rich focus:outline-hidden"
            />
          </div>

          <div className="pt-3 flex justify-end gap-2 border-t border-beige-light">
            <button
              type="button"
              onClick={() => setOfferModalOpen(false)}
              className="px-4 py-2 text-xs font-medium text-brown-muted hover:text-brown-dark"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submittingOffer}
              className="px-5 py-2 bg-brown-rich hover:bg-brown-hover text-white rounded-lg text-xs font-medium shadow-subtle transition-colors"
            >
              {submittingOffer ? 'Sending...' : 'Send Offer'}
            </button>
          </div>
        </form>
      </Modal>

    </div>
  );
}
