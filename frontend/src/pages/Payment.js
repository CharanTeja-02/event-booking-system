function Payment({ event, seats, onConfirm }) {

  const pricePerSeat = 100;
  const total = seats.length * pricePerSeat;

  const handlePayment = async () => {

    console.log("PAYMENT BUTTON CLICKED");

    try {
      // 💳 STEP 1: Payment success
      console.log("STEP 1: Payment success");

      // ✅ STEP 2: Confirm booking in MongoDB
      console.log("STEP 2: Confirm booking");

      const confirmRes = await fetch(
        "http://localhost:8080/api/bookings",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            eventId: event._id,
            seats: seats,
          }),
        }
      );

      console.log(
        "CONFIRM RESPONSE STATUS:",
        confirmRes.status
      );

      const confirmData = await confirmRes.json();

      console.log(
        "CONFIRM RESPONSE DATA:",
        confirmData
      );

      // ❌ Booking failed
      if (!confirmRes.ok) {
        alert(confirmData.message);
        return;
      }

      // ✅ Success
      onConfirm();

    } catch (err) {

      console.log("PAYMENT ERROR:", err);

      alert("Something went wrong");
    }
  };

  return (
    <div style={{ padding: "20px" }}>

      <h2>Payment Page</h2>

      <h3>Event: {event.title}</h3>

      <h3>
        Seats: {seats.join(", ")}
      </h3>

      <h3>
        Total Amount: ₹{total}
      </h3>

      <button onClick={handlePayment}>
        Pay Now
      </button>

    </div>
  );
}

export default Payment;