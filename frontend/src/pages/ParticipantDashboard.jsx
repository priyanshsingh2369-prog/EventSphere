
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import "../styles/DashboardTheme.css";

function ParticipantDashboard() {
    const { user, logout } = useAuth();

    const [events, setEvents] = useState([]);
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");

    const fetchEvents = async () => {
        try {
            const response = await api.get("/api/events");
            setEvents(response.data);
        } catch (error) {
            setMessage("Unable to load events.");
        }
    };

    const fetchBookings = async () => {
        try {
            const response = await api.get("/api/bookings/my");
            setBookings(response.data);
        } catch (error) {
            setMessage("Unable to load your bookings.");
        }
    };

    const loadDashboard = async () => {
        setLoading(true);
        await Promise.all([
            fetchEvents(),
            fetchBookings()
        ]);
        setLoading(false);
    };

    const bookEvent = async (eventId) => {
        try {
            await api.post("/api/bookings", {
                eventId: eventId
            });

            setMessage("Event booked successfully!");
            await loadDashboard();
        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                "Unable to book this event."
            );
        }
    };

    const cancelBooking = async (bookingId) => {
        try {
            await api.patch(`/api/bookings/${bookingId}/cancel`);

            setMessage("Booking cancelled successfully!");
            await loadDashboard();
        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                "Unable to cancel booking."
            );
        }
    };

    useEffect(() => {
        loadDashboard();
    }, []);

    return (
        <div className="dashboard-page participant-dashboard">
            <h1>Participant Dashboard</h1>

            <h2>Welcome, {user?.name || "Participant"}!</h2>

            <button onClick={logout}>Logout</button>

            {message && <p>{message}</p>}

            <h2>Available Events</h2>

            {loading ? (
                <p>Loading...</p>
            ) : events.length === 0 ? (
                <p>No published events available.</p>
            ) : (
                events.map((event) => (
                    <div key={event.id} style={{
                        border: "1px solid #475569",
                        padding: "20px",
                        margin: "15px 0",
                        borderRadius: "10px"
                    }}>
                        <h3>{event.title}</h3>
                        <p>{event.description}</p>
                        <p>Venue: {event.venue}</p>
                        <p>Capacity: {event.capacity}</p>

                        <button onClick={() => bookEvent(event.id)}>
                            Book Event
                        </button>
                    </div>
                ))
            )}

            <hr />

            <h2>My Bookings</h2>

            {loading ? (
                <p>Loading bookings...</p>
            ) : bookings.length === 0 ? (
                <p>You have no bookings yet.</p>
            ) : (
                bookings.map((booking) => (
                    <div key={booking.bookingId} style={{
                        border: "1px solid #475569",
                        padding: "20px",
                        margin: "15px 0",
                        borderRadius: "10px"
                    }}>
                        <h3>{booking.eventTitle}</h3>
                        <p>Venue: {booking.venue}</p>
                        <p>Status: {booking.status}</p>
                        <p>Booking ID: {booking.bookingId}</p>

                        {booking.status === "CONFIRMED" && (
                            <button
                                onClick={() => cancelBooking(booking.bookingId)}
                            >
                                Cancel Booking
                            </button>
                        )}
                    </div>
                ))
            )}
        </div>
    );
}

export default ParticipantDashboard;
