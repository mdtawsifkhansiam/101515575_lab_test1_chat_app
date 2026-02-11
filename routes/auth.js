const express = require("express");
const bcrypt = require("bcryptjs");
const User = require("../models/User");

const router = express.Router();

router.post("/signup", async (req, res) => {
    try {
        const { username, firstname, lastname, password } = req.body;

        const hashed = await bcrypt.hash(password, 10);

        const user = new User({
            username,
            firstname,
            lastname,
            password: hashed
        });

        await user.save();
        res.json({ message: "User created successfully" });

    } catch (err) {
        res.status(400).json({ error: "Username already exists" });
    }
});

router.post("/login", async (req, res) => {
    const { username, password } = req.body;

    const user = await User.findOne({ username });
    if (!user) return res.status(400).json({ error: "User not found" });

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(400).json({ error: "Invalid password" });

    res.json({ message: "Login successful" });
});

module.exports = router;
