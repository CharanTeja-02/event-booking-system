import { useState, useEffect } from "react";
import { io } from "socket.io-client";

const socket = io("http://localhost:8080");

function SeatSelection({ event, onProceed }) {
  const rows = 5;
  const cols = 6;

  const [confirmedSeats, setConfirmedSeats] = useState([]);
  const [lockedSeats, setLockedSeats] = useState([]);
  const [selectedSeats, setSelectedSeats] = useState([]);

  useEffect(() => {
    // 1. Fetch confirmed seats from MongoDB
    fetch(`http://localhost:8080/api/bookings/confirmed/${event._id}`)
      .then((res) => res.json())
      .then((data) => setConfirmedSeats(data));

    // 2. Fetch currently locked seats from Redis
    fetch(`http://localhost:8080/api/bookings/locked/${event._id}`)
      .then((res) => res.json())
      .then((data) => setLockedSeats(data));

    // 3. Listen for real-time updates
    socket.on("seat-locked", ({ eventId, seat }) => {
      if (eventId === event._id) {
        setLockedSeats((prev) => [...new Set([...prev, seat])]);
      }
    });

    socket.on("seat-unlocked", ({ eventId, seat }) => {
      if (eventId === event._id) {
        setLockedSeats((prev) => prev.filter((s) => s !== seat));
      }
    });

    socket.on("lock-failed", ({ seat, message }) => {
      alert(message);
      setSelectedSeats((prev) => prev.filter((s) => s !== seat));
    });

    return () => {
      socket.off("seat-locked");
      socket.off("seat-unlocked");
      socket.off("lock-failed");
    };
  }, [event._id]);

  const handleClick = (seat) => {
    if (confirmedSeats.includes(seat)) return;

    if (selectedSeats.includes(seat)) {
      // Deselect and unlock
      setSelectedSeats(selectedSeats.filter((s) => s !== seat));
      socket.emit("unlock-seat", { eventId: event._id, seat });
    } else {
      if (lockedSeats.includes(seat)) {
        alert("Seat is already locked by someone else!");
        return;
      }
      // Select and lock
      setSelectedSeats([...selectedSeats, seat]);
      socket.emit("lock-seat", { eventId: event._id, seat });
    }
  };

  const getSeatLabel = (i, j) => {
    return String.fromCharCode(65 + i) + (j + 1);
  };

  const handleProceed = () => {
    if (selectedSeats.length === 0) {
      alert("Please select at least one seat");
      return;
    }
    onProceed(selectedSeats);
  };

  return (
    <div style={{ padding: "20px" }}>
      <h2>Booking for: {event.title}</h2>
      <h3>Select Your Seats</h3>

      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} style={{ display: "flex" }}>
          {Array.from({ length: cols }).map((_, j) => {
            const seat = `${i}-${j}`;
            const isSelected = selectedSeats.includes(seat);
            const isConfirmed = confirmedSeats.includes(seat);
            const isLocked = lockedSeats.includes(seat) && !isSelected;

            let color = "lightgray";
            if (isConfirmed) color = "red";
            else if (isLocked) color = "orange"; // Show others' locks as orange
            else if (isSelected) color = "green";

            return (
              <div
                key={seat}
                onClick={() => handleClick(seat)}
                style={{
                  width: "45px",
                  height: "45px",
                  margin: "5px",
                  backgroundColor: color,
                  color: "black",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: (isConfirmed || isLocked) ? "not-allowed" : "pointer",
                  fontSize: "12px",
                  borderRadius: "4px",
                  border: isSelected ? "2px solid darkgreen" : "none"
                }}
              >
                {getSeatLabel(i, j)}
              </div>
            );
          })}
        </div>
      ))}

      <div style={{ marginTop: "15px" }}>
        <span style={{ marginRight: "10px" }}><span style={{ display: 'inline-block', width: '15px', height: '15px', backgroundColor: 'lightgray', marginRight: '5px' }}></span>Available</span>
        <span style={{ marginRight: "10px" }}><span style={{ display: 'inline-block', width: '15px', height: '15px', backgroundColor: 'green', marginRight: '5px' }}></span>Selected</span>
        <span style={{ marginRight: "10px" }}><span style={{ display: 'inline-block', width: '15px', height: '15px', backgroundColor: 'orange', marginRight: '5px' }}></span>Locked</span>
        <span style={{ marginRight: "10px" }}><span style={{ display: 'inline-block', width: '15px', height: '15px', backgroundColor: 'red', marginRight: '5px' }}></span>Booked</span>
      </div>

      <h3>Selected Seats: {selectedSeats.map(s => {
          const [r, c] = s.split('-').map(Number);
          return getSeatLabel(r, c);
      }).join(", ")}</h3>

      <button onClick={handleProceed} style={{ marginTop: "10px", padding: "10px 20px", cursor: "pointer" }}>
        Proceed to Payment
      </button>
    </div>
  );
}

export default SeatSelection;