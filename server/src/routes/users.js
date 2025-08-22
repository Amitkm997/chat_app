import express from 'express';
import { User } from '../models/User.js';
import { auth } from '../middleware/auth.js';

const router = express.Router();

router.get('/', auth, async (req, res) => {
  const users = await User.find({ _id: { $ne: req.user.id } }, { passwordHash: 0 }).sort({ name: 1 });
  res.json(users.map(u => ({ id: u._id, name: u.name, email: u.email, lastSeen: u.lastSeen })));
});

export default router;
