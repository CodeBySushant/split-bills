import cors from 'cors';
import express from 'express';
import { CORS_ORIGIN, PORT } from './config.js';
import { errorHandler } from './middleware/errorHandler.js';
import { authRouter } from './routes/auth.js';
import { groupsRouter } from './routes/groups.js';
import { usersRouter } from './routes/users.js';

const app = express();

app.use(cors({ origin: CORS_ORIGIN }));
app.use(express.json());

app.use('/auth', authRouter);
app.use('/users', usersRouter);
app.use('/groups', groupsRouter);
app.use(errorHandler);

app.listen(PORT, () => console.log(`API running at http://localhost:${PORT}`));
