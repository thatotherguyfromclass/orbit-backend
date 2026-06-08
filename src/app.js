import express from "express";
import helmet from "helmet";
import cors from "cors";
import cookieParser from "cookie-parser";
import { env } from "./config/env.js";
import authRoutes from "./routes/auth.route.js";
import profileRoutes from "./routes/profile.route.js";
import roomRoutes from "./routes/room.route.js";
import messageRoutes from "./routes/message.route.js";

const app = express();

app.use(helmet());

app.use(cors({
    origin: env.CLIENT_URL,
    credentials: true
}));

app.use(express.json());

app.use(cookieParser());

app.get("/", (req, res) => {
    res.json({ message: "ORBIT API is running" });
});

app.use("/api/auth", authRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/rooms", roomRoutes);
app.use("/api/messages", messageRoutes);

export default app;