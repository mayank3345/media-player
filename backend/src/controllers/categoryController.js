import { pool } from '../config/database.js';

export async function listCategories(_req, res, next) {
  try {
    const { rows } = await pool.query('SELECT id, name FROM categories ORDER BY name ASC');
    res.json(rows);
  } catch (error) { next(error); }
}

export async function createCategory(req, res, next) {
  try {
    const name = req.body?.name?.trim();
    if (!name) return res.status(400).json({ error: 'Enter a category name.' });
    if (name.length > 100) return res.status(400).json({ error: 'Category names must be 100 characters or fewer.' });
    const { rows } = await pool.query(
      'INSERT INTO categories (name) VALUES ($1) ON CONFLICT (name) DO UPDATE SET name = EXCLUDED.name RETURNING id, name',
      [name],
    );
    res.status(201).json(rows[0]);
  } catch (error) { next(error); }
}
