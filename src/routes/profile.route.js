import express from "express";
import { updateProfile } from "../controllers/profile.controller.js";
import { requireAuth } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.post("/update-profile", requireAuth, updateProfile);

export default router;