import jwt from "jsonwebtoken";
import { env } from "./env.js";

export const generateToken = (userId) => {
    return jwt.sign(
        { userId: userId },
        env.JWT_SECRET,
        { expiresIn: "3d" }
    );
};