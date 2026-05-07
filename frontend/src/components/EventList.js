import { useEffect, useState } from "react";
import EventCard from "./EventCard";

function EventList({ onSelectEvent }) {
  const [events, setEvents] = useState([]);

  useEffect(() => {
    fetch(`http://${window.location.hostname}:8080/api/events`)
      .then((res) => res.json())
      .then((data) => setEvents(data))
      .catch((err) => console.log(err));
  }, []);

  return (
    <div>
      <h2>Available Events</h2>

      {events.map((event) => (
        <EventCard
          key={event._id}
          title={event.title}
          onSelect={() => onSelectEvent(event)}
        />
      ))}
    </div>
  );
}

export default EventList;