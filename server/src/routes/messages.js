import express from 'express';
import { auth } from '../middleware/auth.js';
import { Message } from '../models/Message.js';
import { convoId } from '../utils/id.js';

const router = express.Router();

// Get messages for conversation with :id (other user id)
router.get('/conversations/:id/messages', auth, async (req, res) => {
  const otherId = req.params.id;
  const cid = convoId(req.user.id, otherId);
  const msgs = await Message.find({ conversationId: cid }).sort({ createdAt: 1 });
  res.json(msgs.map(doc => ({
    id: doc._id.toString(),
    conversationId: doc.conversationId,
    from: doc.from.toString(),
    to: doc.to.toString(),
    text: doc.text,
    status: doc.status,
    clientId: doc.clientId || null,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt
  })));
});

export default router;
