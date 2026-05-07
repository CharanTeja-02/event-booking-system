import { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import EventList from "../components/EventList";
import SeatSelection from "../components/SeatSelection";
import Payment from "./Payment";

function Home() {
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [showPayment, setShowPayment] = useState(false);
  const [serverInfo, setServerInfo] = useState("Connecting...");

  useEffect(() => {
    const fetchInfo = () => {
      fetch(`http://${window.location.hostname}:8080/api/info`)
        .then(res => res.json())
        .then(data => setServerInfo(data.instanceId))
        .catch(() => setServerInfo("Offline"));
    };
    fetchInfo();
    const interval = setInterval(fetchInfo, 5000); // Polling for fault tolerance demo
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-slate-900 text-white">
      <Navbar />
      
      <div className="max-w-6xl mx-auto px-4 py-4">
        <div className="flex justify-end mb-4">
          <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${serverInfo === 'Offline' ? 'bg-red-500' : 'bg-emerald-500'}`}>
            Connected to: {serverInfo}
          </span>
        </div>

      {!selectedEvent && (
        <EventList onSelectEvent={setSelectedEvent} />
      )}

      {selectedEvent && !showPayment && (
        <SeatSelection
          event={selectedEvent}
          onProceed={(seats) => {
            setSelectedSeats(seats);
            setShowPayment(true);
          }}
        />
      )}

      {showPayment && (
        <Payment
          event={selectedEvent}
          seats={selectedSeats}
          onConfirm={() => {
            alert("Booking Confirmed!");
            setSelectedEvent(null);
            setSelectedSeats([]);
            setShowPayment(false);
          }}
        />
      )}
      </div>
    </div>
  );
}

export default Home;