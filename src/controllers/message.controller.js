import { pool } from "../db/db.js";
import { createMessageSchema } from "../schemas/message.schema.js";
import { ZodError } from "zod";

export const createMessage = async (req, res) => {
    try {
        const result = createMessageSchema.parse(req.body);

        const { content, reply_to_message_id } = result;

        const roomId = req.params.roomId;

        const room = await pool.query(
            `SELECT * FROM rooms WHERE id = $1`,
            [roomId]
        );

        if (room.rows.length === 0) {
            return res.status(404).json({ message: "Room not found" });
        }

        const messageResult = await pool.query(
            `
            INSERT INTO messages (room_id, user_id, content, reply_to_message_id)
            VALUES ($1, $2, $3, $4)
            RETURNING *
            `,
            [roomId, req.userId, content, reply_to_message_id ?? null]
        );

        res.status(201).json({
            message: messageResult.rows[0]
        });

    } catch (error) {

        if (error instanceof ZodError) {
            return res.status(400).json({ message: error.issues[0].message });
        }

        console.error(error);
        res.status(500).json({ message: "Server error sending message" });
    }
};

export const getRoomMessages = async (req, res) => {
    try {
        const roomId = req.params.roomId;

        const room = await pool.query(
            `SELECT * FROM rooms WHERE id = $1`,
            [roomId]
        );

        if (room.rows.length === 0) {
            return res.status(404).json({ message: "Room not found" });
        }

        const messages = await pool.query(
            `
            SELECT 
                m.id,
                m.content,
                m.created_at,
                m.reply_to_message_id,
                u.id AS user_id,
                u.username,
                u.display_name,
                u.avatar_url
            FROM messages m
            JOIN users u ON m.user_id = u.id
            WHERE m.room_id = $1
            ORDER BY m.created_at ASC
            `,
            [roomId]
        );

        res.json({
            messages: messages.rows
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error fetching messages" });
    }
};