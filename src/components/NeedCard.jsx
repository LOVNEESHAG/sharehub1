import React from 'react';
import StatusBadge from './StatusBadge';
import { ArrowRight } from 'lucide-react';

export default function NeedCard({ need, onClick }) {
  const urgencyLabels = {
    high: 'Urgent',
    medium: 'This week',
    low: 'Flexible',
  };

  return (
    <div
      onClick={onClick}
      className="group bg-white rounded-2xl border border-beige-light hover:border-beige-300 shadow-subtle hover:shadow-card transition-all duration-200 cursor-pointer overflow-hidden flex flex-col justify-between p-6 space-y-4"
    >
      <div className="space-y-3">
        {/* Top Badges */}
        <div className="flex items-center justify-between gap-2 flex-wrap text-[11px]">
          <span className="px-2 py-0.5 rounded-md bg-beige-50 text-brown-dark border border-beige-light font-medium">
            {urgencyLabels[need.urgency] || 'Needed'}
          </span>

          <span className="capitalize text-brown-muted">
            {need.category}
          </span>
        </div>

        {/* Title & Description */}
        <div>
          <h3 className="font-semibold text-base text-brown-dark group-hover:text-brown-rich transition-colors line-clamp-1">
            {need.title}
          </h3>
          <p className="text-xs text-brown-muted line-clamp-2 mt-1.5 leading-relaxed">
            {need.description}
          </p>
        </div>
      </div>

      {/* Footer Details */}
      <div className="pt-4 border-t border-beige-light flex items-center justify-between text-xs text-brown-muted">
        <div>
          <span>Posted by {need.requester_name}</span>
          {need.max_fee ? (
            <span className="block text-brown-dark font-medium mt-0.5">Budget: up to ₹{need.max_fee}</span>
          ) : (
            <span className="block text-brown-dark font-medium mt-0.5">Looking to borrow free</span>
          )}
        </div>

        <div className="h-7 w-7 rounded-full bg-white border border-beige-light group-hover:bg-brown-rich group-hover:border-brown-rich group-hover:text-white flex items-center justify-center text-brown-muted transition-colors">
          <ArrowRight className="w-3.5 h-3.5" />
        </div>
      </div>
    </div>
  );
}
