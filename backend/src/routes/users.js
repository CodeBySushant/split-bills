import { Router } from 'express';
import { pool } from '../db/pool.js';
import { requireAuth } from '../middleware/auth.js';

export const usersRouter = Router();

// Not in the assignment, but the "Create group" form needs a list to pick from.
usersRouter.get('/', requireAuth, async (req, res) => {
  const { rows } = await pool.query('SELECT id, name FROM users ORDER BY name');
  res.json(rows);
});
