import { pool } from "../db/db.js";
import { updateProfileSchema } from "../schemas/profile.schema.js";
import { ZodError } from "zod";

export const updateProfile = async (req, res) => {
    try {
        const result = updateProfileSchema.parse(req.body);
        const { display_name, bio, avatar_url } = result;

        const fields = [];
        const values = [];
        let index = 1;

        if(display_name !== undefined){
            fields.push(`display_name = $${index}`);
            values.push(display_name);
            index++;
        }

        if(bio !== undefined){
            fields.push(`bio = $${index}`);
            values.push(bio);
            index++;
        }

        if(avatar_url !== undefined){
            fields.push(`avatar_url = $${index}`);
            values.push(avatar_url);
            index++;
        }

        if(fields.length === 0){
            return res.status(400).json({ message: "No update data provided" });
        }
        
        values.push(req.userId);

        const updatedUser = await pool.query(`
            UPDATE users
            SET ${fields.join(", ")}, updated_at = NOW()
            WHERE id = $${index}
            RETURNING id, username, display_name, bio, avatar_url`,
        values);

        res.json({ message: "Profile updated successfully", user: updatedUser.rows[0] });
    } catch (error) {
        if(error instanceof ZodError){
            return res.status(400).json({ message: error.issues[0].message });
        }
        console.error(error);
        res.status(500).json({ message: "Server error updating profile" });
    }
};