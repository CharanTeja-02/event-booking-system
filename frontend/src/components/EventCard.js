function EventCard({ title, onSelect }) {
  return (
    <div style={{ border: "1px solid gray", margin: "10px", padding: "10px" }}>
      <h3>{title}</h3>
      <button onClick={onSelect}>Book Now</button>
    </div>
  );
}

export default EventCard;