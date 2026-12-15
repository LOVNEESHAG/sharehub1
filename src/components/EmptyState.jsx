import React from 'react';
import { PackageSearch } from 'lucide-react';

export default function EmptyState({
  title = 'No records found',
  message = 'There are no items matching this criteria right now.',
  icon: Icon = PackageSearch,
  action,
  onAction,
}) {
  return (
    <div className="p-12 text-center bg-white rounded-2xl border border-beige-light shadow-subtle flex flex-col items-center justify-center space-y-3 max-w-lg mx-auto">
      <div className="h-12 w-12 rounded-xl bg-beige-50 border border-beige-light flex items-center justify-center text-brown-muted">
        {typeof Icon === 'string' ? (
          <span className="text-xl">{Icon}</span>
        ) : (
          <Icon className="w-6 h-6 text-brown-muted stroke-1" />
        )}
      </div>

      <div className="space-y-1">
        <h3 className="font-medium text-sm text-brown-dark">{title}</h3>
        <p className="text-xs text-brown-muted max-w-sm leading-relaxed">{message}</p>
      </div>

      {action && onAction && (
        <button
          onClick={onAction}
          className="mt-2 px-4 py-2 text-xs font-medium text-white bg-brown-rich hover:bg-brown-hover rounded-lg shadow-subtle transition-colors"
        >
          {action}
        </button>
      )}
    </div>
  );
}
