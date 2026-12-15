import React from 'react';
import StatusBadge from './StatusBadge';
import { Check, X } from 'lucide-react';

export default function OfferCard({ offer, role = 'poster', onAccept, onDecline }) {
  const isPoster = role === 'poster';
  const isPending = offer.status === 'pending';

  return (
    <div className="bg-white rounded-xl border border-beige-light p-5 shadow-subtle space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h4 className="text-xs font-semibold text-brown-dark">{offer.offerer_name}</h4>
          <div className="flex items-center gap-2 mt-0.5 text-xs text-brown-muted">
            <span className="font-medium text-brown-dark">
              {offer.offered_fee > 0 ? `₹${offer.offered_fee} /day` : 'Free to borrow'}
            </span>
            {offer.item_title && (
              <>
                <span>•</span>
                <span>{offer.item_title}</span>
              </>
            )}
          </div>
        </div>

        <StatusBadge status={offer.status} type="need" />
      </div>

      <div className="p-3 bg-beige-50 rounded-lg text-xs text-brown-dark leading-relaxed border border-beige-light">
        "{offer.message}"
      </div>

      {isPoster && isPending && (
        <div className="flex items-center justify-end gap-2 pt-2 border-t border-beige-light">
          <button
            onClick={onDecline}
            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-brown-muted hover:text-brown-dark transition-colors"
          >
            <X className="w-3.5 h-3.5" />
            <span>Decline</span>
          </button>
          <button
            onClick={onAccept}
            className="inline-flex items-center gap-1 px-3.5 py-1.5 text-xs font-medium text-white bg-brown-rich hover:bg-brown-hover rounded-lg shadow-subtle transition-colors"
          >
            <Check className="w-3.5 h-3.5" />
            <span>Accept Offer</span>
          </button>
        </div>
      )}
    </div>
  );
}
