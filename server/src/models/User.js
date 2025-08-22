import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, index: true },
  passwordHash: { type: String, required: true },
  lastSeen: { type: Date, default: null }
}, { timestamps: true });

export const User = mongoose.model('User', userSchema);
