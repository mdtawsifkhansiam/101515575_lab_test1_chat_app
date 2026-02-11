const express = require("express");
const mongoose = require("mongoose");
const http = require("http");
const socketIo = require("socket.io");
const cors = require("cors");

const authRoutes = require("./routes/auth");
const GroupMessage = require("./models/GroupMessage");
const PrivateMessage = require("./models/PrivateMessage");

const app = express();
const server = http.createServer(app);
const io = socketIo(server);

app.use(cors());
app.use(express.json());
app.use(express.static("view"));
app.use("/api", authRoutes);

mongoose.connect("mongodb+srv://admin:Admin12345@cluster0.vpjvbs4.mongodb.net/?appName=Cluster0")
.then(() => console.log("MongoDB Connected"))
.catch(err => console.log(err));

io.on("connection", (socket) => {

    // 🔹 JOIN ROOM
    socket.on("joinRoom", async (room) => {

        socket.join(room);

        // Send old messages ONLY for that room
        const oldMessages = await GroupMessage
            .find({ room: room })
            .sort({ date_sent: 1 });

        socket.emit("loadMessages", oldMessages);
    });

    // 🔹 GROUP MESSAGE
    socket.on("chatMessage", async (data) => {

        const message = new GroupMessage({
            from_user: data.from_user,
            room: data.room,
            message: data.message
        });

        await message.save();

        io.to(data.room).emit("message", message);
    });

    // 🔹 PRIVATE MESSAGE
    socket.on("privateMessage", async (data) => {

        const message = new PrivateMessage(data);
        await message.save();

        io.emit("receivePrivateMessage", message);
    });

    // 🔹 TYPING
    socket.on("typing", (room) => {
        socket.to(room).emit("typing", "Someone is typing...");
    });

});

server.listen(3000, () => {
    console.log("Server running on http://localhost:3000");
});
