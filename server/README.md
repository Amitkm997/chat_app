# Chat App Backend (Node.js + Express + Socket.IO + MongoDB)

## Setup
```bash
cd server
cp .env.example .env
# edit MONGO_URI, JWT_SECRET, CLIENT_ORIGIN (Expo URL)
npm i
npm run seed
npm run dev
```

## REST
- `POST /auth/register` `{ name, email, password }` → `{ token, user }`
- `POST /auth/login` `{ email, password }` → `{ token, user }`
- `GET /users` (auth) → list users
- `GET /conversations/:id/messages` (auth) → messages

## Socket events
- Client → `message:send` `{ to, text, clientId }`
- Server → `message:new` `{ id, from, to, text, status, clientId }`
- Client → `typing:start|stop` `{ to }`
- Server → `typing:start|stop` `{ from }`
- Client → `message:read` `{ messageIds, from }`
- Server → `message:read` `{ messageIds }`
- Server → `presence:update` `[userId,...]`
