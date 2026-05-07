const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema({
  eventId: String,
  seats: [String],
  status: String, // "locked" or "confirmed"
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Booking", bookingSchema);