"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const http_1 = __importDefault(require("http"));
const socket_io_1 = require("socket.io");
const cors_1 = __importDefault(require("cors"));
const mongoose_1 = __importDefault(require("mongoose"));
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const dotenv_1 = __importDefault(require("dotenv"));
const User_1 = __importDefault(require("./models/User"));
const auth_1 = require("./middleware/auth");
dotenv_1.default.config();
const app = (0, express_1.default)();
app.use((0, cors_1.default)());
app.use(express_1.default.json());
const server = http_1.default.createServer(app);
const io = new socket_io_1.Server(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"],
    },
});
const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/socket_auth_db";
const PORT = Number(process.env.PORT) || 4000;
const JWT_SECRET = process.env.JWT_SECRET || "adityajain";
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "1d";
mongoose_1.default
    .connect(MONGO_URI)
    .then(() => console.log("✅ MongoDB connected"))
    .catch((err) => {
    console.error("❌ MongoDB connection error:", err);
    process.exit(1);
});
app.post("/api/auth/register", async (req, res) => {
    try {
        const { name, email, password } = req.body;
        if (!name || !email || !password)
            return res.status(400).json({ message: "Missing fields" });
        const existing = await User_1.default.findOne({ email });
        if (existing)
            return res.status(409).json({ message: "User already exists" });
        const salt = await bcryptjs_1.default.genSalt(10);
        const hashed = await bcryptjs_1.default.hash(password, salt);
        const newUser = new User_1.default({ name, email, password: hashed });
        await newUser.save();
        return res.status(201).json({ message: "User registered" });
    }
    catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Server error" });
    }
});
app.post("/api/auth/login", async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password)
            return res.status(400).json({ message: "Missing fields" });
        const user = await User_1.default.findOne({ email });
        if (!user)
            return res.status(401).json({ message: "Invalid credentials" });
        const isMatch = await bcryptjs_1.default.compare(password, user.password);
        if (!isMatch)
            return res.status(401).json({ message: "Invalid credentials" });
        const payload = { id: user._id, name: user.name, email: user.email };
        const token = jsonwebtoken_1.default.sign(payload, JWT_SECRET, { expiresIn: "1hr" });
        return res.json({ token, user: payload });
    }
    catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Server error" });
    }
});
app.get("/api/me", auth_1.authenticateToken, async (req, res) => {
    try {
        const userPayload = req.user;
        const user = await User_1.default.findById(userPayload.id).select("-password");
        if (!user)
            return res.status(404).json({ message: "User not found" });
        return res.json({ user });
    }
    catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Server error" });
    }
});
io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) {
        const err = new Error("Authentication error: token missing");
        return next(err);
    }
    jsonwebtoken_1.default.verify(token, JWT_SECRET, (err, decoded) => {
        if (err) {
            const e = new Error("Authentication error: token invalid");
            return next(e);
        }
        socket.data.user = decoded;
        next();
    });
});
io.on("connection", (socket) => {
    const user = socket.data.user;
    console.log(`🟢 New authenticated connection: ${socket.id} (user: ${user?.name || "unknown"})`);
    socket.on("join_room", ({ room }) => {
        socket.join(room);
        console.log(`User ${user?.name} (${socket.id}) joined room ${room}`);
        io.to(room).emit("receive_message", {
            room,
            text: `${user?.name || "Someone"} has joined the room!`,
            time: new Date().toLocaleTimeString(),
            sender: "system",
            name: "System",
        });
    });
    socket.on("send_message", (data) => {
        const message = {
            room: data.room,
            text: data.text,
            time: data.time || new Date().toLocaleTimeString(),
            sender: socket.data.user?.id || socket.id,
            name: socket.data.user?.name || "Anonymous",
        };
        console.log("Message sent:", message);
        io.to(data.room).emit("receive_message", message);
    });
    socket.on("disconnect", (reason) => {
        console.log("🔴 Disconnected:", socket.id, "reason:", reason);
    });
});
app.get("/", (_req, res) => {
    res.send("Socket.IO TypeScript Server with JWT Auth is running 🚀");
});
server.listen(PORT, () => {
    console.log(`✅ Server running on http://localhost:${PORT}`);
});
