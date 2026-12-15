import { SERVER_URL } from './config.js';

// Multiplayer skeleton: connects to the companion WebSocket server when configured.
// The local single-player prototype remains playable without a server.
export async function connectMultiplayer(name, onState) {
  if (!SERVER_URL) return null;
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(SERVER_URL);
    let ready = false;
    ws.addEventListener('open', () => {
      ready = true;
      ws.send(JSON.stringify({type:'join', name}));
      resolve({
        sendPosition(position) {
          if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify({type:'move', position}));
        }
      });
    });
    ws.addEventListener('message', e => {
      try { onState(JSON.parse(e.data)); } catch {}
    });
    ws.addEventListener('error', () => { if (!ready) reject(new Error('Server multiplayer tidak tersedia')); });
  });
}
