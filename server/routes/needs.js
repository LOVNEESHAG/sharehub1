import express from 'express';
import db from '../db.js';
import { requireVerified } from '../middleware/auth.js';

const router = express.Router();

// GET / (Public list of needs)
router.get('/', (req, res) => {
  const { category } = req.query;
  let query = `
    SELECT 
      n.*,
      u.name as user_name,
      (SELECT COUNT(*) FROM need_offers o WHERE o.need_id = n.id) as offer_count
    FROM need_posts n
    JOIN users u ON n.user_id = u.id
    WHERE n.status = 'open'
  `;
  const params = [];

  if (category && category !== 'all') {
    query += ` AND n.category = ?`;
    params.push(category.toLowerCase());
  }

  query += `
    ORDER BY 
      CASE n.urgency 
        WHEN 'high' THEN 1 
        WHEN 'medium' THEN 2 
        WHEN 'low' THEN 3 
        ELSE 4 
      END,
      n.created_at DESC
  `;

  const needs = db.prepare(query).all(...params);
  return res.json({ needs });
});

// POST / (Create a need post)
router.post('/', requireVerified, (req, res) => {
  const { title, description, category, urgency = 'medium' } = req.body;

  if (!title || title.trim().length < 5 || title.trim().length > 100) {
    return res.status(400).json({ error: 'Title must be between 5 and 100 characters.' });
  }
  if (!description || description.trim().length < 10 || description.trim().length > 500) {
    return res.status(400).json({ error: 'Description must be between 10 and 500 characters.' });
  }

  const validCategories = ['books', 'tools', 'electronics', 'sports', 'kitchen', 'garden', 'other'];
  if (!category || !validCategories.includes(category.toLowerCase())) {
    return res.status(400).json({ error: 'Invalid category.' });
  }

  const validUrgencies = ['low', 'medium', 'high'];
  if (!validUrgencies.includes(urgency.toLowerCase())) {
    return res.status(400).json({ error: 'Invalid urgency.' });
  }

  const result = db.prepare(`
    INSERT INTO need_posts (user_id, title, description, category, urgency, status)
    VALUES (?, ?, ?, ?, ?, 'open')
  `).run(req.user.id, title.trim(), description.trim(), category.toLowerCase(), urgency.toLowerCase());

  const need = db.prepare('SELECT * FROM need_posts WHERE id = ?').get(result.lastInsertRowid);
  return res.status(201).json({ need });
});

// GET /:id (Get need detail with offers)
router.get('/:id', (req, res) => {
  const need = db.prepare(`
    SELECT n.*, u.name as user_name, u.location as user_location
    FROM need_posts n
    JOIN users u ON n.user_id = u.id
    WHERE n.id = ?
  `).get(req.params.id);

  if (!need) return res.status(404).json({ error: 'Need not found' });

  const offers = db.prepare(`
    SELECT 
      o.*,
      u.name as offerer_name,
      i.title as item_title
    FROM need_offers o
    JOIN users u ON o.offerer_id = u.id
    LEFT JOIN items i ON o.item_id = i.id
    WHERE o.need_id = ?
    ORDER BY o.created_at DESC
  `).all(need.id);

  return res.json({ need, offers });
});

// PATCH /:id/close (Close need)
router.patch('/:id/close', requireVerified, (req, res) => {
  const need = db.prepare('SELECT * FROM need_posts WHERE id = ?').get(req.params.id);
  if (!need) return res.status(404).json({ error: 'Need not found' });
  if (need.user_id !== req.user.id) return res.status(403).json({ error: 'Not authorized' });

  db.prepare(`UPDATE need_posts SET status = 'closed' WHERE id = ?`).run(need.id);
  const updated = db.prepare('SELECT * FROM need_posts WHERE id = ?').get(need.id);
  return res.json({ need: updated });
});

// POST /:id/offers (Make an offer)
router.post('/:id/offers', requireVerified, (req, res) => {
  const { message, offered_fee = 0, item_id = null } = req.body;
  const need = db.prepare('SELECT * FROM need_posts WHERE id = ?').get(req.params.id);

  if (!need) return res.status(404).json({ error: 'Need not found' });
  if (need.status !== 'open') return res.status(400).json({ error: 'Need is no longer open' });
  if (need.user_id === req.user.id) return res.status(400).json({ error: 'You cannot offer on your own need post' });
  if (!message || message.trim().length < 5) return res.status(400).json({ error: 'Message must be at least 5 characters' });

  if (item_id) {
    const item = db.prepare('SELECT * FROM items WHERE id = ?').get(item_id);
    if (!item || item.owner_id !== req.user.id) {
      return res.status(400).json({ error: 'Invalid item specified' });
    }
    if (item.status !== 'available') {
      return res.status(400).json({ error: 'Selected item is not available' });
    }
  }

  const result = db.prepare(`
    INSERT INTO need_offers (need_id, offerer_id, message, offered_fee, item_id, status)
    VALUES (?, ?, ?, ?, ?, 'pending')
  `).run(need.id, req.user.id, message.trim(), Number(offered_fee), item_id);

  const offer = db.prepare('SELECT * FROM need_offers WHERE id = ?').get(result.lastInsertRowid);
  return res.status(201).json({ offer });
});

// PATCH /:id/offers/:offerId/accept
router.patch('/:id/offers/:offerId/accept', requireVerified, (req, res) => {
  const need = db.prepare('SELECT * FROM need_posts WHERE id = ?').get(req.params.id);
  if (!need) return res.status(404).json({ error: 'Need not found' });
  if (need.user_id !== req.user.id) return res.status(403).json({ error: 'Not authorized' });

  const offer = db.prepare('SELECT * FROM need_offers WHERE id = ? AND need_id = ?').get(req.params.offerId, need.id);
  if (!offer) return res.status(404).json({ error: 'Offer not found' });
  if (offer.status !== 'pending') return res.status(400).json({ error: 'Offer is not pending' });

  db.transaction(() => {
    db.prepare(`UPDATE need_offers SET status = 'accepted' WHERE id = ?`).run(offer.id);
    db.prepare(`UPDATE need_offers SET status = 'declined' WHERE need_id = ? AND id != ? AND status = 'pending'`).run(need.id, offer.id);
    db.prepare(`UPDATE need_posts SET status = 'fulfilled' WHERE id = ?`).run(need.id);

    // If offer has an item_id, auto-create a borrow request
    if (offer.item_id) {
      const today = new Date().toISOString().split('T')[0];
      const nextWeek = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
      db.prepare(`
        INSERT INTO borrow_requests (item_id, borrower_id, start_date, end_date, message, status)
        VALUES (?, ?, ?, ?, ?, 'pending')
      `).run(offer.item_id, need.user_id, today, nextWeek, `Auto-created from Need: ${need.title}`);
    }
  })();

  const updatedOffer = db.prepare('SELECT * FROM need_offers WHERE id = ?').get(offer.id);
  return res.json({ offer: updatedOffer });
});

// PATCH /:id/offers/:offerId/decline
router.patch('/:id/offers/:offerId/decline', requireVerified, (req, res) => {
  const need = db.prepare('SELECT * FROM need_posts WHERE id = ?').get(req.params.id);
  if (!need) return res.status(404).json({ error: 'Need not found' });
  if (need.user_id !== req.user.id) return res.status(403).json({ error: 'Not authorized' });

  db.prepare(`UPDATE need_offers SET status = 'declined' WHERE id = ?`).run(req.params.offerId);
  const updatedOffer = db.prepare('SELECT * FROM need_offers WHERE id = ?').get(req.params.offerId);
  return res.json({ offer: updatedOffer });
});

export default router;
