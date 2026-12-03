import { Router } from 'express';
import pool from '../db.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();

function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function validateReview(body) {
  const errors = [];
  if (!Number.isInteger(body.mediaId) || body.mediaId < 1) {
    errors.push('mediaId must be a positive integer');
  }
  if (!body.author || body.author.trim() === '') {
    errors.push('author is required');
  }
  if (!Number.isInteger(body.rating) || body.rating < 1 || body.rating > 10) {
    errors.push('rating must be an integer between 1 and 10');
  }
  return errors;
}

// Convertit une ligne SQL (snake_case) en objet API (camelCase)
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

async function mediaExists(id) {
  const result = await pool.query('SELECT 1 FROM media WHERE id = $1', [id]);
  return result.rows.length > 0;
}

/**
 * @openapi
 * /api/reviews:
 *   get:
 *     tags: [Reviews]
 *     summary: Liste tous les avis
 *     responses:
 *       200:
 *         description: Liste des avis
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Review'
 */
// GET /api/reviews : liste
router.get('/', async (req, res, next) => {
  try {
    const result = await pool.query('SELECT * FROM reviews ORDER BY id');
    res.json(result.rows.map(toReview));
  } catch (err) {
    next(err);
  }
});

/**
 * @openapi
 * /api/reviews/{id}:
 *   get:
 *     tags: [Reviews]
 *     summary: Détail d'un avis
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *         description: Identifiant de l'avis
 *     responses:
 *       200:
 *         description: L'avis demandé
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Review'
 *       400:
 *         description: Identifiant invalide
 *       404:
 *         description: Avis introuvable
 */
// GET /api/reviews/:id : détail
router.get('/:id', async (req, res, next) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ message: 'Invalid id' });
  try {
    const result = await pool.query('SELECT * FROM reviews WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Review not found' });
    }
    res.json(toReview(result.rows[0]));
  } catch (err) {
    next(err);
  }
});

/**
 * @openapi
 * /api/reviews:
 *   post:
 *     tags: [Reviews]
 *     summary: Crée un avis
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ReviewInput'
 *     responses:
 *       201:
 *         description: Avis créé
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Review'
 *       400:
 *         description: Données invalides (note hors 1-10, auteur manquant...)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Média introuvable
 *       401:
 *         description: Non authentifié (token manquant ou invalide)
 */
// POST /api/reviews : création
router.post('/', requireAuth, async (req, res, next) => {
  const errors = validateReview(req.body);
  if (errors.length > 0) return res.status(400).json({ errors });

  const { mediaId, author, rating, comment } = req.body;
  try {
    if (!(await mediaExists(mediaId))) {
      return res.status(404).json({ message: 'Media not found' });
    }
    const result = await pool.query(
      `INSERT INTO reviews (media_id, author, rating, comment)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [mediaId, author.trim(), rating, comment ?? null]
    );
    res.status(201).json(toReview(result.rows[0]));
  } catch (err) {
    next(err);
  }
});

/**
 * @openapi
 * /api/reviews/{id}:
 *   put:
 *     tags: [Reviews]
 *     summary: Modifie un avis
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *         description: Identifiant de l'avis
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ReviewInput'
 *     responses:
 *       200:
 *         description: Avis modifié
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Review'
 *       400:
 *         description: Données ou identifiant invalides
 *       404:
 *         description: Avis ou média introuvable
 *       401:
 *         description: Non authentifié (token manquant ou invalide)
 *       403:
 *         description: Accès refusé (rôle admin requis)
 */
// PUT /api/reviews/:id : modification
router.put('/:id', requireAuth, requireRole('admin'), async (req, res, next) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ message: 'Invalid id' });

  const errors = validateReview(req.body);
  if (errors.length > 0) return res.status(400).json({ errors });

  const { mediaId, author, rating, comment } = req.body;
  try {
    if (!(await mediaExists(mediaId))) {
      return res.status(404).json({ message: 'Media not found' });
    }
    const result = await pool.query(
      `UPDATE reviews
       SET media_id = $1, author = $2, rating = $3, comment = $4
       WHERE id = $5
       RETURNING *`,
      [mediaId, author.trim(), rating, comment ?? null, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Review not found' });
    }
    res.json(toReview(result.rows[0]));
  } catch (err) {
    next(err);
  }
});

/**
 * @openapi
 * /api/reviews/{id}:
 *   delete:
 *     tags: [Reviews]
 *     summary: Supprime un avis
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *         description: Identifiant de l'avis
 *     responses:
 *       204:
 *         description: Avis supprimé
 *       400:
 *         description: Identifiant invalide
 *       404:
 *         description: Avis introuvable
 *       401:
 *         description: Non authentifié (token manquant ou invalide)
 *       403:
 *         description: Accès refusé (rôle admin requis)
 */
// DELETE /api/reviews/:id : suppression
router.delete('/:id', requireAuth, requireRole('admin'), async (req, res, next) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ message: 'Invalid id' });
  try {
    const result = await pool.query('DELETE FROM reviews WHERE id = $1 RETURNING id', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Review not found' });
    }
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

export default router;