import express from "express";
import path from "path";
import { Server } from "socket.io";
import { fileURLToPath } from "url";

// Fix __dirname in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = process.env.PORT || 4000;

// Create HTTP server
const server = app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});

// Attach Socket.IO to server
const io = new Server(server);

// Static folder
app.use(express.static(path.join(__dirname, "public")));

// Socket connection
let socketConnected = new Set()
io.on("connection", onConnected);

function onConnected(socket) {
  console.log(socket.id);
  socketConnected.add(socket.id);
  io.emit('clients-total', socketConnected.size)


  socket.on('disconnect', () => {
    console.log('Socket disconnected', socket.id);
    socketConnected.delete(socket.id);
    io.emit('clients-total', socketConnected.size)
  })

  socket.on('message', (data) => {
    console.log('Received message:', data);
    socket.broadcast.emit('chat-message', data);
  })

  socket.on('feedback', (data) => {
    socket.broadcast.emit('feedback', data);
  })
}