import express from 'express';
import db from '../db.js';
import { requireVerified } from '../middleware/auth.js';
import { checklistConfig } from '../checklistConfig.js';

const router = express.Router();

// GET /checklist-fields/:category (placed before /:id)
router.get('/checklist-fields/:category', (req, res) => {
  const category = req.params.category.toLowerCase();
  const category_fields = checklistConfig.category_fields[category] || [];
  return res.json({
    common: checklistConfig.common,
    category_fields
  });
});

// GET / (public browse & search)
router.get('/', (req, res) => {
  const { q, category, status, owner } = req.query;

  let query = `
    SELECT 
      i.*,
      u.name as owner_name,
      u.location as owner_location,
      c.overall_condition,
      c.cleanliness,
      c.completeness,
      c.completeness_note,
      c.has_visible_damage,
      c.damage_description,
      c.functional_status,
      c.additional_notes,
      c.category_fields
    FROM items i
    JOIN users u ON i.owner_id = u.id
    LEFT JOIN item_conditions c ON i.id = c.item_id
    WHERE 1=1
  `;
  const params = [];

  if (q && q.trim()) {
    query += ` AND (i.title LIKE ? OR i.description LIKE ?)`;
    const searchPattern = `%${q.trim()}%`;
    params.push(searchPattern, searchPattern);
  }

  if (category && category !== 'all') {
    query += ` AND i.category = ?`;
    params.push(category.toLowerCase());
  }

  if (status) {
    query += ` AND i.status = ?`;
    params.push(status);
  }

  if (owner) {
    query += ` AND i.owner_id = ?`;
    params.push(Number(owner));
  }

  query += ` ORDER BY i.created_at DESC`;

  const rows = db.prepare(query).all(...params);

  const items = rows.map(r => ({
    id: r.id,
    owner_id: r.owner_id,
    owner_name: r.owner_name,
    owner_location: r.owner_location,
    title: r.title,
    description: r.description,
    category: r.category,
    image_url: r.image_url,
    rental_fee: r.rental_fee,
    deposit_amount: r.deposit_amount,
    deposit_note: r.deposit_note,
    status: r.status,
    created_at: r.created_at,
    condition: {
      overall_condition: r.overall_condition,
      cleanliness: r.cleanliness,
      completeness: r.completeness,
      completeness_note: r.completeness_note,
      has_visible_damage: Boolean(r.has_visible_damage),
      damage_description: r.damage_description,
      functional_status: r.functional_status,
      additional_notes: r.additional_notes,
      category_fields: (() => {
        try {
          return JSON.parse(r.category_fields || '{}');
        } catch {
          return {};
        }
      })()
    }
  }));

  return res.json({ items });
});

// GET /:id
router.get('/:id', (req, res) => {
  const item = db.prepare(`
    SELECT 
      i.*,
      u.name as owner_name,
      u.location as owner_location,
      c.overall_condition,
      c.cleanliness,
      c.completeness,
      c.completeness_note,
      c.has_visible_damage,
      c.damage_description,
      c.functional_status,
      c.additional_notes,
      c.category_fields
    FROM items i
    JOIN users u ON i.owner_id = u.id
    LEFT JOIN item_conditions c ON i.id = c.item_id
    WHERE i.id = ?
  `).get(req.params.id);

  if (!item) {
    return res.status(404).json({ error: 'Item not found' });
  }

  const formatted = {
    id: item.id,
    owner_id: item.owner_id,
    title: item.title,
    description: item.description,
    category: item.category,
    image_url: item.image_url,
    rental_fee: item.rental_fee,
    deposit_amount: item.deposit_amount,
    deposit_note: item.deposit_note,
    status: item.status,
    created_at: item.created_at,
    owner: {
      id: item.owner_id,
      name: item.owner_name,
      location: item.owner_location
    },
    condition: {
      overall_condition: item.overall_condition,
      cleanliness: item.cleanliness,
      completeness: item.completeness,
      completeness_note: item.completeness_note,
      has_visible_damage: Boolean(item.has_visible_damage),
      damage_description: item.damage_description,
      functional_status: item.functional_status,
      additional_notes: item.additional_notes,
      category_fields: (() => {
        try {
          return JSON.parse(item.category_fields || '{}');
        } catch {
          return {};
        }
      })()
    }
  };

  return res.json({ item: formatted });
});

// POST / (create item + condition)
router.post('/', requireVerified, (req, res) => {
  const {
    title,
    description,
    category,
    image_url = '',
    rental_fee = 0,
    deposit_amount = 0,
    deposit_note = '',
    condition = {}
  } = req.body;

  if (!title || title.trim().length < 3 || title.trim().length > 100) {
    return res.status(400).json({ error: 'Title must be between 3 and 100 characters.' });
  }
  if (!description || description.trim().length < 10 || description.trim().length > 500) {
    return res.status(400).json({ error: 'Description must be between 10 and 500 characters.' });
  }

  const validCategories = ['books', 'tools', 'electronics', 'sports', 'kitchen', 'garden', 'other'];
  if (!category || !validCategories.includes(category.toLowerCase())) {
    return res.status(400).json({ error: `Category must be one of: ${validCategories.join(', ')}` });
  }

  if (rental_fee < 0 || deposit_amount < 0) {
    return res.status(400).json({ error: 'Fees and deposits cannot be negative.' });
  }

  const {
    overall_condition = 'Good',
    cleanliness = 'Clean',
    completeness = 'All Parts Present',
    completeness_note = '',
    has_visible_damage = false,
    damage_description = '',
    functional_status = 'Fully Working',
    additional_notes = '',
    category_fields = {}
  } = condition;

  const insertItem = db.transaction(() => {
    const itemResult = db.prepare(`
      INSERT INTO items (owner_id, title, description, category, image_url, rental_fee, deposit_amount, deposit_note, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'available')
    `).run(
      req.user.id,
      title.trim(),
      description.trim(),
      category.toLowerCase(),
      image_url.trim(),
      Number(rental_fee),
      Number(deposit_amount),
      deposit_note.trim()
    );

    const itemId = itemResult.lastInsertRowid;

    db.prepare(`
      INSERT INTO item_conditions (
        item_id, overall_condition, cleanliness, completeness, completeness_note,
        has_visible_damage, damage_description, functional_status, additional_notes, category_fields
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      itemId,
      overall_condition,
      cleanliness,
      completeness,
      completeness_note,
      has_visible_damage ? 1 : 0,
      damage_description,
      functional_status,
      additional_notes,
      JSON.stringify(category_fields)
    );

    return itemId;
  });

  const newItemId = insertItem();
  return res.status(201).json({ message: 'Item created successfully', itemId: newItemId });
});

// PUT /:id
router.put('/:id', requireVerified, (req, res) => {
  const item = db.prepare('SELECT * FROM items WHERE id = ?').get(req.params.id);
  if (!item) {
    return res.status(404).json({ error: 'Item not found' });
  }
  if (item.owner_id !== req.user.id) {
    return res.status(403).json({ error: 'You are not authorized to edit this item.' });
  }
  if (item.status === 'borrowed') {
    return res.status(400).json({ error: 'Cannot edit an item that is currently borrowed.' });
  }

  const {
    title = item.title,
    description = item.description,
    category = item.category,
    image_url = item.image_url,
    rental_fee = item.rental_fee,
    deposit_amount = item.deposit_amount,
    deposit_note = item.deposit_note,
    condition = {}
  } = req.body;

  db.transaction(() => {
    db.prepare(`
      UPDATE items
      SET title = ?, description = ?, category = ?, image_url = ?, rental_fee = ?, deposit_amount = ?, deposit_note = ?
      WHERE id = ?
    `).run(title, description, category, image_url, Number(rental_fee), Number(deposit_amount), deposit_note, req.params.id);

    if (Object.keys(condition).length > 0) {
      db.prepare(`
        UPDATE item_conditions
        SET overall_condition = COALESCE(?, overall_condition),
            cleanliness = COALESCE(?, cleanliness),
            completeness = COALESCE(?, completeness),
            completeness_note = COALESCE(?, completeness_note),
            has_visible_damage = COALESCE(?, has_visible_damage),
            damage_description = COALESCE(?, damage_description),
            functional_status = COALESCE(?, functional_status),
            additional_notes = COALESCE(?, additional_notes),
            category_fields = COALESCE(?, category_fields)
        WHERE item_id = ?
      `).run(
        condition.overall_condition,
        condition.cleanliness,
        condition.completeness,
        condition.completeness_note,
        condition.has_visible_damage !== undefined ? (condition.has_visible_damage ? 1 : 0) : null,
        condition.damage_description,
        condition.functional_status,
        condition.additional_notes,
        condition.category_fields ? JSON.stringify(condition.category_fields) : null,
        req.params.id
      );
    }
  })();

  return res.json({ message: 'Item updated successfully' });
});

// DELETE /:id
router.delete('/:id', requireVerified, (req, res) => {
  const item = db.prepare('SELECT * FROM items WHERE id = ?').get(req.params.id);
  if (!item) {
    return res.status(404).json({ error: 'Item not found' });
  }
  if (item.owner_id !== req.user.id) {
    return res.status(403).json({ error: 'You are not authorized to delete this item.' });
  }
  if (item.status === 'borrowed') {
    return res.status(400).json({ error: 'Cannot delete an item that is currently borrowed.' });
  }

  db.transaction(() => {
    // Cancel pending requests
    db.prepare(`UPDATE borrow_requests SET status = 'cancelled' WHERE item_id = ? AND status = 'pending'`).run(item.id);
    db.prepare('DELETE FROM item_conditions WHERE item_id = ?').run(item.id);
    db.prepare('DELETE FROM items WHERE id = ?').run(item.id);
  })();

  return res.json({ message: 'Item deleted successfully' });
});

export default router;
