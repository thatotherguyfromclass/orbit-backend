import express from "express";
import {
    createRoom,
    getRooms,
    getRoomById,
    getRoomsCreatedByUser,
    deleteRoom
} from "../controllers/room.controller.js";
import { requireAuth } from "../middlewares/auth.middleware.js";
import messageRoutes from "./message.route.js";
const router = express.Router();

router.post("/", requireAuth, createRoom);

router.get("/", requireAuth, getRooms);

router.get("/my-rooms", requireAuth, getRoomsCreatedByUser);

router.use("/:roomId/messages", messageRoutes);

router.get("/:id", requireAuth, getRoomById);

router.delete("/:id", requireAuth, deleteRoom);

export default router;