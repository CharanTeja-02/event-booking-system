const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const http = require("http");
const os = require("os");
const { Server } = require("socket.io");
const { createAdapter } = require("@socket.io/redis-adapter");

const { redisClient, connectRedis } = require("./config/redis");

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

app.use(cors());
app.use(express.json());
app.set("io", io);

//  Connect Redis
connectRedis().then(() => {
  const pubClient = redisClient.duplicate();
  const subClient = redisClient.duplicate();
  
  Promise.all([pubClient.connect(), subClient.connect()]).then(() => {
    io.adapter(createAdapter(pubClient, subClient));
    console.log("Socket.io Redis adapter connected");
  });
});

//  Connect MongoDB
const mongoUri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/event-booking";
mongoose.connect(mongoUri)
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.log(err));

// WebSocket logic
const INSTANCE_ID = process.env.INSTANCE_ID || os.hostname();

io.on("connection", (socket) => {
  console.log(`User connected to [${INSTANCE_ID}]:`, socket.id);

  socket.on("lock-seat", async ({ eventId, seat }) => {
    const key = `${eventId}:${seat}`;
    try {
      const exists = await redisClient.get(key);
      if (exists) {
        socket.emit("lock-failed", { seat, message: "Seat already locked" });
      } else {
        await redisClient.setEx(key, 300, "locked");
        io.emit("seat-locked", { eventId, seat });
      }
    } catch (err) {
      console.error("Socket Lock Error:", err);
    }
  });

  socket.on("unlock-seat", async ({ eventId, seat }) => {
    const key = `${eventId}:${seat}`;
    await redisClient.del(key);
    io.emit("seat-unlocked", { eventId, seat });
  });

  socket.on("disconnect", () => {
    console.log("User disconnected");
  });
});

// Routes
app.use("/api/events", require("./routes/eventRoutes"));
app.use("/api/bookings", require("./routes/bookingRoutes"));

app.get("/api/info", (req, res) => {
  res.json({ instanceId: INSTANCE_ID });
});

// Start server
const PORT = 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});