import { generateToken } from "../config/generateToken.js";
import { cookieOptions } from "../config/cookieOptions.js";
import { registerSchema, loginSchema } from "../schemas/auth.schema.js";
import bcrypt from "bcrypt";
import { pool } from "../db/db.js";
import { ZodError } from "zod";

export const register = async (req, res) => {
    try {
        const result = registerSchema.parse(req.body);

        const { username, password } = result;

        const existing = await pool.query(`
            SELECT id FROM users
            WHERE username = $1`,
        [username]);
        if(existing.rows.length > 0){
            return res.status(400).json({ message: "Username already taken" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = await pool.query(`
            INSERT INTO users (username, password_hash)
            VALUES ($1, $2)
            RETURNING id, username, display_name, bio, avatar_url`,
        [username, hashedPassword]);

        const user = newUser.rows[0];

        const token = generateToken(user.id);

        res.cookie("token", token, cookieOptions);

        res.status(201).json({ message: "Account created successfully", user });
    } catch (error) {
        if(error instanceof ZodError){
            return res.status(400).json({ message: error.issues[0].message });
        }
        if(error.code === "23505"){
            return res.status(400).json({ message: "Username already taken" });
        }
        console.error(error);
        res.status(500).json({ message: "Server error during registration" });
    }
};

export const login = async (req, res) => {
    try {
        const result = loginSchema.parse(req.body);

        const { username, password } = result;

        const existingUser = await pool.query(`
            SELECT * FROM users
            WHERE username = $1`,
        [username]);
        const user = existingUser.rows[0];
        if(!user){
            return res.status(400).json({ message: "Invalid credentials" });
        }

        const isMatch = await bcrypt.compare(password, user.password_hash);
        if(!isMatch){
            return res.status(400).json({ message: "Invalid credentials" });
        }

        const cleanUser = {
            id: user.id,
            username: user.username,
            display_name: user.display_name,
            bio: user.bio,
            avatar_url: user.avatar_url
        };

        const token = generateToken(cleanUser.id);

        res.cookie("token", token, cookieOptions);

        res.json({ message: "Login successful", user: cleanUser });
    } catch (error) {
        if(error instanceof ZodError){
            return res.status(400).json({ message: error.issues[0].message });
        }
        console.error(error);
        res.status(500).json({ message: "Server error during registration" });
    }
};

export const logout = async (req, res) => {
    res.clearCookie("token", cookieOptions);
    res.json({ message: "Logout successful" });
};

export const me = async (req, res) => {
    try {
        const userId = req.userId;

        const result = await pool.query(`
            SELECT id, username, display_name, bio, avatar_url
            FROM users
            WHERE id = $1`,
        [userId]);

        const user = result.rows[0];
        if(!user){
            res.status(404).json({ message: "User not found" });
        }

        res.json({ user });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error getting user" });
    }
};