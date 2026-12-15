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
