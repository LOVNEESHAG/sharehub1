import React, { useState, useEffect } from 'react';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../App';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import ChecklistComparison from '../components/ChecklistComparison';
import EmptyState from '../components/EmptyState';
import { Check } from 'lucide-react';

export default function History() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterRole, setFilterRole] = useState('all');

  // Checklist inspection modal
  const [selectedTx, setSelectedTx] = useState(null);
  const [checklists, setChecklists] = useState(null);
  const [loadingChecklists, setLoadingChecklists] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const res = await api.get('/api/history');
      setTransactions(res.transactions || []);
    } catch (err) {
      showToast(err.message || 'Failed to load transaction history', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [user]);

  const viewChecklists = async (tx) => {
    setSelectedTx(tx);
    setLoadingChecklists(true);
    setModalOpen(true);
    try {
      const res = await api.get(`/api/requests/${tx.id}/checklists`);
      setChecklists(res);
    } catch (err) {
      showToast(err.message || 'Failed to load checklists', 'error');
    } finally {
      setLoadingChecklists(false);
    }
  };

  const filtered = transactions.filter((tx) => {
    if (filterRole === 'lender') return tx.role === 'lender';
    if (filterRole === 'borrower') return tx.role === 'borrower';
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-6 sm:px-8 py-12 sm:py-16 space-y-10">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-beige-light">
        <div>
          <h1 className="text-3xl font-light text-brown-dark tracking-tight">
            History & Records
          </h1>
          <p className="text-xs text-brown-muted mt-1">
            Archived records of completed neighborhood loans and condition audits.
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex gap-1.5 self-start sm:self-auto text-xs">
          <button
            onClick={() => setFilterRole('all')}
            className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
              filterRole === 'all'
                ? 'bg-brown-rich text-white'
                : 'bg-white border border-beige-light text-brown-muted hover:text-brown-dark'
            }`}
          >
            All ({transactions.length})
          </button>
          <button
            onClick={() => setFilterRole('lender')}
            className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
              filterRole === 'lender'
                ? 'bg-brown-rich text-white'
                : 'bg-white border border-beige-light text-brown-muted hover:text-brown-dark'
            }`}
          >
            As Lender
          </button>
          <button
            onClick={() => setFilterRole('borrower')}
            className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
              filterRole === 'borrower'
                ? 'bg-brown-rich text-white'
                : 'bg-white border border-beige-light text-brown-muted hover:text-brown-dark'
            }`}
          >
            As Borrower
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-beige-light border-t-brown-rich" />
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No completed records yet"
          message="Once you borrow or share items and finalize inspection, completed records will be archived here."
        />
      ) : (
        <div className="bg-white rounded-2xl border border-beige-light overflow-hidden shadow-subtle">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs divide-y divide-beige-light">
              <thead className="bg-beige-50/70 text-brown-muted font-medium">
                <tr>
                  <th className="px-5 py-3">Item</th>
                  <th className="px-5 py-3">Counterparty</th>
                  <th className="px-5 py-3">Role</th>
                  <th className="px-5 py-3">Dates</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Reconciliation</th>
                  <th className="px-5 py-3 text-right">Audit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-beige-light bg-white text-brown-dark">
                {filtered.map((tx) => (
                  <tr key={tx.id} className="hover:bg-beige-50/40 transition-colors">
                    <td className="px-5 py-3.5 font-medium">
                      {tx.item_title}
                    </td>
                    <td className="px-5 py-3.5 text-brown-muted">
                      {tx.role === 'lender' ? tx.borrower_name : tx.owner_name}
                    </td>
                    <td className="px-5 py-3.5 capitalize text-brown-muted">
                      {tx.role}
                    </td>
                    <td className="px-5 py-3.5 text-brown-muted">
                      {tx.start_date} → {tx.end_date}
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={tx.status} type="request" />
                    </td>
                    <td className="px-5 py-3.5">
                      {tx.has_damage ? (
                        <span className="text-brown-rich font-medium">
                          Deduction: ₹{tx.damage_fee}
                        </span>
                      ) : (
                        <span className="text-brown-dark inline-flex items-center gap-1">
                          <Check className="w-3.5 h-3.5 text-brown-rich" /> Full Refund
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      {tx.status === 'confirmed' ? (
                        <button
                          onClick={() => viewChecklists(tx)}
                          className="px-3 py-1 bg-beige-50 hover:bg-beige-light text-brown-dark rounded-md text-xs font-medium border border-beige-light transition-colors"
                        >
                          View Delta
                        </button>
                      ) : (
                        <span className="text-brown-muted text-[11px]">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Checklist Audit Delta Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Verification Audit Comparison"
        size="lg"
      >
        {loadingChecklists ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-2 border-beige-light border-t-brown-rich" />
          </div>
        ) : checklists ? (
          <div className="space-y-4">
            <ChecklistComparison
              handoverChecklist={checklists.handover}
              returnChecklist={checklists.returned}
              damageFee={selectedTx?.damage_fee || 0}
              damageNotes={selectedTx?.damage_notes || ''}
            />
            <div className="text-right pt-2 border-t border-beige-light">
              <button
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 bg-brown-rich text-white rounded-lg text-xs font-medium"
              >
                Close
              </button>
            </div>
          </div>
        ) : (
          <p className="text-xs text-brown-muted text-center py-8">No audit logs recorded for this loan.</p>
        )}
      </Modal>

    </div>
  );
}
