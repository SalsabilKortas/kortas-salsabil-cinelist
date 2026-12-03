import express from 'express';
import cors from 'cors';
import pool, { initDb } from './db.js';
import mediaRouter from './routes/media.js';
import reviewsRouter from './routes/reviews.js';
import swaggerUi from 'swagger-ui-express';
import swaggerSpec from './swagger.js';
import { seedIfEmpty, seedUsersIfEmpty } from './seed.js';
import authRouter from './routes/auth.js';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.get('/api/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', database: 'connected' });
  } catch (err) {
    res.status(500).json({ status: 'error', database: 'disconnected' });
  }
});

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use('/api/auth', authRouter);
app.use('/api/media', mediaRouter);
app.use('/api/reviews', reviewsRouter);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: 'Internal server error' });
});

initDb()
  .then(() => seedIfEmpty())
  .then(() => seedUsersIfEmpty())
  .then(() => {
    app.listen(PORT, () => {
      console.log(`API démarrée sur http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Erreur de connexion à la base :', err.message);
    process.exit(1);
  });