import { Router } from 'express';
import pool from '../db.js';
import { optionalAuth, requireAuth, requireRole } from '../middleware/auth.js';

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
  if (body.year !== undefined && body.year !== null) {
    const currentYear = new Date().getFullYear();
    if (!Number.isInteger(body.year) || body.year < 1888 || body.year > currentYear) {
      errors.push(`year must be between 1888 and ${currentYear}`);
    }
  }
  return errors;
}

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

/**
 * @openapi
 * /api/media:
 *   get:
 *     tags: [Media]
 *     summary: Liste tous les médias
 *     security:
 *       - {}
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Liste des médias (avec le statut de l'utilisateur connecté)
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Media'
 */
router.get('/', optionalAuth, async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT m.*, um.status
       FROM media m
       LEFT JOIN user_media um ON um.media_id = m.id AND um.user_id = $1
       ORDER BY m.id`,
      [req.user?.id ?? null]
    );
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
 *     security:
 *       - {}
 *       - bearerAuth: []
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
router.get('/:id', optionalAuth, async (req, res, next) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ message: 'Invalid id' });
  try {
    const result = await pool.query(
      `SELECT m.*, um.status
       FROM media m
       LEFT JOIN user_media um ON um.media_id = m.id AND um.user_id = $1
       WHERE m.id = $2`,
      [req.user?.id ?? null, id]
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
router.post('/', requireAuth, requireRole('admin'), async (req, res, next) => {
  const errors = validateMedia(req.body);
  if (errors.length > 0) return res.status(400).json({ errors });

  const { title, type, genre, year, synopsis } = req.body;
  try {
    const result = await pool.query(
      `INSERT INTO media (title, type, genre, year, synopsis)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [title.trim(), type, genre ?? null, year ?? null, synopsis ?? null]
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
 *       401:
 *         description: Non authentifié (token manquant ou invalide)
 *       403:
 *         description: Accès refusé (rôle admin requis)
 *       404:
 *         description: Média introuvable
 */
router.put('/:id', requireAuth, requireRole('admin'), async (req, res, next) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ message: 'Invalid id' });

  const errors = validateMedia(req.body);
  if (errors.length > 0) return res.status(400).json({ errors });

  const { title, type, genre, year, synopsis } = req.body;
  try {
    const result = await pool.query(
      `UPDATE media
       SET title = $1, type = $2, genre = $3, year = $4, synopsis = $5
       WHERE id = $6
       RETURNING *`,
      [title.trim(), type, genre ?? null, year ?? null, synopsis ?? null, id]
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
 *       401:
 *         description: Non authentifié (token manquant ou invalide)
 *       403:
 *         description: Accès refusé (rôle admin requis)
 *       404:
 *         description: Média introuvable
 */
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

/**
 * @openapi
 * /api/media/{id}/status:
 *   put:
 *     tags: [Media]
 *     summary: Définit le statut du média pour l'utilisateur connecté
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
 *             type: object
 *             required: [status]
 *             properties:
 *               status: { type: string, enum: [to_watch, watching, watched] }
 *     responses:
 *       200:
 *         description: Statut enregistré
 *       400:
 *         description: Statut ou identifiant invalide
 *       401:
 *         description: Non authentifié
 *       404:
 *         description: Média introuvable
 */
router.put('/:id/status', requireAuth, async (req, res, next) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ message: 'Invalid id' });

  const { status } = req.body ?? {};
  if (!STATUSES.includes(status)) {
    return res.status(400).json({ message: 'status must be to_watch, watching or watched' });
  }
  try {
    const media = await pool.query('SELECT 1 FROM media WHERE id = $1', [id]);
    if (media.rows.length === 0) {
      return res.status(404).json({ message: 'Media not found' });
    }
    const result = await pool.query(
      `INSERT INTO user_media (user_id, media_id, status)
       VALUES ($1, $2, $3)
       ON CONFLICT (user_id, media_id) DO UPDATE SET status = EXCLUDED.status
       RETURNING status`,
      [req.user.id, id, status]
    );
    res.json({ mediaId: id, status: result.rows[0].status });
  } catch (err) {
    next(err);
  }
});

/**
 * @openapi
 * /api/media/{id}/status:
 *   delete:
 *     tags: [Media]
 *     summary: Retire le média de la liste de l'utilisateur connecté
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
 *         description: Statut supprimé
 *       400:
 *         description: Identifiant invalide
 *       401:
 *         description: Non authentifié
 */
router.delete('/:id/status', requireAuth, async (req, res, next) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ message: 'Invalid id' });
  try {
    await pool.query('DELETE FROM user_media WHERE user_id = $1 AND media_id = $2', [req.user.id, id]);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

export default router;