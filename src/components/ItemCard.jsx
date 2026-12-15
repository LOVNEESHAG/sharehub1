import React from 'react';
import StatusBadge from './StatusBadge';
import {
  MapPin,
  ArrowRight,
  BookOpen,
  Wrench,
  Smartphone,
  Dumbbell,
  UtensilsCrossed,
  Flower2,
  Package,
  Sparkles,
  ShieldCheck,
} from 'lucide-react';

const categoryIcons = {
  books: BookOpen,
  tools: Wrench,
  electronics: Smartphone,
  sports: Dumbbell,
  kitchen: UtensilsCrossed,
  garden: Flower2,
  other: Package,
};

export default function ItemCard({ item, onClick }) {
  const CategoryIcon = categoryIcons[item.category] || Package;

  const conditionText =
    typeof item.condition === 'string'
      ? item.condition
      : item.condition?.overall_condition || 'Good';

  return (
    <div
      onClick={onClick}
      className="group bg-white rounded-3xl border border-beige-light hover:border-beige-300 transition-all duration-300 cursor-pointer overflow-hidden flex flex-col justify-between shadow-subtle hover:shadow-hover hover:-translate-y-1"
    >
      <div>
        {/* Photo Container with Overlays */}
        <div className="relative aspect-4/3 w-full bg-[#FAF8F5] overflow-hidden border-b border-beige-light">
          {item.image_url ? (
            <img
              src={item.image_url}
              alt={item.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-brown-muted/40 bg-[#FAF8F5]">
              <CategoryIcon className="w-12 h-12 stroke-1" />
              <span className="text-[10px] uppercase tracking-widest font-medium mt-2 text-brown-muted">
                {item.category}
              </span>
            </div>
          )}

          {/* Floating Category Tag */}
          <div className="absolute top-3.5 left-3.5 flex items-center gap-1.5 px-3 py-1 bg-white/95 backdrop-blur-xs rounded-xl text-xs font-semibold text-brown-dark border border-beige-light shadow-2xs">
            <CategoryIcon className="w-3.5 h-3.5 text-brown-rich" />
            <span className="capitalize">{item.category}</span>
          </div>

          {/* Floating Availability Status */}
          <div className="absolute top-3.5 right-3.5">
            <StatusBadge status={item.status} type="item" />
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-3.5">
          <div>
            <h3 className="font-display font-semibold text-base text-brown-dark group-hover:text-brown-rich transition-colors line-clamp-1 leading-snug">
              {item.title}
            </h3>
            {item.description && (
              <p className="text-xs text-brown-muted line-clamp-2 mt-1.5 leading-relaxed">
                {item.description}
              </p>
            )}
          </div>

          {/* Condition & Owner Location Badges */}
          <div className="flex items-center gap-2 pt-1 flex-wrap">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium bg-beige-50 border border-beige-light text-brown-dark">
              <Sparkles className="w-3 h-3 text-brown-rich" />
              <span>{conditionText}</span>
            </span>

            {item.owner_location && (
              <span className="inline-flex items-center gap-1 text-[11px] text-brown-muted truncate max-w-[170px]">
                <MapPin className="w-3 h-3 text-brown-muted shrink-0" />
                <span className="truncate">{item.owner_location}</span>
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Footer Price & Action */}
      <div className="px-6 py-4 border-t border-beige-light bg-[#FAF8F5]/60 flex items-center justify-between">
        <div>
          <div className="text-[10px] uppercase font-bold tracking-wider text-brown-muted">
            Daily Rental
          </div>
          <div className="flex items-baseline gap-1.5 mt-0.5">
            {item.rental_fee > 0 ? (
              <span className="text-base font-bold text-brown-dark font-display">
                ₹{item.rental_fee}
                <span className="text-xs font-normal text-brown-muted"> /day</span>
              </span>
            ) : (
              <span className="text-sm font-bold text-brown-rich">
                Free to borrow
              </span>
            )}
            {item.deposit_amount > 0 && (
              <span className="text-[11px] text-brown-muted">
                (₹{item.deposit_amount} dep.)
              </span>
            )}
          </div>
        </div>

        <div className="w-8 h-8 rounded-full bg-white border border-beige-light group-hover:bg-brown-rich group-hover:border-brown-rich group-hover:text-white flex items-center justify-center text-brown-dark transition-all duration-200 shadow-2xs">
          <ArrowRight className="w-4 h-4" />
        </div>
      </div>
    </div>
  );
}
