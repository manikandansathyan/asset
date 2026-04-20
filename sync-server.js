// Lightweight WebSocket server for real-time state sync between browser tabs
// Run with: node sync-server.js

const { WebSocketServer } = require('ws');

const PORT = 3099;
const wss = new WebSocketServer({ port: PORT });

console.log(`[Sync Server] Running on ws://localhost:${PORT}`);

wss.on('connection', (ws) => {
  console.log(`[Sync] Client connected. Total: ${wss.clients.size}`);

  ws.on('message', (data) => {
    // Broadcast to every OTHER connected client
    wss.clients.forEach((client) => {
      if (client !== ws && client.readyState === 1) {
        client.send(data.toString());
      }
    });
  });

  ws.on('close', () => {
    console.log(`[Sync] Client disconnected. Total: ${wss.clients.size}`);
  });
});
