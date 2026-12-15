import React from 'react';

export default function StatusBadge({ status, type = 'item' }) {
  const configs = {
    // Item Statuses
    available: {
      label: 'Available',
      style: 'bg-[#EDF3EE] text-[#2F4A33] border-[#CCE0D0]',
      dot: 'bg-[#3A6B43]',
    },
    borrowed: {
      label: 'Borrowed',
      style: 'bg-[#FAF3E8] text-[#7B5927] border-[#E8DAC0]',
      dot: 'bg-[#987236]',
    },
    unavailable: {
      label: 'Unavailable',
      style: 'bg-beige-100 text-brown-muted border-beige-200',
      dot: 'bg-brown-muted',
    },

    // Request Statuses
    pending: {
      label: 'Pending',
      style: 'bg-[#FAF3E8] text-[#7B5927] border-[#E8DAC0]',
      dot: 'bg-[#987236]',
    },
    approved: {
      label: 'Approved',
      style: 'bg-[#EDF3EE] text-[#2F4A33] border-[#CCE0D0]',
      dot: 'bg-[#3A6B43]',
    },
    committed: {
      label: 'Committed',
      style: 'bg-white text-brown-dark border-beige-light',
      dot: 'bg-brown-rich',
    },
    handed_over: {
      label: 'Active Loan',
      style: 'bg-white text-brown-dark border-beige-light',
      dot: 'bg-brown-rich',
    },
    returned: {
      label: 'Returned',
      style: 'bg-beige-50 text-brown-muted border-beige-light',
      dot: 'bg-brown-muted',
    },
    confirmed: {
      label: 'Completed',
      style: 'bg-[#EDF3EE] text-[#2F4A33] border-[#CCE0D0]',
      dot: 'bg-[#3A6B43]',
    },
    declined: {
      label: 'Declined',
      style: 'bg-beige-100 text-brown-muted border-beige-200',
      dot: 'bg-brown-muted',
    },
    cancelled: {
      label: 'Cancelled',
      style: 'bg-beige-100 text-brown-muted border-beige-200',
      dot: 'bg-brown-muted',
    },
  };

  const current = configs[status] || {
    label: status ? String(status).replace('_', ' ') : 'Unknown',
    style: 'bg-beige-50 text-brown-dark border-beige-light',
    dot: 'bg-brown-muted',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${current.style}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${current.dot}`} />
      <span className="capitalize">{current.label}</span>
    </span>
  );
}
