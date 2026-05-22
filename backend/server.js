const express = require("express");
const http = require("http");
const cors = require("cors");

const { Server } = require("socket.io");

const connectDB = require("./config/db");

const Message = require("./models/Message");

const authRoutes = require("./routes/authRoutes");
const adminRoutes = require("./routes/adminRoutes");

connectDB();

const app = express();

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*"
  }
});

app.use(cors());

app.use(express.json());

app.use("/api/auth", authRoutes);

app.use("/api/admin", adminRoutes);


// ================= ONLINE USERS =================

let onlineUsers = [];


// ================= SOCKET =================

io.on("connection", (socket) => {

  console.log("User connected");


  // JOIN ROOM
  socket.on("joinRoom", async (username) => {

    socket.username = username;

    // ADD USER
    if (!onlineUsers.includes(username)) {
      onlineUsers.push(username);
    }

    // SEND ONLINE USERS
    io.emit("onlineUsers", onlineUsers);

    // LOAD OLD MESSAGES
    const oldMessages = await Message.find();

    socket.emit("loadMessages", oldMessages);

    // SYSTEM MESSAGE
    io.emit("message", {
      user: "System",
      text: `${username} joined chat`
    });
  });


  // SEND MESSAGE
  socket.on("sendMessage", async (data) => {

    if (!data.text || data.text.trim() === "") {
      return;
    }

    const message = await Message.create({
      sender: data.username,
      text: data.text
    });

    io.emit("message", {
      id: message._id,
      user: data.username,
      text: data.text
    });
  });


  // EDIT MESSAGE
  socket.on("editMessage", async (data) => {

    const updated = await Message.findByIdAndUpdate(
      data.messageId,
      {
        text: data.newText
      },
      {
        new: true
      }
    );

    io.emit("messageEdited", {
      messageId: updated._id,
      newText: updated.text
    });
  });


  // DISCONNECT
  socket.on("disconnect", () => {

    onlineUsers = onlineUsers.filter(
      user => user !== socket.username
    );

    io.emit("onlineUsers", onlineUsers);

    console.log("User disconnected");
  });

});


server.listen(5000, () => {
  console.log("Server running on port 5000");
});