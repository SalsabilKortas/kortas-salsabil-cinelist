import { Router } from 'express';
import pool from '../db.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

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

/**
 * @openapi
 * /api/media:
 *   get:
 *     tags: [Media]
 *     summary: Liste tous les médias
 *     responses:
 *       200:
 *         description: Liste des médias
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Media'
 */
// GET /api/media : liste
router.get('/', async (req, res, next) => {
  try {
    const result = await pool.query('SELECT * FROM media ORDER BY id');
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
});

/**
 * @openapi
 * /api/media/{id}:
 *   get:
 *     tags: [Media]
 *     summary: Détail d'un média
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *         description: Identifiant du média
 *     responses:
 *       200:
 *         description: Le média demandé
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Media'
 *       400:
 *         description: Identifiant invalide
 *       404:
 *         description: Média introuvable
 */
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

/**
 * @openapi
 * /api/media/{id}/reviews:
 *   get:
 *     tags: [Media]
 *     summary: Liste les avis d'un média
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *         description: Identifiant du média
 *     responses:
 *       200:
 *         description: Avis du média
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Review'
 *       400:
 *         description: Identifiant invalide
 *       404:
 *         description: Média introuvable
 */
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

/**
 * @openapi
 * /api/media:
 *   post:
 *     tags: [Media]
 *     summary: Crée un média
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/MediaInput'
 *     responses:
 *       201:
 *         description: Média créé
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Media'
 *       400:
 *         description: Données invalides
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Non authentifié (token manquant ou invalide)
 *       403:
 *         description: Accès refusé (rôle admin requis)
 */
// POST /api/media : création
router.post('/', requireAuth, requireRole('admin'), async (req, res, next) => {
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

/**
 * @openapi
 * /api/media/{id}:
 *   put:
 *     tags: [Media]
 *     summary: Modifie un média
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *         description: Identifiant du média
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/MediaInput'
 *     responses:
 *       200:
 *         description: Média modifié
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Media'
 *       400:
 *         description: Données ou identifiant invalides
 *       404:
 *         description: Média introuvable
 *       401:
 *         description: Non authentifié (token manquant ou invalide)
 *       403:
 *         description: Accès refusé (rôle admin requis)
 */
// PUT /api/media/:id : modification
router.put('/:id', requireAuth, requireRole('admin'), async (req, res, next) => {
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

/**
 * @openapi
 * /api/media/{id}:
 *   delete:
 *     tags: [Media]
 *     summary: Supprime un média (et ses avis)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *         description: Identifiant du média
 *     responses:
 *       204:
 *         description: Média supprimé
 *       400:
 *         description: Identifiant invalide
 *       404:
 *         description: Média introuvable
 *       401:
 *         description: Non authentifié (token manquant ou invalide)
 *       403:
 *         description: Accès refusé (rôle admin requis)
 */
// DELETE /api/media/:id : suppression
router.delete('/:id', requireAuth, requireRole('admin'), async (req, res, next) => {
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