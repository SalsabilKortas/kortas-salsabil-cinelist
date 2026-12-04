import dotenv from 'dotenv';
import pg from 'pg';

dotenv.config({ path: '../.env' });

const pool = new pg.Pool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 5432,
  user: process.env.POSTGRES_USER,
  password: process.env.POSTGRES_PASSWORD,
  database: process.env.POSTGRES_DB,
});

export async function initDb() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS media (
      id SERIAL PRIMARY KEY,
      title VARCHAR(200) NOT NULL,
      type VARCHAR(10) NOT NULL CHECK (type IN ('movie', 'series')),
      genre VARCHAR(100),
      year INTEGER,
      synopsis TEXT
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id SERIAL PRIMARY KEY,
      media_id INTEGER NOT NULL REFERENCES media(id) ON DELETE CASCADE,
      author VARCHAR(100) NOT NULL,
      rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 10),
      comment TEXT,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      username VARCHAR(50) UNIQUE NOT NULL,
      password_hash VARCHAR(100) NOT NULL,
      role VARCHAR(10) NOT NULL DEFAULT 'user' CHECK (role IN ('admin', 'user'))
    );

    ALTER TABLE media DROP COLUMN IF EXISTS status;

    CREATE TABLE IF NOT EXISTS user_media (
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      media_id INTEGER NOT NULL REFERENCES media(id) ON DELETE CASCADE,
      status VARCHAR(10) NOT NULL CHECK (status IN ('to_watch', 'watching', 'watched')),
      PRIMARY KEY (user_id, media_id)
    );
  `);
}

export default pool;