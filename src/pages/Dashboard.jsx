import React, { useState, useEffect } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../App';
import RequestCard from '../components/RequestCard';
import ItemCard from '../components/ItemCard';
import Modal from '../components/Modal';
import ChecklistForm from '../components/ChecklistForm';
import ChecklistComparison from '../components/ChecklistComparison';
import ContactReveal from '../components/ContactReveal';
import EmptyState from '../components/EmptyState';
import {
  Package,
  Inbox,
  Send,
  Plus,
  Sparkles,
} from 'lucide-react';

export default function Dashboard() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();

  const activeTab = searchParams.get('tab') || 'listings';

  const [loading, setLoading] = useState(false);
  const [myItems, setMyItems] = useState([]);
  const [incomingRequests, setIncomingRequests] = useState([]);
  const [outgoingRequests, setOutgoingRequests] = useState([]);

  // Modals & Checklist Flow State
  const [activeRequest, setActiveRequest] = useState(null);
  const [handoverModalOpen, setHandoverModalOpen] = useState(false);
  const [handoverForm, setHandoverForm] = useState({});

  const [returnModalOpen, setReturnModalOpen] = useState(false);
  const [handoverDataForReturn, setHandoverDataForReturn] = useState(null);
  const [returnForm, setReturnForm] = useState({});
  const [damageFee, setDamageFee] = useState(0);
  const [damageNotes, setDamageNotes] = useState('');

  const [commitmentModalOpen, setCommitmentModalOpen] = useState(false);
  const [agreeReturnDate, setAgreeReturnDate] = useState(false);
  const [agreeFeeDeposit, setAgreeFeeDeposit] = useState(false);

  const [contactModalOpen, setContactModalOpen] = useState(false);
  const [contactData, setContactData] = useState(null);

  const [comparisonModalOpen, setComparisonModalOpen] = useState(false);
  const [comparisonResult, setComparisonResult] = useState(null);

  const setTab = (tab) => {
    setSearchParams({ tab });
  };

  const loadData = async () => {
    if (!user) return;
    setLoading(true);
    try {
      if (activeTab === 'listings') {
        const res = await api.get(`/api/items?owner=${user.id}`);
        setMyItems(res.items || []);
      } else if (activeTab === 'incoming') {
        const res = await api.get('/api/requests/incoming');
        setIncomingRequests(res.requests || []);
      } else if (activeTab === 'outgoing') {
        const res = await api.get('/api/requests/outgoing');
        setOutgoingRequests(res.requests || []);
      }
    } catch (err) {
      showToast(err.message || 'Failed to load data', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [activeTab, user]);

  const handleAction = async (action, req) => {
    const requestId = req?.id || req;
    const currentReq = typeof req === 'object' ? req : [...incomingRequests, ...outgoingRequests].find(r => r.id === requestId);

    try {
      if (action === 'approve') {
        await api.patch(`/api/requests/${requestId}/approve`);
        showToast('Request approved! Awaiting borrower commitment.', 'success');
        loadData();
      } else if (action === 'decline') {
        await api.patch(`/api/requests/${requestId}/decline`);
        showToast('Request declined.', 'info');
        loadData();
      } else if (action === 'sign_commitment') {
        setActiveRequest(currentReq);
        setAgreeReturnDate(false);
        setAgreeFeeDeposit(false);
        setCommitmentModalOpen(true);
      } else if (action === 'handover') {
        setActiveRequest(currentReq);
        setHandoverForm({});
        setHandoverModalOpen(true);
      } else if (action === 'return_item') {
        await api.patch(`/api/requests/${requestId}/return`);
        showToast('Item marked as returned. Owner will verify condition.', 'success');
        loadData();
      } else if (action === 'inspect_return') {
        setActiveRequest(currentReq);
        const ch = await api.get(`/api/requests/${requestId}/checklists`);
        setHandoverDataForReturn(ch.handover);
        setReturnForm(ch.handover || {});
        setDamageFee(0);
        setDamageNotes('');
        setReturnModalOpen(true);
      } else if (action === 'view_contact') {
        setContactData({
          email: currentReq.owner_email || currentReq.borrower_email,
          phone: currentReq.owner_phone || currentReq.borrower_phone,
          rentalFee: currentReq.rental_fee,
          depositAmount: currentReq.deposit_amount,
          depositNote: currentReq.deposit_note,
        });
        setContactModalOpen(true);
      }
    } catch (err) {
      showToast(err.message || 'Action failed', 'error');
    }
  };

  const submitCommitment = async () => {
    if (!agreeReturnDate || !agreeFeeDeposit) {
      return showToast('You must agree to both terms to sign commitment.', 'error');
    }
    try {
      const res = await api.patch(`/api/requests/${activeRequest.id}/commit`);
      showToast('Return commitment signed! Contact details revealed.', 'success');
      setCommitmentModalOpen(false);
      setContactData(res.ownerContact);
      setContactModalOpen(true);
      loadData();
    } catch (err) {
      showToast(err.message || 'Failed to sign commitment', 'error');
    }
  };

  const submitHandover = async () => {
    try {
      await api.patch(`/api/requests/${activeRequest.id}/handover`, {
        checklist: handoverForm,
      });
      showToast('Handover checklist verified! Loan is active.', 'success');
      setHandoverModalOpen(false);
      loadData();
    } catch (err) {
      showToast(err.message || 'Failed to submit handover checklist', 'error');
    }
  };

  const submitReturn = async () => {
    try {
      const res = await api.patch(`/api/requests/${activeRequest.id}/confirm-return`, {
        checklist: returnForm,
        damage_fee: Number(damageFee),
        damage_notes: damageNotes,
      });

      setReturnModalOpen(false);
      setComparisonResult({
        request: res.request,
        comparison: res.comparison,
        handover: handoverDataForReturn,
        returned: returnForm,
      });
      setComparisonModalOpen(true);
      showToast('Return verification complete.', 'success');
      loadData();
    } catch (err) {
      showToast(err.message || 'Failed to complete return verification', 'error');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 sm:px-8 py-10 sm:py-14 space-y-10">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-beige-light">
        <div>
          <h1 className="text-3xl sm:text-4xl font-display font-semibold text-brown-dark tracking-tight">
            Member Operations Dashboard
          </h1>
          <p className="text-xs sm:text-sm text-brown-muted mt-1">
            Manage your shared neighborhood equipment, lending approvals, and return audits.
          </p>
        </div>

        <Link
          to="/items/new"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-brown-rich hover:bg-brown-hover text-white font-semibold text-xs rounded-xl shadow-subtle hover:shadow-card transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Share New Item</span>
        </Link>
      </div>

      {/* Modern Tabs */}
      <div className="flex border-b border-beige-light gap-2 overflow-x-auto scrollbar-none pb-0.5">
        <button
          onClick={() => setTab('listings')}
          className={`inline-flex items-center gap-2 py-3 px-4 text-xs font-semibold rounded-t-xl transition-all border-b-2 whitespace-nowrap ${
            activeTab === 'listings'
              ? 'border-brown-rich text-brown-dark bg-white shadow-subtle'
              : 'border-transparent text-brown-muted hover:text-brown-dark hover:bg-white/40'
          }`}
        >
          <Package className="w-4 h-4" />
          <span>My Inventory</span>
          <span className="px-2 py-0.5 rounded-full text-[10px] bg-beige-warm text-brown-dark font-bold">
            {myItems.length}
          </span>
        </button>

        <button
          onClick={() => setTab('incoming')}
          className={`inline-flex items-center gap-2 py-3 px-4 text-xs font-semibold rounded-t-xl transition-all border-b-2 whitespace-nowrap ${
            activeTab === 'incoming'
              ? 'border-brown-rich text-brown-dark bg-white shadow-subtle'
              : 'border-transparent text-brown-muted hover:text-brown-dark hover:bg-white/40'
          }`}
        >
          <Inbox className="w-4 h-4" />
          <span>Lending Requests</span>
          {incomingRequests.length > 0 && (
            <span className="px-2 py-0.5 rounded-full text-[10px] bg-brown-rich text-white font-bold">
              {incomingRequests.length}
            </span>
          )}
        </button>

        <button
          onClick={() => setTab('outgoing')}
          className={`inline-flex items-center gap-2 py-3 px-4 text-xs font-semibold rounded-t-xl transition-all border-b-2 whitespace-nowrap ${
            activeTab === 'outgoing'
              ? 'border-brown-rich text-brown-dark bg-white shadow-subtle'
              : 'border-transparent text-brown-muted hover:text-brown-dark hover:bg-white/40'
          }`}
        >
          <Send className="w-4 h-4" />
          <span>Borrow Commitments</span>
          {outgoingRequests.length > 0 && (
            <span className="px-2 py-0.5 rounded-full text-[10px] bg-beige-warm text-brown-dark font-bold">
              {outgoingRequests.length}
            </span>
          )}
        </button>
      </div>

      {/* Tab Contents */}
      {loading ? (
        <div className="flex justify-center py-24">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-beige-light border-t-brown-rich" />
        </div>
      ) : (
        <div>
          {/* Tab 1: My Inventory */}
          {activeTab === 'listings' && (
            <div>
              {myItems.length === 0 ? (
                <EmptyState
                  title="No items shared in your inventory"
                  message="Share tools, appliances, or books taking up shelf space with verified neighbors."
                  action="Share Your First Item"
                  onAction={() => navigate('/items/new')}
                />
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                  {myItems.map((item) => (
                    <ItemCard
                      key={item.id}
                      item={item}
                      onClick={() => navigate(`/items/${item.id}`)}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Tab 2: Incoming Requests */}
          {activeTab === 'incoming' && (
            <div className="space-y-4">
              {incomingRequests.length === 0 ? (
                <EmptyState
                  title="No incoming borrow requests"
                  message="When neighbors request to borrow items from your collection, they will appear here for review."
                />
              ) : (
                incomingRequests.map((req) => (
                  <RequestCard key={req.id} request={req} role="owner" onAction={handleAction} />
                ))
              )}
            </div>
          )}

          {/* Tab 3: Outgoing Requests */}
          {activeTab === 'outgoing' && (
            <div className="space-y-5">
              {outgoingRequests.length === 0 ? (
                <EmptyState
                  title="No active borrow requests"
                  message="Browse your community catalog to find tools, electronics, or equipment."
                  action="Explore Catalog"
                  onAction={() => navigate('/browse')}
                />
              ) : (
                outgoingRequests.map((req) => (
                  <div key={req.id} className="space-y-3">
                    <RequestCard request={req} role="borrower" onAction={handleAction} />

                    {['committed', 'handed_over', 'returned', 'confirmed'].includes(req.status) &&
                      req.owner_email && (
                        <ContactReveal
                          email={req.owner_email}
                          phone={req.owner_phone}
                          rentalFee={req.rental_fee}
                          depositAmount={req.deposit_amount}
                          depositNote={req.deposit_note}
                        />
                      )}
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      )}

      {/* Return Commitment Modal */}
      <Modal
        isOpen={commitmentModalOpen}
        onClose={() => setCommitmentModalOpen(false)}
        title="Sign Return Commitment & Unlock Contact"
      >
        {activeRequest && (
          <div className="space-y-4 text-xs text-brown-dark">
            <div className="p-4 bg-[#FAF8F5] border border-beige-light rounded-2xl leading-relaxed">
              By confirming, you legally commit to return the equipment on or before the committed deadline and settle nominal rates and refundable deposits directly with the owner.
            </div>

            <div className="p-4 bg-white border border-beige-light rounded-2xl space-y-2 shadow-2xs">
              <div className="flex justify-between">
                <span className="text-brown-muted">Item:</span>
                <strong className="font-semibold text-brown-dark">{activeRequest.item_title}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-brown-muted">Return Deadline:</span>
                <strong className="font-semibold text-brown-dark">{activeRequest.end_date}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-brown-muted">Rental Rate:</span>
                <strong className="font-semibold text-brown-dark">
                  {activeRequest.rental_fee > 0 ? `₹${activeRequest.rental_fee}/day` : 'Free to borrow'}
                </strong>
              </div>
              <div className="flex justify-between">
                <span className="text-brown-muted">Deposit:</span>
                <strong className="font-semibold text-brown-dark">₹{activeRequest.deposit_amount}</strong>
              </div>
            </div>

            <div className="space-y-2.5 pt-1">
              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={agreeReturnDate}
                  onChange={(e) => setAgreeReturnDate(e.target.checked)}
                  className="rounded border-beige-light text-brown-rich mt-0.5 focus:ring-brown-rich"
                />
                <span>
                  I commit to returning this item by <strong>{activeRequest.end_date}</strong> in verified baseline condition.
                </span>
              </label>

              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={agreeFeeDeposit}
                  onChange={(e) => setAgreeFeeDeposit(e.target.checked)}
                  className="rounded border-beige-light text-brown-rich mt-0.5 focus:ring-brown-rich"
                />
                <span>
                  I acknowledge direct offline settlement of fees and deposit of ₹{activeRequest.deposit_amount}.
                </span>
              </label>
            </div>

            <div className="pt-3 flex justify-end gap-2.5 border-t border-beige-light">
              <button
                onClick={() => setCommitmentModalOpen(false)}
                className="px-4 py-2 text-brown-muted hover:text-brown-dark"
              >
                Cancel
              </button>
              <button
                onClick={submitCommitment}
                disabled={!agreeReturnDate || !agreeFeeDeposit}
                className="px-5 py-2 bg-brown-rich hover:bg-brown-hover disabled:bg-beige-200 text-white rounded-xl font-semibold shadow-subtle transition-colors"
              >
                Sign & Reveal Contact
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Contact Revealed Modal */}
      <Modal
        isOpen={contactModalOpen}
        onClose={() => setContactModalOpen(false)}
        title="Owner Contact & Settlement"
      >
        {contactData && (
          <div className="space-y-4">
            <ContactReveal
              email={contactData.email}
              phone={contactData.phone}
              rentalFee={contactData.rentalFee}
              depositAmount={contactData.depositAmount}
              depositNote={contactData.depositNote}
            />
            <div className="text-right">
              <button
                onClick={() => setContactModalOpen(false)}
                className="px-5 py-2 bg-brown-rich text-white rounded-xl text-xs font-semibold shadow-subtle"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Handover Checklist Modal */}
      <Modal
        isOpen={handoverModalOpen}
        onClose={() => setHandoverModalOpen(false)}
        title="Handover Condition Checklist"
        size="lg"
      >
        {activeRequest && (
          <div className="space-y-4">
            <div className="p-4 bg-[#FAF8F5] border border-beige-light rounded-2xl text-xs text-brown-dark leading-relaxed">
              Verify the item's physical condition with the borrower present. This dual audit creates an unchangeable baseline for return inspection.
            </div>

            <ChecklistForm
              category={activeRequest.item_category || 'other'}
              onChange={setHandoverForm}
            />

            <div className="pt-3 flex justify-end gap-2.5 border-t border-beige-light">
              <button
                onClick={() => setHandoverModalOpen(false)}
                className="px-4 py-2 text-xs text-brown-muted hover:text-brown-dark"
              >
                Cancel
              </button>
              <button
                onClick={submitHandover}
                className="px-5 py-2.5 bg-brown-rich hover:bg-brown-hover text-white rounded-xl text-xs font-semibold shadow-subtle transition-colors"
              >
                Confirm Verification & Handover
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Return Checklist Modal */}
      <Modal
        isOpen={returnModalOpen}
        onClose={() => setReturnModalOpen(false)}
        title="Return Condition Audit & Settlement"
        size="lg"
      >
        {activeRequest && (
          <div className="space-y-4">
            <div className="p-4 bg-[#FAF8F5] border border-beige-light rounded-2xl text-xs text-brown-dark leading-relaxed">
              Inspect the item upon return. If condition matches handover, deposit is refunded in full. In case of scratches or damage, specify deduction.
            </div>

            <ChecklistForm
              category={activeRequest.item_category || 'other'}
              initialValues={returnForm}
              onChange={setReturnForm}
              title="Return Condition Audit"
            />

            {/* Damage Adjustment */}
            <div className="p-4 bg-[#FAF8F5] border border-beige-light rounded-2xl space-y-3">
              <h4 className="font-semibold text-xs text-brown-dark">
                Deposit Adjustment (If Condition Differs)
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-brown-dark mb-1">
                    Deduction Amount (₹) [Max: ₹{activeRequest.deposit_amount}]
                  </label>
                  <input
                    type="number"
                    min="0"
                    max={activeRequest.deposit_amount}
                    value={damageFee}
                    onChange={(e) => setDamageFee(e.target.value)}
                    className="w-full border border-beige-light rounded-xl p-2.5 text-xs text-brown-dark bg-white focus:border-brown-rich focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-brown-dark mb-1">
                    Remarks
                  </label>
                  <input
                    type="text"
                    value={damageNotes}
                    onChange={(e) => setDamageNotes(e.target.value)}
                    placeholder="e.g. Minor scratch on bottom base"
                    className="w-full border border-beige-light rounded-xl p-2.5 text-xs text-brown-dark bg-white focus:border-brown-rich focus:outline-hidden"
                  />
                </div>
              </div>
            </div>

            <div className="pt-3 flex justify-end gap-2.5 border-t border-beige-light">
              <button
                onClick={() => setReturnModalOpen(false)}
                className="px-4 py-2 text-xs text-brown-muted hover:text-brown-dark"
              >
                Cancel
              </button>
              <button
                onClick={submitReturn}
                className="px-5 py-2.5 bg-brown-rich hover:bg-brown-hover text-white rounded-xl text-xs font-semibold shadow-subtle transition-colors"
              >
                Complete Return & Settle
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Comparison Modal */}
      <Modal
        isOpen={comparisonModalOpen}
        onClose={() => setComparisonModalOpen(false)}
        title="Return Audit Summary"
        size="lg"
      >
        {comparisonResult && (
          <div className="space-y-4">
            <ChecklistComparison
              handoverChecklist={comparisonResult.handover}
              returnChecklist={comparisonResult.returned}
              damageFee={comparisonResult.request.damage_fee}
              damageNotes={comparisonResult.request.damage_notes}
            />

            <div className="text-right pt-2 border-t border-beige-light">
              <button
                onClick={() => setComparisonModalOpen(false)}
                className="px-5 py-2 bg-brown-rich text-white rounded-xl text-xs font-semibold shadow-subtle"
              >
                Close Audit
              </button>
            </div>
          </div>
        )}
      </Modal>

    </div>
  );
}
