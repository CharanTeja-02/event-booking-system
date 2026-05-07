const express = require("express");
const router = express.Router();
const Event = require("../models/Event");

// GET events
router.get("/", async (req, res) => {
  const events = await Event.find();
  res.json(events);
});

// ⚡ SEED DATA
router.get("/seed", async (req, res) => {
  try {
    await Event.deleteMany({}); // Clear existing
    const sampleEvents = [
      { title: "Music Concert 2026", date: "2026-12-01", totalSeats: 30 },
      { title: "Tech Conference", date: "2026-11-15", totalSeats: 30 },
      { title: "Movie Premiere", date: "2026-10-20", totalSeats: 30 }
    ];
    const inserted = await Event.insertMany(sampleEvents);
    res.json({ message: "Seeded 3 events!", events: inserted });
  } catch (err) {
    res.status(500).json({ message: "Seed failed", error: err });
  }
});

// POST event
router.post("/", async (req, res) => {
  const event = new Event(req.body);
  await event.save();
  res.json(event);
});

module.exports = router;