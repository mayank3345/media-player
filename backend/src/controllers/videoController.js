import { pool } from '../config/database.js';
import { deleteThumbnail, uploadThumbnail } from '../middleware/uploadThumbnail.js';

async function hasSavedCategory(name) {
  const { rows } = await pool.query('SELECT 1 FROM categories WHERE name = $1', [name]);
  return rows.length > 0;
}

export async function listVideos(req, res, next) {
  try {
    const { search = '', category = '' } = req.query;
    const { rows } = await pool.query(
      `SELECT id, title, video_url, thumbnail_url, thumbnail_public_id, category, created_at FROM videos
       WHERE ($1 = '' OR title ILIKE '%' || $1 || '%')
       AND ($2 = '' OR category = $2) ORDER BY created_at DESC`,
      [search, category],
    );
    res.json(rows);
  } catch (error) { next(error); }
}

export async function getVideo(req, res, next) {
  try {
    const { rows } = await pool.query('SELECT id, title, video_url, thumbnail_url, thumbnail_public_id, category, created_at FROM videos WHERE id = $1', [req.params.id]);
    if (!rows[0]) return res.status(404).json({ error: 'Video not found.' });
    res.json(rows[0]);
  } catch (error) { next(error); }
}

export async function createVideo(req, res, next) {
  let image;
  try {
    const { title, video_url, category } = req.body ?? {};
    if (!title?.trim() || !video_url?.trim() || !category?.trim() || !req.file) return res.status(400).json({ error: 'Title, video URL, category, and thumbnail are required.' });
    if (!await hasSavedCategory(category.trim())) return res.status(400).json({ error: 'Save this category before adding the video.' });
    image = await uploadThumbnail(req.file.buffer);
    const { rows } = await pool.query(
      `INSERT INTO videos (title, video_url, thumbnail_url, thumbnail_public_id, category)
       VALUES ($1,$2,$3,$4,$5)
       RETURNING id, title, video_url, thumbnail_url, thumbnail_public_id, category, created_at`,
      [title.trim(), video_url.trim(), image.secure_url, image.public_id, category.trim()],
    );
    res.status(201).json(rows[0]);
  } catch (error) {
    if (image?.public_id) await deleteThumbnail(image.public_id).catch(() => {});
    next(error);
  }
}

export async function updateVideo(req, res, next) {
  let image;
  try {
    const { title, video_url, category } = req.body ?? {};
    if (!title?.trim() || !video_url?.trim() || !category?.trim()) return res.status(400).json({ error: 'Title, video URL, and category are required.' });
    if (!await hasSavedCategory(category.trim())) return res.status(400).json({ error: 'Choose a saved category.' });
    const existing = await pool.query('SELECT thumbnail_public_id FROM videos WHERE id=$1', [req.params.id]);
    if (!existing.rows[0]) return res.status(404).json({ error: 'Video not found.' });
    if (req.file) image = await uploadThumbnail(req.file.buffer);
    const { rows } = await pool.query(
      `UPDATE videos SET title=$1, video_url=$2, category=$3,
       thumbnail_url=COALESCE($4, thumbnail_url), thumbnail_public_id=COALESCE($5, thumbnail_public_id)
       WHERE id=$6 RETURNING id, title, video_url, thumbnail_url, thumbnail_public_id, category, created_at`,
      [title.trim(), video_url.trim(), category.trim(), image?.secure_url ?? null, image?.public_id ?? null, req.params.id],
    );
    if (image?.public_id && existing.rows[0].thumbnail_public_id) await deleteThumbnail(existing.rows[0].thumbnail_public_id).catch(() => {});
    res.json(rows[0]);
  } catch (error) {
    if (image?.public_id) await deleteThumbnail(image.public_id).catch(() => {});
    next(error);
  }
}

export async function deleteVideo(req, res, next) {
  try {
    const { rows } = await pool.query('DELETE FROM videos WHERE id = $1 RETURNING thumbnail_public_id', [req.params.id]);
    if (!rows[0]) return res.status(404).json({ error: 'Video not found.' });
    if (rows[0].thumbnail_public_id) await deleteThumbnail(rows[0].thumbnail_public_id);
    res.status(204).end();
  } catch (error) { next(error); }
}
