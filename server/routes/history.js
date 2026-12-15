import express from 'express';
import db from '../db.js';
import { requireVerified } from '../middleware/auth.js';

const router = express.Router();

// GET / (Get user transaction history)
router.get('/', requireVerified, (req, res) => {
  const transactions = db.prepare(`
    SELECT 
      r.id,
      r.item_id,
      r.borrower_id,
      r.start_date,
      r.end_date,
      r.status,
      r.return_commitment_signed,
      r.commitment_signed_at,
      r.handed_over_at,
      r.returned_at,
      r.confirmed_at,
      r.has_damage,
      r.damage_fee,
      r.damage_notes,
      r.created_at,
      r.updated_at,
      i.title as item_title,
      i.category as item_category,
      i.rental_fee,
      i.deposit_amount,
      i.owner_id,
      owner.name as owner_name,
      borrower.name as borrower_name,
      CASE 
        WHEN i.owner_id = ? THEN 'lender'
        ELSE 'borrower'
      END as role
    FROM borrow_requests r
    JOIN items i ON r.item_id = i.id
    JOIN users owner ON i.owner_id = owner.id
    JOIN users borrower ON r.borrower_id = borrower.id
    WHERE (r.borrower_id = ? OR i.owner_id = ?)
      AND r.status IN ('confirmed', 'declined', 'cancelled')
    ORDER BY r.updated_at DESC
  `).all(req.user.id, req.user.id, req.user.id);

  return res.json({ transactions });
});

export default router;
