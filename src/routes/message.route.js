import express from "express";
import { createMessage, getRoomMessages } from "../controllers/message.controller.js";
import { requireAuth } from "../middlewares/auth.middleware.js";

const router = express.Router({ mergeParams: true });

router.post("/", requireAuth, createMessage);

router.get("/", requireAuth, getRoomMessages);

export default router;