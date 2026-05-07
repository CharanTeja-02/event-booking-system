const express = require("express");
const router = express.Router();

const Booking = require("../models/Booking");
const { redisClient } = require("../config/redis");


// 🔓 GET LOCKED SEATS (Redis)
router.get("/locked/:eventId", async (req, res) => {
  const { eventId } = req.params;
  try {
    const keys = await redisClient.keys(`${eventId}:*`);
    const lockedSeats = keys.map(key => key.split(":")[1]);
    res.json(lockedSeats);
  } catch (err) {
    console.error("Redis Get Locks Error:", err);
    res.status(500).json({ message: "Error fetching locked seats" });
  }
});


// 🔒 GET CONFIRMED SEATS (MongoDB)
router.get("/confirmed/:eventId", async (req, res) => {
  const { eventId } = req.params;
  try {
    const bookings = await Booking.find({ eventId });
    const confirmedSeats = bookings.flatMap(b => b.seats);
    res.json(confirmedSeats);
  } catch (err) {
    console.error("Mongo Get Bookings Error:", err);
    res.status(500).json({ message: "Error fetching confirmed seats" });
  }
});


// 🔒 LOCK SEATS (Redis)
router.post("/lock", async (req, res) => {
  const { eventId, seats } = req.body;

  try {
    for (let seat of seats) {
      const key = `${eventId}:${seat}`;

      const exists = await redisClient.get(key);

      if (exists) {
        return res.status(400).json({
          message: `Seat ${seat} already locked!`,
        });
      }
    }

    // 🔒 Lock seats for 5 minutes (300 sec)
    for (let seat of seats) {
      const key = `${eventId}:${seat}`;
      await redisClient.setEx(key, 300, "locked");
    }

    res.json({ message: "Seats locked successfully" });

  } catch (err) {
    console.error("Redis Lock Error:", err);
    res.status(500).json({ message: "Error locking seats" });
  }
});


// ✅ CONFIRM BOOKING (MongoDB)
router.post("/", async (req, res) => {
  const { eventId, seats } = req.body;

  try {

    // ✅ Check if seats already booked in MongoDB
    for (let seat of seats) {

      const alreadyBooked = await Booking.findOne({
      eventId,
      seats: { $in: [seat] },
      });

      if (alreadyBooked) {
        return res.status(400).json({
          message: `Seat ${seat} already booked`,
        });
      }
    }

    // ✅ Create booking
    const booking = new Booking({
      eventId,
      seats,
      status: "confirmed",
    });

    await booking.save();
    console.log("Booking saved:", booking);

    // 🔓 Remove Redis locks
    const io = req.app.get("io");
    for (let seat of seats) {
      const key = `${eventId}:${seat}`;
      await redisClient.del(key);
      io.emit("seat-unlocked", { eventId, seat });
    }

    res.json(booking);

  } catch (err) {
    console.error("Booking Error:", err);
    res.status(500).json({ message: "Error confirming booking" });
  }
});


// (Optional) GET all bookings
router.get("/", async (req, res) => {
  const bookings = await Booking.find();
  res.json(bookings);
});

module.exports = router;