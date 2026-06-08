import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

export const requireAuth = (req, res, next) => {
    try {
        const token = req.cookies.token;

        if(!token) {
            return res.status(401).json({ message: "Unauthorized" });
        };

        const decoded = jwt.verify(token, env.JWT_SECRET);

        req.userId = decoded.userId;

        next();

    } catch (error) {
        console.error(error);
        return res.status(401).json({ message: "Invalid or expired token" });
    };
};