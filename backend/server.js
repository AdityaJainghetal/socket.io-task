const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");

const app = express();
app.use(cors());
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

io.on("connection", (socket) => {
  console.log("🟢 New connection:", socket.id);

  socket.on("join_room", ({ room, name }) => {
    socket.join(room);
    console.log(`User ${name} (${socket.id}) joined room ${room}`);

    io.to(room).emit("receive_message", {
      room,
      text: `${name} has joined the room!`,
      time: new Date().toLocaleTimeString(),
      sender: "system",
      name: "System",
    });
  });

  socket.on("send_message", (data) => {
    console.log("Message sent:", data);
    io.to(data.room).emit("receive_message", data);
  });

  socket.on("disconnect", () => {
    console.log("🔴 Disconnected:", socket.id);
  });
});

server.listen(4000, () => {
  console.log("✅ Local Server running on http://localhost:4000");
});
