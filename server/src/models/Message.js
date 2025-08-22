import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema({
  conversationId: { type: String, index: true },
  from: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  to: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  text: { type: String, required: true },
  status: { type: String, enum: ['sent', 'delivered', 'read'], default: 'sent', index: true },
  clientId: { type: String }
}, { timestamps: true });

export const Message = mongoose.model('Message', messageSchema);
