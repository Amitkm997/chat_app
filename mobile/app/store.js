import { io } from 'socket.io-client';
import * as SecureStore from 'expo-secure-store';

class Store {
  token = null;
  me = null; // { id, name, email }
  socket = null;
  online = new Set();
}

export const store = new Store();

export async function initSocket() {
  const token = await SecureStore.getItemAsync('token');
  store.token = token;
  if (store.socket) store.socket.disconnect();
  store.socket = io(process.env.WS_URL || 'http://10.0.2.2:5000', {
    auth: { token }
  });
  store.socket.on('presence:update', (ids) => { store.online = new Set(ids); });
}
