import React, { useState, useEffect } from 'react';

export const checklistConfig = {
  common: [
    { key: 'overall_condition', label: 'Overall Condition', type: 'select', options: ['New', 'Like New', 'Good', 'Fair', 'Worn'], required: true },
    { key: 'cleanliness', label: 'Cleanliness', type: 'select', options: ['Clean', 'Minor Marks', 'Needs Cleaning'], required: true },
    { key: 'completeness', label: 'All Parts Present', type: 'select', options: ['All Parts Present', 'Missing Parts'], required: true },
    { key: 'completeness_note', label: 'Missing Parts Detail', type: 'text', showIf: { completeness: 'Missing Parts' } },
    { key: 'has_visible_damage', label: 'Visible Damage', type: 'boolean', required: true },
    { key: 'damage_description', label: 'Damage Description', type: 'text', showIf: { has_visible_damage: true } },
    { key: 'functional_status', label: 'Functional Status', type: 'select', options: ['Fully Working', 'Partially Working', 'Not Tested'], required: true },
    { key: 'additional_notes', label: 'Additional Notes', type: 'textarea' },
  ],
  category_fields: {
    books: [
      { key: 'cover_condition', label: 'Cover Condition', type: 'select', options: ['Intact', 'Bent Corners', 'Torn'], required: true },
      { key: 'page_condition', label: 'Page Condition', type: 'select', options: ['Clean', 'Highlighted/Written', 'Dog-eared'], required: true },
      { key: 'spine_condition', label: 'Spine Condition', type: 'select', options: ['Tight', 'Loose', 'Broken'], required: true },
    ],
    electronics: [
      { key: 'battery_health', label: 'Battery Health', type: 'select', options: ['Good', 'Degraded', 'Dead/NA'], required: true },
      { key: 'screen_condition', label: 'Screen Condition', type: 'select', options: ['No Scratches', 'Minor Scratches', 'Cracked/NA'], required: true },
      { key: 'charger_included', label: 'Charger Included', type: 'boolean', required: true },
      { key: 'power_on_test', label: 'Powers On', type: 'select', options: ['Pass', 'Fail'], required: true },
    ],
    tools: [
      { key: 'blade_sharpness', label: 'Blade/Bit Sharpness', type: 'select', options: ['Sharp', 'Dull', 'Needs Replacement/NA'], required: true },
      { key: 'rust_level', label: 'Rust Level', type: 'select', options: ['None', 'Surface Rust', 'Heavy Rust'], required: true },
      { key: 'safety_ok', label: 'Safety Features Working', type: 'boolean', required: true },
    ],
    sports: [
      { key: 'inflation', label: 'Inflation/Tension', type: 'select', options: ['Proper', 'Low', 'Flat/NA'], required: true },
      { key: 'grip_condition', label: 'Grip Condition', type: 'select', options: ['Good', 'Worn', 'Needs Replacing'], required: true },
      { key: 'size_notes', label: 'Size/Fit Notes', type: 'text' },
    ],
    kitchen: [
      { key: 'nonstick_condition', label: 'Non-Stick Coating', type: 'select', options: ['Intact', 'Scratched', 'Peeling/NA'], required: true },
      { key: 'stain_level', label: 'Stain Level', type: 'select', options: ['None', 'Minor', 'Heavy'], required: true },
      { key: 'food_safe', label: 'Food-Safe', type: 'boolean', required: true },
    ],
    garden: [
      { key: 'blade_condition', label: 'Blade Condition', type: 'select', options: ['Sharp', 'Dull', 'Damaged/NA'], required: true },
      { key: 'motor_working', label: 'Motor Working', type: 'select', options: ['Yes', 'No', 'N/A'], required: true },
    ],
    other: [],
  },
};

export default function ChecklistForm({
  category = 'other',
  initialValues = {},
  onChange = () => {},
  disabled = false,
  title = ''
}) {
  const [values, setValues] = useState({
    overall_condition: 'Good',
    cleanliness: 'Clean',
    completeness: 'All Parts Present',
    completeness_note: '',
    has_visible_damage: false,
    damage_description: '',
    functional_status: 'Fully Working',
    additional_notes: '',
    category_fields: {},
    owner_notes: '',
    ...initialValues,
  });

  useEffect(() => {
    if (initialValues && Object.keys(initialValues).length > 0) {
      setValues((prev) => ({
        ...prev,
        ...initialValues,
        category_fields: {
          ...(prev.category_fields || {}),
          ...(initialValues.category_fields || {})
        }
      }));
    }
  }, [initialValues]);

  const updateField = (key, val) => {
    const updated = { ...values, [key]: val };
    setValues(updated);
    onChange(updated);
  };

  const updateCategoryField = (key, val) => {
    const updated = {
      ...values,
      category_fields: {
        ...(values.category_fields || {}),
        [key]: val,
      },
    };
    setValues(updated);
    onChange(updated);
  };

  const catFields = checklistConfig.category_fields[category.toLowerCase()] || [];

  return (
    <div className="space-y-6 text-xs text-brown-dark">
      {title && <h3 className="text-sm font-medium text-brown-dark border-b border-beige-light pb-2">{title}</h3>}

      {/* Common Verification Fields */}
      <div className="space-y-4">
        <h4 className="text-[11px] font-medium uppercase tracking-wider text-brown-muted">General Condition</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-brown-dark mb-1">Overall Condition *</label>
            <select
              disabled={disabled}
              value={values.overall_condition}
              onChange={(e) => updateField('overall_condition', e.target.value)}
              className="w-full border border-beige-light rounded-xl px-3 py-2 text-xs bg-white text-brown-dark focus:border-brown-rich focus:outline-hidden disabled:bg-beige-50"
            >
              {['New', 'Like New', 'Good', 'Fair', 'Worn'].map((opt) => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-brown-dark mb-1">Cleanliness *</label>
            <select
              disabled={disabled}
              value={values.cleanliness}
              onChange={(e) => updateField('cleanliness', e.target.value)}
              className="w-full border border-beige-light rounded-xl px-3 py-2 text-xs bg-white text-brown-dark focus:border-brown-rich focus:outline-hidden disabled:bg-beige-50"
            >
              {['Clean', 'Minor Marks', 'Needs Cleaning'].map((opt) => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-brown-dark mb-1">All Parts Present? *</label>
            <select
              disabled={disabled}
              value={values.completeness}
              onChange={(e) => updateField('completeness', e.target.value)}
              className="w-full border border-beige-light rounded-xl px-3 py-2 text-xs bg-white text-brown-dark focus:border-brown-rich focus:outline-hidden disabled:bg-beige-50"
            >
              <option value="All Parts Present">All Parts Present</option>
              <option value="Missing Parts">Missing Parts</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-brown-dark mb-1">Functional Status *</label>
            <select
              disabled={disabled}
              value={values.functional_status}
              onChange={(e) => updateField('functional_status', e.target.value)}
              className="w-full border border-beige-light rounded-xl px-3 py-2 text-xs bg-white text-brown-dark focus:border-brown-rich focus:outline-hidden disabled:bg-beige-50"
            >
              {['Fully Working', 'Partially Working', 'Not Tested'].map((opt) => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          </div>
        </div>

        {values.completeness === 'Missing Parts' && (
          <div>
            <label className="block text-xs font-medium text-brown-dark mb-1">Specify Missing Parts</label>
            <input
              type="text"
              disabled={disabled}
              value={values.completeness_note || ''}
              onChange={(e) => updateField('completeness_note', e.target.value)}
              placeholder="e.g. Charging cable missing, 1 drill bit only"
              className="w-full border border-beige-light rounded-xl px-3 py-2 text-xs bg-white text-brown-dark focus:border-brown-rich focus:outline-hidden disabled:bg-beige-50"
            />
          </div>
        )}

        <div className="pt-2">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              disabled={disabled}
              checked={values.has_visible_damage}
              onChange={(e) => updateField('has_visible_damage', e.target.checked)}
              className="rounded border-beige-light text-brown-rich focus:ring-brown-rich"
            />
            <span className="text-xs font-medium text-brown-dark">Has visible scratches, cracks, or wear</span>
          </label>
        </div>

        {values.has_visible_damage && (
          <div>
            <label className="block text-xs font-medium text-brown-dark mb-1">Damage Description</label>
            <input
              type="text"
              disabled={disabled}
              value={values.damage_description || ''}
              onChange={(e) => updateField('damage_description', e.target.value)}
              placeholder="e.g. Minor scratch on bottom base"
              className="w-full border border-beige-light rounded-xl px-3 py-2 text-xs bg-white text-brown-dark focus:border-brown-rich focus:outline-hidden disabled:bg-beige-50"
            />
          </div>
        )}
      </div>

      {/* Category Specific Checklist */}
      {catFields.length > 0 && (
        <div className="space-y-4 pt-4 border-t border-beige-light">
          <h4 className="text-[11px] font-medium uppercase tracking-wider text-brown-muted">
            {category} Technical Checklist
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {catFields.map((field) => (
              <div key={field.key}>
                <label className="block text-xs font-medium text-brown-dark mb-1">
                  {field.label} {field.required && '*'}
                </label>
                {field.type === 'select' ? (
                  <select
                    disabled={disabled}
                    value={values.category_fields?.[field.key] || field.options[0]}
                    onChange={(e) => updateCategoryField(field.key, e.target.value)}
                    className="w-full border border-beige-light rounded-xl px-3 py-2 text-xs bg-white text-brown-dark focus:border-brown-rich focus:outline-hidden disabled:bg-beige-50"
                  >
                    {field.options.map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                ) : field.type === 'boolean' ? (
                  <div className="pt-2">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        disabled={disabled}
                        checked={!!values.category_fields?.[field.key]}
                        onChange={(e) => updateCategoryField(field.key, e.target.checked)}
                        className="rounded border-beige-light text-brown-rich focus:ring-brown-rich"
                      />
                      <span className="text-xs font-medium text-brown-dark">{field.label}</span>
                    </label>
                  </div>
                ) : (
                  <input
                    type="text"
                    disabled={disabled}
                    value={values.category_fields?.[field.key] || ''}
                    onChange={(e) => updateCategoryField(field.key, e.target.value)}
                    className="w-full border border-beige-light rounded-xl px-3 py-2 text-xs bg-white text-brown-dark focus:border-brown-rich focus:outline-hidden disabled:bg-beige-50"
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Additional Notes */}
      <div className="pt-2">
        <label className="block text-xs font-medium text-brown-dark mb-1">Remarks or Special Care</label>
        <textarea
          rows={2}
          disabled={disabled}
          value={values.additional_notes || ''}
          onChange={(e) => updateField('additional_notes', e.target.value)}
          placeholder="Any special handling instructions or existing baseline notes..."
          className="w-full border border-beige-light rounded-xl p-3 text-xs bg-white text-brown-dark placeholder-brown-muted/60 focus:border-brown-rich focus:outline-hidden disabled:bg-beige-50"
        />
      </div>
    </div>
  );
}
