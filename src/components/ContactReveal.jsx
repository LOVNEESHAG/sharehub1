import React from 'react';
import { Mail, Phone, ShieldCheck } from 'lucide-react';

export default function ContactReveal({ email, phone, rentalFee, depositAmount, depositNote }) {
  return (
    <div className="bg-beige-50/70 border border-beige-light rounded-2xl p-6 space-y-4">
      <div className="flex items-center justify-between border-b border-beige-light pb-3">
        <div className="flex items-center gap-2">
          <div className="h-7 w-7 rounded-lg bg-brown-rich text-white flex items-center justify-center">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-semibold text-brown-dark">
              Verified Owner Contact & Settlement
            </h4>
            <p className="text-[11px] text-brown-muted">
              Released upon signed return commitment
            </p>
          </div>
        </div>
        <span className="text-[10px] font-medium text-brown-dark bg-white border border-beige-light px-2 py-0.5 rounded-full">
          Direct Settlement
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Contact Links */}
        <div className="space-y-2">
          <span className="text-[11px] font-medium text-brown-muted block">
            Owner Contact Details
          </span>
          <a
            href={`mailto:${email}`}
            className="flex items-center gap-2 p-2.5 bg-white rounded-xl border border-beige-light text-brown-dark hover:border-beige-300 transition-colors text-xs font-medium shadow-2xs group"
          >
            <Mail className="w-3.5 h-3.5 text-brown-rich" />
            <span className="truncate">{email}</span>
          </a>
          {phone && (
            <a
              href={`tel:${phone}`}
              className="flex items-center gap-2 p-2.5 bg-white rounded-xl border border-beige-light text-brown-dark hover:border-beige-300 transition-colors text-xs font-medium shadow-2xs group"
            >
              <Phone className="w-3.5 h-3.5 text-brown-rich" />
              <span>{phone}</span>
            </a>
          )}
        </div>

        {/* Agreed Terms */}
        <div className="space-y-2">
          <span className="text-[11px] font-medium text-brown-muted block">
            Financial Terms
          </span>
          <div className="p-3 bg-white rounded-xl border border-beige-light text-xs text-brown-dark space-y-1.5 shadow-2xs">
            <div className="flex justify-between">
              <span className="text-brown-muted">Rental Rate:</span>
              <strong className="font-medium">{rentalFee > 0 ? `₹${rentalFee}/day` : 'FREE'}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-brown-muted">Deposit:</span>
              <strong className="font-medium">₹{depositAmount}</strong>
            </div>
            {depositNote && (
              <div className="pt-1.5 border-t border-beige-light text-[11px] text-brown-muted italic">
                {depositNote}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
