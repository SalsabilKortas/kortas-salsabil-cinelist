import pool from './db.js';
import bcrypt from 'bcryptjs';

// [title, type, genre, year, synopsis, status]
const DEMO_MEDIA = [
  ['Inception', 'movie', 'Science fiction', 2010, 'A thief who steals secrets by entering people’s dreams.', 'watched'],
  ['Breaking Bad', 'series', 'Drama', 2008, 'A chemistry teacher turns to making and selling drugs.', 'watched'],
  ['Interstellar', 'movie', 'Science fiction', 2014, 'Astronauts travel through a wormhole to find a new home for humanity.', 'to_watch'],
  ['Dark', 'series', 'Thriller', 2017, 'Missing children expose the secrets of four families in a small German town.', 'watching'],
  ['Parasite', 'movie', 'Drama', 2019, 'A poor family gradually infiltrates the household of a wealthy one.', 'watched'],
];

// [media index in DEMO_MEDIA, author, rating, comment]
const DEMO_REVIEWS = [
  [0, 'Salsabil', 9, 'A brilliant plot, worth watching more than once.'],
  [0, 'Amine', 8, 'Visually stunning.'],
  [1, 'Salsabil', 10, 'The best series I have ever watched.'],
  [3, 'Yasmine', 8, 'Complex but gripping.'],
  [4, 'Amine', 9, 'Surprising from start to finish.'],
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

  console.log('Demo data inserted');
}

// [username, password, role]
const DEMO_USERS = [
  ['admin', 'admin123', 'admin'],
  ['user', 'user123', 'user'],
];

export async function seedUsersIfEmpty() {
  const { rows } = await pool.query('SELECT COUNT(*)::int AS count FROM users');
  if (rows[0].count > 0) return;

  for (const [username, password, role] of DEMO_USERS) {
    const hash = await bcrypt.hash(password, 10);
    await pool.query(
      'INSERT INTO users (username, password_hash, role) VALUES ($1, $2, $3)',
      [username, hash, role]
    );
  }
  console.log('Demo users inserted');
}