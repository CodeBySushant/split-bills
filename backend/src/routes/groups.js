import { Router } from 'express';
import { requireAuth, requireMember } from '../middleware/auth.js';
import * as groupService from '../services/groupService.js';
import { validateExpense, validateGroup, validateSettlement } from '../utils/validate.js';

export const groupsRouter = Router();

groupsRouter.use(requireAuth);
groupsRouter.use('/:id', requireMember);

groupsRouter.get('/', async (req, res) => {
  res.json(await groupService.listGroups(req.userId));
});

groupsRouter.post('/', async (req, res) => {
  validateGroup(req.body);
  res.status(201).json(await groupService.createGroup(req.body, req.userId));
});

groupsRouter.get('/:id', async (req, res) => {
  res.json(await groupService.getGroup(req.params.id));
});

groupsRouter.post('/:id/expenses', async (req, res) => {
  validateExpense(req.body);
  res.status(201).json(await groupService.addExpense(req.params.id, req.body));
});

groupsRouter.post('/:id/settlements', async (req, res) => {
  validateSettlement(req.body);
  res.status(201).json(await groupService.addSettlement(req.params.id, req.body));
});
