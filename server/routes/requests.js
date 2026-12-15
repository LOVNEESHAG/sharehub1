import express from 'express';
import db from '../db.js';
import { requireVerified } from '../middleware/auth.js';
import { checklistConfig } from '../checklistConfig.js';

const router = express.Router();

// POST / (Create borrow request)
router.post('/', requireVerified, (req, res) => {
  const { item_id, start_date, end_date, message = '' } = req.body;

  if (!item_id || !start_date || !end_date) {
    return res.status(400).json({ error: 'Item ID, start date, and end date are required.' });
  }

  const item = db.prepare('SELECT * FROM items WHERE id = ?').get(item_id);
  if (!item) {
    return res.status(404).json({ error: 'Item not found.' });
  }
  if (item.owner_id === req.user.id) {
    return res.status(400).json({ error: 'You cannot borrow your own item.' });
  }
  if (item.status !== 'available') {
    return res.status(400).json({ error: 'This item is currently not available.' });
  }

  const start = new Date(start_date);
  const end = new Date(end_date);
  const now = new Date();
  now.setHours(0, 0, 0, 0);

  if (start < now) {
    return res.status(400).json({ error: 'Start date cannot be in the past.' });
  }
  if (end < start) {
    return res.status(400).json({ error: 'End date must be on or after start date.' });
  }

  const diffDays = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
  if (diffDays > 30) {
    return res.status(400).json({ error: 'Borrow duration cannot exceed 30 days.' });
  }

  // Check existing active request by same user
  const existing = db.prepare(`
    SELECT id FROM borrow_requests 
    WHERE item_id = ? AND borrower_id = ? AND status IN ('pending', 'approved', 'committed', 'handed_over')
  `).get(item_id, req.user.id);
  if (existing) {
    return res.status(400).json({ error: 'You already have an active request for this item.' });
  }

  const result = db.prepare(`
    INSERT INTO borrow_requests (item_id, borrower_id, start_date, end_date, message, status)
    VALUES (?, ?, ?, ?, ?, 'pending')
  `).run(item_id, req.user.id, start_date, end_date, message.trim());

  const newRequest = db.prepare('SELECT * FROM borrow_requests WHERE id = ?').get(result.lastInsertRowid);
  return res.status(201).json({ request: newRequest });
});

// GET /incoming (Requests on items owned by current user)
router.get('/incoming', requireVerified, (req, res) => {
  const requests = db.prepare(`
    SELECT 
      r.*,
      i.title as item_title,
      i.category as item_category,
      i.image_url as item_image_url,
      i.rental_fee,
      i.deposit_amount,
      i.deposit_note,
      u.name as borrower_name,
      u.email as borrower_email,
      u.phone as borrower_phone
    FROM borrow_requests r
    JOIN items i ON r.item_id = i.id
    JOIN users u ON r.borrower_id = u.id
    WHERE i.owner_id = ?
    ORDER BY r.created_at DESC
  `).all(req.user.id);

  return res.json({ requests });
});

// GET /outgoing (Requests made by current user)
router.get('/outgoing', requireVerified, (req, res) => {
  const requests = db.prepare(`
    SELECT 
      r.*,
      i.title as item_title,
      i.category as item_category,
      i.image_url as item_image_url,
      i.rental_fee,
      i.deposit_amount,
      i.deposit_note,
      u.name as owner_name,
      CASE 
        WHEN r.status IN ('committed', 'handed_over', 'returned', 'confirmed') THEN u.email 
        ELSE '' 
      END as owner_email,
      CASE 
        WHEN r.status IN ('committed', 'handed_over', 'returned', 'confirmed') THEN u.phone 
        ELSE '' 
      END as owner_phone
    FROM borrow_requests r
    JOIN items i ON r.item_id = i.id
    JOIN users u ON i.owner_id = u.id
    WHERE r.borrower_id = ?
    ORDER BY r.created_at DESC
  `).all(req.user.id);

  return res.json({ requests });
});

// PATCH /:id/approve (Owner approves)
router.patch('/:id/approve', requireVerified, (req, res) => {
  const request = db.prepare(`
    SELECT r.*, i.owner_id 
    FROM borrow_requests r
    JOIN items i ON r.item_id = i.id
    WHERE r.id = ?
  `).get(req.params.id);

  if (!request) return res.status(404).json({ error: 'Request not found' });
  if (request.owner_id !== req.user.id) return res.status(403).json({ error: 'Not authorized' });
  if (request.status !== 'pending') return res.status(400).json({ error: 'Request is not pending' });

  db.transaction(() => {
    db.prepare(`UPDATE borrow_requests SET status = 'approved', updated_at = datetime('now') WHERE id = ?`).run(request.id);
    // Auto-decline other pending requests for same item
    db.prepare(`UPDATE borrow_requests SET status = 'declined', updated_at = datetime('now') WHERE item_id = ? AND id != ? AND status = 'pending'`).run(request.item_id, request.id);
  })();

  const updated = db.prepare('SELECT * FROM borrow_requests WHERE id = ?').get(request.id);
  return res.json({ request: updated });
});

// PATCH /:id/decline (Owner declines)
router.patch('/:id/decline', requireVerified, (req, res) => {
  const request = db.prepare(`
    SELECT r.*, i.owner_id 
    FROM borrow_requests r
    JOIN items i ON r.item_id = i.id
    WHERE r.id = ?
  `).get(req.params.id);

  if (!request) return res.status(404).json({ error: 'Request not found' });
  if (request.owner_id !== req.user.id) return res.status(403).json({ error: 'Not authorized' });
  if (request.status !== 'pending') return res.status(400).json({ error: 'Request is not pending' });

  db.prepare(`UPDATE borrow_requests SET status = 'declined', updated_at = datetime('now') WHERE id = ?`).run(request.id);
  const updated = db.prepare('SELECT * FROM borrow_requests WHERE id = ?').get(request.id);
  return res.json({ request: updated });
});

// PATCH /:id/cancel (Borrower cancels)
router.patch('/:id/cancel', requireVerified, (req, res) => {
  const request = db.prepare('SELECT * FROM borrow_requests WHERE id = ?').get(req.params.id);
  if (!request) return res.status(404).json({ error: 'Request not found' });
  if (request.borrower_id !== req.user.id) return res.status(403).json({ error: 'Not authorized' });
  if (request.status !== 'pending') return res.status(400).json({ error: 'Can only cancel pending requests' });

  db.prepare(`UPDATE borrow_requests SET status = 'cancelled', updated_at = datetime('now') WHERE id = ?`).run(request.id);
  const updated = db.prepare('SELECT * FROM borrow_requests WHERE id = ?').get(request.id);
  return res.json({ request: updated });
});

// PATCH /:id/commit (Borrower signs return commitment)
router.patch('/:id/commit', requireVerified, (req, res) => {
  const request = db.prepare(`
    SELECT r.*, i.owner_id, i.rental_fee, i.deposit_amount, i.deposit_note, u.email as owner_email, u.phone as owner_phone
    FROM borrow_requests r
    JOIN items i ON r.item_id = i.id
    JOIN users u ON i.owner_id = u.id
    WHERE r.id = ?
  `).get(req.params.id);

  if (!request) return res.status(404).json({ error: 'Request not found' });
  if (request.borrower_id !== req.user.id) return res.status(403).json({ error: 'Not authorized' });
  if (request.status !== 'approved') return res.status(400).json({ error: 'Request must be approved before signing commitment' });

  db.prepare(`
    UPDATE borrow_requests 
    SET return_commitment_signed = 1,
        commitment_signed_at = datetime('now'),
        status = 'committed',
        updated_at = datetime('now')
    WHERE id = ?
  `).run(request.id);

  const updated = db.prepare('SELECT * FROM borrow_requests WHERE id = ?').get(request.id);
  return res.json({
    request: updated,
    ownerContact: {
      email: request.owner_email,
      phone: request.owner_phone,
      rentalFee: request.rental_fee,
      depositAmount: request.deposit_amount,
      depositNote: request.deposit_note
    }
  });
});

// PATCH /:id/handover (Owner submits handover checklist)
router.patch('/:id/handover', requireVerified, (req, res) => {
  const { checklist = {} } = req.body;
  const request = db.prepare(`
    SELECT r.*, i.owner_id 
    FROM borrow_requests r
    JOIN items i ON r.item_id = i.id
    WHERE r.id = ?
  `).get(req.params.id);

  if (!request) return res.status(404).json({ error: 'Request not found' });
  if (request.owner_id !== req.user.id) return res.status(403).json({ error: 'Not authorized' });
  if (request.status !== 'committed') return res.status(400).json({ error: 'Request must be in committed state' });

  db.transaction(() => {
    db.prepare(`
      INSERT INTO checklists (
        request_id, type, overall_condition, cleanliness, completeness, completeness_note,
        has_visible_damage, damage_description, functional_status, additional_notes, category_fields, owner_notes
      ) VALUES (?, 'handover', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      request.id,
      checklist.overall_condition || 'Good',
      checklist.cleanliness || 'Clean',
      checklist.completeness || 'All Parts Present',
      checklist.completeness_note || '',
      checklist.has_visible_damage ? 1 : 0,
      checklist.damage_description || '',
      checklist.functional_status || 'Fully Working',
      checklist.additional_notes || '',
      JSON.stringify(checklist.category_fields || {}),
      checklist.owner_notes || ''
    );

    db.prepare(`UPDATE borrow_requests SET status = 'handed_over', handed_over_at = datetime('now'), updated_at = datetime('now') WHERE id = ?`).run(request.id);
    db.prepare(`UPDATE items SET status = 'borrowed' WHERE id = ?`).run(request.item_id);
  })();

  const updated = db.prepare('SELECT * FROM borrow_requests WHERE id = ?').get(request.id);
  return res.json({ request: updated });
});

// PATCH /:id/return (Borrower marks returned)
router.patch('/:id/return', requireVerified, (req, res) => {
  const request = db.prepare('SELECT * FROM borrow_requests WHERE id = ?').get(req.params.id);
  if (!request) return res.status(404).json({ error: 'Request not found' });
  if (request.borrower_id !== req.user.id) return res.status(403).json({ error: 'Not authorized' });
  if (request.status !== 'handed_over') return res.status(400).json({ error: 'Item must be in handed_over status' });

  db.prepare(`UPDATE borrow_requests SET status = 'returned', returned_at = datetime('now'), updated_at = datetime('now') WHERE id = ?`).run(request.id);
  const updated = db.prepare('SELECT * FROM borrow_requests WHERE id = ?').get(request.id);
  return res.json({ request: updated });
});

// PATCH /:id/confirm-return (Owner submits return checklist & confirms return)
router.patch('/:id/confirm-return', requireVerified, (req, res) => {
  const { checklist = {}, damage_fee = 0, damage_notes = '' } = req.body;
  const request = db.prepare(`
    SELECT r.*, i.owner_id, i.deposit_amount 
    FROM borrow_requests r
    JOIN items i ON r.item_id = i.id
    WHERE r.id = ?
  `).get(req.params.id);

  if (!request) return res.status(404).json({ error: 'Request not found' });
  if (request.owner_id !== req.user.id) return res.status(403).json({ error: 'Not authorized' });
  if (request.status !== 'returned') return res.status(400).json({ error: 'Item must be in returned status' });

  // Get handover checklist for comparison
  const handoverChecklist = db.prepare(`SELECT * FROM checklists WHERE request_id = ? AND type = 'handover'`).get(request.id);

  let hasDamage = false;
  const comparisonFields = [];

  if (handoverChecklist) {
    const fieldsToCompare = [
      { key: 'overall_condition', label: 'Overall Condition' },
      { key: 'cleanliness', label: 'Cleanliness' },
      { key: 'completeness', label: 'Completeness' },
      { key: 'has_visible_damage', label: 'Visible Damage' },
      { key: 'functional_status', label: 'Functional Status' }
    ];

    for (const f of fieldsToCompare) {
      const hVal = handoverChecklist[f.key];
      const rVal = f.key === 'has_visible_damage' ? (checklist[f.key] ? 1 : 0) : checklist[f.key];
      const match = String(hVal) === String(rVal);
      if (!match) hasDamage = true;
      comparisonFields.push({
        key: f.key,
        label: f.label,
        handoverValue: hVal,
        returnValue: rVal,
        match
      });
    }
  }

  const finalDamageFee = Math.min(Number(damage_fee) || 0, request.deposit_amount);

  db.transaction(() => {
    db.prepare(`
      INSERT INTO checklists (
        request_id, type, overall_condition, cleanliness, completeness, completeness_note,
        has_visible_damage, damage_description, functional_status, additional_notes, category_fields, owner_notes
      ) VALUES (?, 'return', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      request.id,
      checklist.overall_condition || 'Good',
      checklist.cleanliness || 'Clean',
      checklist.completeness || 'All Parts Present',
      checklist.completeness_note || '',
      checklist.has_visible_damage ? 1 : 0,
      checklist.damage_description || '',
      checklist.functional_status || 'Fully Working',
      checklist.additional_notes || '',
      JSON.stringify(checklist.category_fields || {}),
      checklist.owner_notes || ''
    );

    db.prepare(`
      UPDATE borrow_requests 
      SET status = 'confirmed',
          confirmed_at = datetime('now'),
          has_damage = ?,
          damage_fee = ?,
          damage_notes = ?,
          updated_at = datetime('now')
      WHERE id = ?
    `).run(hasDamage ? 1 : 0, finalDamageFee, damage_notes.trim(), request.id);

    db.prepare(`UPDATE items SET status = 'available' WHERE id = ?`).run(request.item_id);
  })();

  const updated = db.prepare('SELECT * FROM borrow_requests WHERE id = ?').get(request.id);
  return res.json({
    request: updated,
    comparison: {
      hasDamage,
      fields: comparisonFields
    }
  });
});

// GET /:id/checklists (View checklists)
router.get('/:id/checklists', requireVerified, (req, res) => {
  const request = db.prepare(`
    SELECT r.*, i.owner_id 
    FROM borrow_requests r
    JOIN items i ON r.item_id = i.id
    WHERE r.id = ?
  `).get(req.params.id);

  if (!request) return res.status(404).json({ error: 'Request not found' });
  if (request.borrower_id !== req.user.id && request.owner_id !== req.user.id) {
    return res.status(403).json({ error: 'Not authorized to view these checklists' });
  }

  const handover = db.prepare(`SELECT * FROM checklists WHERE request_id = ? AND type = 'handover'`).get(request.id);
  const returnChecklist = db.prepare(`SELECT * FROM checklists WHERE request_id = ? AND type = 'return'`).get(request.id);

  return res.json({
    handover: handover ? {
      ...handover,
      has_visible_damage: Boolean(handover.has_visible_damage),
      category_fields: JSON.parse(handover.category_fields || '{}')
    } : null,
    return: returnChecklist ? {
      ...returnChecklist,
      has_visible_damage: Boolean(returnChecklist.has_visible_damage),
      category_fields: JSON.parse(returnChecklist.category_fields || '{}')
    } : null
  });
});

export default router;
