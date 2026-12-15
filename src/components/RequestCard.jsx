import React from 'react';
import StatusBadge from './StatusBadge';
import {
  Calendar,
  User,
  AlertTriangle,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Clock,
  ArrowRight,
  Shield,
} from 'lucide-react';

export default function RequestCard({ request, role = 'owner', onAction }) {
  const isOwner = role === 'owner';
  const otherPartyName = isOwner ? request.borrower_name : request.owner_name;

  const todayStr = new Date().toISOString().split('T')[0];
  const isOverdue = request.status === 'handed_over' && request.end_date < todayStr;

  return (
    <div className="bg-white rounded-2xl border border-beige-light shadow-subtle hover:shadow-card transition-all duration-200 overflow-hidden">
      {/* Header bar */}
      <div className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-beige-light bg-beige-50/40">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h3 className="font-semibold text-base text-brown-dark">{request.item_title}</h3>
            <StatusBadge status={request.status} type="request" />
            {isOverdue && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 text-xs font-medium bg-brown-rich text-white rounded-full">
                <AlertTriangle className="w-3 h-3" />
                Overdue
              </span>
            )}
          </div>
          <div className="flex items-center gap-3 text-xs text-brown-muted mt-1.5 flex-wrap">
            <span className="flex items-center gap-1 text-brown-dark">
              <User className="w-3 h-3 text-brown-muted" />
              <span>{isOwner ? `Borrower: ${otherPartyName}` : `Lender: ${otherPartyName}`}</span>
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Calendar className="w-3 h-3 text-brown-muted" />
              <span>
                {request.start_date} → {request.end_date}
              </span>
            </span>
            <span>•</span>
            <span>Rate: ₹{request.rental_fee}/day (₹{request.deposit_amount} deposit)</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          {/* Owner actions */}
          {isOwner && request.status === 'pending' && (
            <>
              <button
                onClick={() => onAction('approve', request)}
                className="px-3 py-1.5 bg-brown-rich hover:bg-brown-hover text-white text-xs font-medium rounded-lg transition-colors shadow-subtle"
              >
                Approve Request
              </button>
              <button
                onClick={() => onAction('decline', request)}
                className="px-3 py-1.5 border border-beige-light text-brown-muted hover:text-brown-dark hover:bg-beige-50 text-xs font-medium rounded-lg transition-colors"
              >
                Decline
              </button>
            </>
          )}

          {isOwner && request.status === 'committed' && (
            <button
              onClick={() => onAction('handover', request)}
              className="px-3 py-1.5 bg-brown-rich hover:bg-brown-hover text-white text-xs font-medium rounded-lg transition-colors shadow-subtle"
            >
              Start Handover Checklist
            </button>
          )}

          {isOwner && request.status === 'returned' && (
            <button
              onClick={() => onAction('inspect_return', request)}
              className="px-3 py-1.5 bg-brown-rich hover:bg-brown-hover text-white text-xs font-medium rounded-lg transition-colors shadow-subtle"
            >
              Verify Return & Settle
            </button>
          )}

          {/* Borrower actions */}
          {!isOwner && request.status === 'approved' && (
            <button
              onClick={() => onAction('sign_commitment', request)}
              className="px-3 py-1.5 bg-brown-rich hover:bg-brown-hover text-white text-xs font-medium rounded-lg transition-colors shadow-subtle"
            >
              Sign Return Commitment
            </button>
          )}

          {!isOwner && request.status === 'handed_over' && (
            <button
              onClick={() => onAction('return_item', request)}
              className="px-3 py-1.5 bg-brown-rich hover:bg-brown-hover text-white text-xs font-medium rounded-lg transition-colors shadow-subtle"
            >
              Submit Return Checklist
            </button>
          )}

          {/* Contact unlock button */}
          {['committed', 'handed_over', 'returned', 'confirmed'].includes(request.status) && (
            <button
              onClick={() => onAction('view_contact', request)}
              className="px-3 py-1.5 bg-white border border-beige-light hover:border-beige-300 text-brown-dark text-xs font-medium rounded-lg transition-colors"
            >
              Contact Details
            </button>
          )}
        </div>
      </div>

      {/* Body Details */}
      {request.message && (
        <div className="px-5 py-3 text-xs text-brown-muted bg-white border-b border-beige-light">
          <span className="font-medium text-brown-dark">Note:</span> "{request.message}"
        </div>
      )}
    </div>
  );
}
