import jwt from "jsonwebtoken";
import express from "express";
import connection from "./connection.js";
import bcrypt from "bcryptjs"; // <-- import bcrypt

const SECRET_KEY = "mySecretKey123";
const router = express.Router();
export default router;

// ---------------------------
// Verify JWT Token
// ---------------------------
export function verifyToken(req, res, next) {
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1];
    if (!token) return res.status(401).send({ error: true, message: "No Token Provided" });

    jwt.verify(token, SECRET_KEY, (err, user) => {
        if (err) {
            console.log("JWT error:", err);
            return res.status(401).send({ error: true, message: "Invalid or Expired Token" });
        }
        req.user = user;
        next();
    });
}

// ---------------------------
// Signup
// ---------------------------
router.post("/signup", async (req, res) => {
    const { username, password, role } = req.body;
    if (!username || !password || !role) {
        return res.status(400).send({ error: true, message: "Missing Fields" });
    }

    try {
        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        const dbQuery = "INSERT INTO user(username, password, role) VALUES (?, ?, ?)";
        connection.query(dbQuery, [username, hashedPassword, role], (err, dbResult) => {
            if (err) return res.status(500).json({ error: true, message: "Database Error" });
            return res.status(201).json({ error: false, message: "Signup Success", userId: dbResult.insertId });
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: true, message: "Server Error" });
    }
});

// ---------------------------
// Login
// ---------------------------
router.post("/login", (req, res) => {
    const { username, password } = req.body;
    if (!username || !password) return res.status(400).send({ error: true, message: "Missing Fields" });

    connection.query("SELECT * FROM user WHERE username = ?", [username], async (err, results) => {
        if (err) return res.status(500).send({ error: true, message: "Database Error" });
        if (results.length === 0) return res.status(401).send({ error: true, message: "Invalid Username" });

        const user = results[0];

        // Compare password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(401).send({ error: true, message: "Invalid Password" });

        const token = jwt.sign(
            { id: user.userid, username: user.username, role: user.role },
            SECRET_KEY,
            { expiresIn: "1h" }
        );

        return res.status(200).json({ error: false, message: "Login Successful", token });
    });
});
