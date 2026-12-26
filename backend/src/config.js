import 'dotenv/config';

export const {
  DATABASE_URL,
  JWT_SECRET,
  PORT = 4000,
  CORS_ORIGIN = 'http://localhost:5173',
} = process.env;

if (!DATABASE_URL || !JWT_SECRET) {
  throw new Error('Set DATABASE_URL and JWT_SECRET in .env (see .env.example)');
}
