import React from 'react';
import { Check, AlertCircle } from 'lucide-react';

export default function ChecklistComparison({
  handoverChecklist,
  returnChecklist,
  damageFee = 0,
  damageNotes = '',
}) {
  if (!handoverChecklist || !returnChecklist) {
    return (
      <div className="p-6 bg-beige-50 border border-beige-light rounded-xl text-center text-brown-muted text-xs">
        Audit comparison data is currently unavailable.
      </div>
    );
  }

  const fields = [
    { key: 'overall_condition', label: 'Overall Condition' },
    { key: 'cleanliness', label: 'Cleanliness Standard' },
    { key: 'completeness', label: 'Component Check' },
    {
      key: 'has_visible_damage',
      label: 'Visible Wear / Damage',
      format: (v) => (v ? 'Damage Detected' : 'No Damage'),
    },
    { key: 'functional_status', label: 'Operational Status' },
  ];

  let differencesCount = 0;

  const rows = fields.map((f) => {
    const hVal = handoverChecklist[f.key];
    const rVal = returnChecklist[f.key];
    const match = String(hVal) === String(rVal);
    if (!match) differencesCount++;

    return {
      label: f.label,
      handover: f.format ? f.format(hVal) : String(hVal || 'N/A'),
      returned: f.format ? f.format(rVal) : String(rVal || 'N/A'),
      match,
    };
  });

  return (
    <div className="space-y-4 text-xs">
      {/* Header */}
      <div className="flex items-center justify-between pb-2 border-b border-beige-light">
        <h4 className="font-medium text-brown-dark">
          Handover Baseline vs. Return Status
        </h4>
        <span className="text-[11px] text-brown-muted">
          Audited by Owner Verification
        </span>
      </div>

      {/* Audit Table */}
      <div className="overflow-x-auto rounded-xl border border-beige-light bg-white shadow-2xs">
        <table className="w-full text-left text-xs">
          <thead className="bg-beige-50/70 border-b border-beige-light text-brown-muted">
            <tr>
              <th className="py-2.5 px-4 font-medium">Parameter</th>
              <th className="py-2.5 px-4 font-medium">Handover State</th>
              <th className="py-2.5 px-4 font-medium">Return State</th>
              <th className="py-2.5 px-4 font-medium text-center">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-beige-light">
            {rows.map((row) => (
              <tr key={row.label} className={row.match ? 'hover:bg-beige-50/40' : 'bg-beige-50/60'}>
                <td className="py-2.5 px-4 font-medium text-brown-dark">{row.label}</td>
                <td className="py-2.5 px-4 text-brown-muted">{row.handover}</td>
                <td className="py-2.5 px-4 font-medium text-brown-dark">{row.returned}</td>
                <td className="py-2.5 px-4 text-center">
                  {row.match ? (
                    <span className="inline-flex items-center gap-1 text-[11px] text-brown-dark font-medium">
                      <Check className="w-3.5 h-3.5 text-brown-rich" />
                      Matched
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[11px] text-brown-rich font-medium">
                      <AlertCircle className="w-3.5 h-3.5" />
                      Changed
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Outcome Summary */}
      <div className="p-4 rounded-xl bg-beige-50 border border-beige-light space-y-2">
        <div className="flex items-center justify-between">
          <span className="font-medium text-brown-dark">
            {differencesCount === 0
              ? 'Condition perfectly matches baseline. Full deposit released.'
              : `${differencesCount} condition differences recorded.`}
          </span>
          <span className="font-semibold text-brown-dark">
            {damageFee > 0 ? `Deduction: ₹${damageFee}` : 'Zero Deduction'}
          </span>
        </div>
        {damageNotes && (
          <p className="text-[11px] text-brown-muted italic">
            Remarks: "{damageNotes}"
          </p>
        )}
      </div>
    </div>
  );
}
