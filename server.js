import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';

const app = express();
const httpServer = createServer(app);

const io = new Server(httpServer, {
  cors: {
    origin: "*", // Allow connections from any origin
    methods: ["GET", "POST"]
  }
});

app.get('/', (req, res) => {
  res.send('SyncTune Server is running!');
});

io.on('connection', (socket) => {
  console.log(`Client connected: ${socket.id}`);

  socket.on('join_session', (sessionId) => {
    socket.join(sessionId);
    console.log(`Client ${socket.id} joined session: ${sessionId}`);
  });

  socket.on('host:add_tracks', ({ sessionId, tracks }) => {
    socket.to(sessionId).emit('client:add_tracks', tracks);
  });

  socket.on('host:sync', ({ sessionId, state }) => {
    socket.to(sessionId).emit('client:sync', state);
  });

  socket.on('disconnect', () => {
    console.log(`Client disconnected: ${socket.id}`);
  });
});

const PORT = process.env.PORT || 3001;
httpServer.listen(PORT, () => {
  console.log(`Server is listening on port ${PORT}`);
});
