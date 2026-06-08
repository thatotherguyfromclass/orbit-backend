import { pool } from "../db/db.js";
import { createRoomSchema } from "../schemas/room.schema.js";
import { ZodError } from "zod";

export const createRoom = async (req, res) => {
    try {
        const userId = req.userId;

        const result = createRoomSchema.parse(req.body);

        const { name } = result;

        const newRoom = await pool.query(`
            INSERT INTO rooms (name, created_by)
            VALUES ($1, $2)
            RETURNING *`,
        [name, userId]);

        const room = newRoom.rows[0];

        res.status(201).json({ message: "Room created", room });
    } catch (error) {
        if(error instanceof ZodError){
            return res.status(400).json({ message: error.issues[0].message });
        }
        console.error(error);
        res.status(500).json({ message: "Server error creating room" });
    }
};

export const getRooms = async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT * FROM rooms ORDER BY created_at DESC`);
        
            const rooms = result.rows;

            res.json({ rooms });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error getting rooms" });
    }
};

export const getRoomById = async (req, res) => {
    try {
        const roomId = req.params.id;

        const result = await pool.query(`
            SELECT * FROM rooms
            WHERE id = $1`,
        [roomId]);

        const room = result.rows[0];
        if(!room){
            return res.status(404).json({ message: "Room not found" });
        }

        res.json({ room });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error getting room" });
    }
};

export const getRoomsCreatedByUser = async (req, res) => {
    try {
        const userId = req.userId;

        const result = await pool.query(`
            SELECT * FROM rooms
            WHERE created_by = $1`,
        [userId]);

        if(result.rows.length === 0){
            return res.json({ message: "No rooms found" });
        }

        const rooms = result.rows;

        res.json({ rooms });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error getting rooms" });
    }
}

export const deleteRoom = async (req, res) => {
    try {
        const userId = req.userId;

        const roomId = req.params.id;

        const result = await pool.query(`
            SELECT * FROM rooms WHERE id = $1 AND created_by = $2`,
        [roomId, userId]);

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Room not found"
            });
        }

        await pool.query(`
            DELETE FROM rooms
            WHERE id = $1`,
        [roomId]);

        res.json({ message: "Room deleted successfully" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error deleting room" });
    }
};