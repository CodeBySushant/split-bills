import jwt from 'jsonwebtoken';
import { JWT_SECRET } from '../config.js';
import { pool } from '../db/pool.js';
import { HttpError } from '../utils/httpError.js';

// Checks the header "Authorization: Bearer <token>" and sets req.userId.
export function requireAuth(req, res, next) {
  try {
    const token = req.headers.authorization.split(' ')[1];
    req.userId = jwt.verify(token, JWT_SECRET).userId;
  } catch {
    throw new HttpError(401, 'Please log in');
  }
  next();
}

// Protects every /groups/:id route.
export async function requireMember(req, res, next) {
  const { rows } = await pool.query(
    'SELECT 1 FROM group_members WHERE group_id = $1 AND user_id = $2',
    [req.params.id, req.userId]
  );
  if (rows.length === 0) throw new HttpError(403, 'You are not a member of this group');
  next();
}
