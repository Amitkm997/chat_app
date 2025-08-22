import express from 'express';
import http from 'http';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB } from './db.js';
import authRoutes from './routes/auth.js';
import userRoutes from './routes/users.js';
import messageRoutes from './routes/messages.js';
import { initSockets } from './sockets.js';

dotenv.config();

const app = express();
app.use(cors({ origin: process.env.CLIENT_ORIGIN || '*', credentials: true }));
app.use(express.json());

app.get('/', (req, res)=> res.json({ ok: true }));
app.use('/auth', authRoutes);
app.use('/users', userRoutes);
app.use('/', messageRoutes);

const server = http.createServer(app);

connectDB(process.env.MONGO_URI).then(() => {
  initSockets(server, process.env.CLIENT_ORIGIN || '*');
  const port = process.env.PORT || 5000;
  server.listen(port, () => console.log(`API + WS on :${port}`));
});
