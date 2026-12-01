import { Router } from 'express';
import pool from '../db.js';

function toReview(row) {
  return {
    id: row.id,
    mediaId: row.media_id,
    author: row.author,
    rating: row.rating,
    comment: row.comment,
    createdAt: row.created_at,
  };
}

const router = Router();

const TYPES = ['movie', 'series'];
const STATUSES = ['to_watch', 'watching', 'watched'];

function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function validateMedia(body) {
  const errors = [];
  if (!body.title || body.title.trim() === '') {
    errors.push('title is required');
  }
  if (!TYPES.includes(body.type)) {
    errors.push('type must be movie or series');
  }
  if (body.status && !STATUSES.includes(body.status)) {
    errors.push('status must be to_watch, watching or watched');
  }
  if (body.year !== undefined && body.year !== null) {
    const currentYear = new Date().getFullYear();
    if (!Number.isInteger(body.year) || body.year < 1888 || body.year > currentYear) {
      errors.push(`year must be between 1888 and ${currentYear}`);
    }
  }
  return errors;
}

// GET /api/media : liste
router.get('/', async (req, res, next) => {
  try {
    const result = await pool.query('SELECT * FROM media ORDER BY id');
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
});

// GET /api/media/:id : détail
router.get('/:id', async (req, res, next) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ message: 'Invalid id' });
  try {
    const result = await pool.query('SELECT * FROM media WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Media not found' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

// GET /api/media/:id/reviews : avis d'un média
router.get('/:id/reviews', async (req, res, next) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ message: 'Invalid id' });
  try {
    const media = await pool.query('SELECT 1 FROM media WHERE id = $1', [id]);
    if (media.rows.length === 0) {
      return res.status(404).json({ message: 'Media not found' });
    }
    const result = await pool.query(
      'SELECT * FROM reviews WHERE media_id = $1 ORDER BY id',
      [id]
    );
    res.json(result.rows.map(toReview));
  } catch (err) {
    next(err);
  }
});

// POST /api/media : création
router.post('/', async (req, res, next) => {
  const errors = validateMedia(req.body);
  if (errors.length > 0) return res.status(400).json({ errors });

  const { title, type, genre, year, synopsis, status } = req.body;
  try {
    const result = await pool.query(
      `INSERT INTO media (title, type, genre, year, synopsis, status)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [title.trim(), type, genre ?? null, year ?? null, synopsis ?? null, status ?? 'to_watch']
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

// PUT /api/media/:id : modification
router.put('/:id', async (req, res, next) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ message: 'Invalid id' });

  const errors = validateMedia(req.body);
  if (errors.length > 0) return res.status(400).json({ errors });

  const { title, type, genre, year, synopsis, status } = req.body;
  try {
    const result = await pool.query(
      `UPDATE media
       SET title = $1, type = $2, genre = $3, year = $4, synopsis = $5, status = $6
       WHERE id = $7
       RETURNING *`,
      [title.trim(), type, genre ?? null, year ?? null, synopsis ?? null, status ?? 'to_watch', id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Media not found' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/media/:id : suppression
router.delete('/:id', async (req, res, next) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ message: 'Invalid id' });
  try {
    const result = await pool.query('DELETE FROM media WHERE id = $1 RETURNING id', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Media not found' });
    }
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

export default router;