import pool from './db.js';

// [title, type, genre, year, synopsis, status]
const DEMO_MEDIA = [
  ['Inception', 'movie', 'Science-fiction', 2010, 'Un voleur infiltre les rêves pour y dérober des secrets.', 'watched'],
  ['Breaking Bad', 'series', 'Drame', 2008, 'Un professeur de chimie bascule dans le trafic de drogue.', 'watched'],
  ['Interstellar', 'movie', 'Science-fiction', 2014, "Des astronautes cherchent une nouvelle planète pour l'humanité.", 'to_watch'],
  ['Dark', 'series', 'Thriller', 2017, "Des disparitions d'enfants révèlent les secrets de quatre familles.", 'watching'],
  ['Parasite', 'movie', 'Drame', 2019, "Une famille pauvre s'infiltre peu à peu chez une famille riche.", 'watched'],
];

// [index du média dans DEMO_MEDIA, author, rating, comment]
const DEMO_REVIEWS = [
  [0, 'Salsabil', 9, 'Un scénario brillant, à revoir plusieurs fois.'],
  [0, 'Amine', 8, 'Visuellement impressionnant.'],
  [1, 'Salsabil', 10, 'La meilleure série que j’ai vue.'],
  [3, 'Yasmine', 8, 'Complexe mais captivante.'],
  [4, 'Amine', 9, 'Surprenant du début à la fin.'],
];

export async function seedIfEmpty() {
  const { rows } = await pool.query('SELECT COUNT(*)::int AS count FROM media');
  if (rows[0].count > 0) return;

  const ids = [];
  for (const media of DEMO_MEDIA) {
    const result = await pool.query(
      `INSERT INTO media (title, type, genre, year, synopsis, status)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id`,
      media
    );
    ids.push(result.rows[0].id);
  }

  for (const [index, author, rating, comment] of DEMO_REVIEWS) {
    await pool.query(
      'INSERT INTO reviews (media_id, author, rating, comment) VALUES ($1, $2, $3, $4)',
      [ids[index], author, rating, comment]
    );
  }

  console.log('Données de démonstration insérées');
}