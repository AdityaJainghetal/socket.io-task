import express, { Request, Response } from "express";
import http from "http";
import { Server, Socket } from "socket.io";
import cors from "cors";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import User, { IUser } from "./models/User";
import { authenticateToken, AuthRequest } from "./middleware/auth";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

const MONGO_URI =
  process.env.MONGO_URI || "mongodb://localhost:27017/socket_auth_db";
const PORT = Number(process.env.PORT) || 4000;
const JWT_SECRET = process.env.JWT_SECRET || "adityajain";
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "1d";

mongoose
  .connect(MONGO_URI)
  .then(() => console.log("✅ MongoDB connected"))
  .catch((err) => {
    console.error("❌ MongoDB connection error:", err);
    process.exit(1);
  });

app.post("/api/auth/register", async (req: Request, res: Response) => {
  try {
    const { name, email, password } = req.body as {
      name: string;
      email: string;
      password: string;
    };
    if (!name || !email || !password)
      return res.status(400).json({ message: "Missing fields" });

    const existing = await User.findOne({ email });
    if (existing)
      return res.status(409).json({ message: "User already exists" });

    const salt = await bcrypt.genSalt(10);
    const hashed = await bcrypt.hash(password, salt);

    const newUser = new User({ name, email, password: hashed });
    await newUser.save();

    return res.status(201).json({ message: "User registered" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }
});


app.post("/api/auth/login", async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body as { email: string; password: string };
    if (!email || !password)
      return res.status(400).json({ message: "Missing fields" });

    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ message: "Invalid credentials" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch)
      return res.status(401).json({ message: "Invalid credentials" });

    const payload = { id: user._id, name: user.name, email: user.email };
    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: "1hr" });

    return res.json({ token, user: payload });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }
});

app.get("/api/me", authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const userPayload = req.user;
    const user = await User.findById(userPayload.id).select("-password");
    if (!user) return res.status(404).json({ message: "User not found" });
    return res.json({ user });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }
});

io.use((socket: Socket, next) => {
  const token = socket.handshake.auth?.token as string | undefined;
  if (!token) {
    const err = new Error("Authentication error: token missing");
    return next(err);
  }

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      const e = new Error("Authentication error: token invalid");
      return next(e);
    }

    socket.data.user = decoded;
    next();
  });
});

io.on("connection", (socket: Socket) => {
  const user = socket.data.user;
  console.log(
    `🟢 New authenticated connection: ${socket.id} (user: ${
      user?.name || "unknown"
    })`
  );

  socket.on("join_room", ({ room }: { room: string }) => {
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

  socket.on(
    "send_message",
    (data: { room: string; text: string; time?: string }) => {
      const message = {
        room: data.room,
        text: data.text,
        time: data.time || new Date().toLocaleTimeString(),
        sender: socket.data.user?.id || socket.id,
        name: socket.data.user?.name || "Anonymous",
      };
      console.log("Message sent:", message);
      io.to(data.room).emit("receive_message", message);
    }
  );

  socket.on("disconnect", (reason) => {
    console.log("🔴 Disconnected:", socket.id, "reason:", reason);
  });
});

app.get("/", (_req: Request, res: Response) => {
  res.send("Socket.IO TypeScript Server with JWT Auth is running 🚀");
});

server.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});
