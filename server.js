import { Server } from "socket.io";
import app from "./src/app.js";
import { env } from "./src/config/env.js";
import http from "http";
import jwt from "jsonwebtoken";
import cookie from "cookie";
import { pool } from "./src/db/db.js";

const PORT = env.PORT || 5000;

const server = http.createServer(app);

const io = new Server(server, {
    cors: {
        origin: env.CLIENT_URL,
        credentials: true
    }
});

io.use((socket, next) => {
    try {
        const rawCookie = socket.handshake.headers.cookie;

        if (!rawCookie) return next(new Error("No cookie found"));

        const parsed = cookie.parse(rawCookie);
        const token = parsed.token;

        if (!token) return next(new Error("No token found"));

        const decoded = jwt.verify(token, env.JWT_SECRET);

        socket.userId = decoded.userId;

        next();
    } catch (error) {
        return next(new Error("Unauthorized socket"));
    }
});

io.on("connection", (socket) => {

    console.log("SOCKET CONNECTED:", socket.userId);

    socket.on("join_room", (roomId) => {
        if (!roomId) return;

        socket.join(roomId);

        socket.to(roomId).emit("user_joined", {
            userId: socket.userId,
            roomId
        });
    });

    socket.on("leave_room", (roomId) => {
        if (!roomId) return;

        socket.leave(roomId);

        socket.to(roomId).emit("user_left", {
            userId: socket.userId,
            roomId
        });
    });

    socket.on("send_message", async ({ roomId, content }) => {
        try {

            if (!roomId || !content?.trim()) return;

            const messageResult = await pool.query(
                `
                INSERT INTO messages (room_id, user_id, content)
                VALUES ($1, $2, $3)
                RETURNING *
                `,
                [roomId, socket.userId, content]
            );

            const message = messageResult.rows[0];

            const userResult = await pool.query(
                `
                SELECT username, display_name, avatar_url
                FROM users
                WHERE id = $1
                `,
                [socket.userId]
            );

            const user = userResult.rows[0];

            io.to(roomId).emit("receive_message", {
                id: message.id,
                roomId: message.room_id,
                userId: message.user_id,
                content: message.content,
                createdAt: message.created_at,
                username: user.username,
                displayName: user.display_name,
                avatarUrl: user.avatar_url
            });

        } catch (err) {
            console.error("send_message error:", err);
        }
    });

    socket.on("disconnect", () => {
        console.log("SOCKET DISCONNECTED:", socket.userId);
    });
});

server.listen(PORT, () => {
    console.log(`ORBIT is running on Port ${PORT}`);
});