"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const http_1 = __importDefault(require("http"));
const socket_io_1 = require("socket.io");
const cors_1 = __importDefault(require("cors"));
const app = (0, express_1.default)();
app.use((0, cors_1.default)());
const server = http_1.default.createServer(app);
const io = new socket_io_1.Server(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"],
    },
});
// Socket connection
io.on("connection", (socket) => {
    console.log("🟢 New connection:", socket.id);
    // Join Room Event
    socket.on("join_room", ({ room, name }) => {
        socket.join(room);
        console.log(`User ${name} (${socket.id}) joined room ${room}`);
        const systemMessage = {
            room,
            text: `${name} has joined the room!`,
            time: new Date().toLocaleTimeString(),
            sender: "system",
            name: "System",
        };
        io.to(room).emit("receive_message", systemMessage);
    });
    // Send Message Event
    socket.on("send_message", (data) => {
        console.log("Message sent:", data);
        io.to(data.room).emit("receive_message", data);
    });
    // Disconnect Event
    socket.on("disconnect", () => {
        console.log("🔴 Disconnected:", socket.id);
    });
});
// Default route (optional)
app.get("/", (_req, res) => {
    res.send("Socket.IO TypeScript Server is running 🚀");
});
const PORT = 4000;
server.listen(PORT, () => {
    console.log(`✅ Local Server running on http://localhost:${PORT}`);
});
