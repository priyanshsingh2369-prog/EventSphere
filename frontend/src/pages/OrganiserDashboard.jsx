
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import "../styles/DashboardTheme.css";

const emptyForm = {
    title: "",
    description: "",
    venue: "",
    startDate: "",
    endDate: "",
    capacity: 100
};

function OrganiserDashboard() {
    const { user, logout } = useAuth();

    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");
    const [form, setForm] = useState(emptyForm);
    const [creating, setCreating] = useState(false);
    const [editingEventId, setEditingEventId] = useState(null);

    const fetchEvents = async () => {
        try {
            const response = await api.get("/api/events/my");
            setEvents(response.data);
        } catch (error) {
            setMessage("Unable to load your events.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchEvents();
    }, []);

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const resetForm = () => {
        setForm({ ...emptyForm });
        setEditingEventId(null);
    };

    // CREATE EVENT
    const createEvent = async (e) => {
        e.preventDefault();
        setCreating(true);
        setMessage("");

        try {
            await api.post("/api/events", {
                ...form,
                capacity: Number(form.capacity)
            });

            setMessage("Event created successfully!");
            resetForm();
            await fetchEvents();
        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                "Unable to create event."
            );
        } finally {
            setCreating(false);
        }
    };

    // LOAD EVENT DETAILS INTO EDIT FORM
    const startEditing = (event) => {
        if (event.status !== "DRAFT") {
            setMessage("Only draft events can be edited.");
            return;
        }

        setEditingEventId(event.id);

        setForm({
            title: event.title,
            description: event.description,
            venue: event.venue,
            startDate: event.startDate?.slice(0, 16) || "",
            endDate: event.endDate?.slice(0, 16) || "",
            capacity: event.capacity
        });

        setMessage(`Editing: ${event.title}`);

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    };

    // UPDATE EVENT
    const updateEvent = async (e) => {
        e.preventDefault();

        if (!editingEventId) return;

        setCreating(true);
        setMessage("");

        try {
            await api.put(`/api/events/${editingEventId}`, {
                ...form,
                capacity: Number(form.capacity)
            });

            setMessage("Event updated successfully!");
            resetForm();
            await fetchEvents();
        } catch (error) {
            const validationErrors = error.response?.data?.errors;

            const validationMessage = validationErrors
                ? Object.values(validationErrors).flat().join(" ")
                : null;

            setMessage(
                validationMessage ||
                error.response?.data?.message ||
                "Unable to update event."
            );
        } finally {
            setCreating(false);
        }
    };

    // PUBLISH EVENT
    const publishEvent = async (id) => {
        try {
            await api.patch(`/api/events/${id}/publish`);
            setMessage("Event published successfully!");
            await fetchEvents();
        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                "Unable to publish event."
            );
        }
    };

    // CANCEL EVENT
    const cancelEvent = async (id) => {
        if (!window.confirm("Are you sure you want to cancel this event?")) {
            return;
        }

        try {
            await api.patch(`/api/events/${id}/cancel`);
            setMessage("Event cancelled successfully!");
            await fetchEvents();
        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                "Unable to cancel event."
            );
        }
    };

    return (
        <div className="dashboard-page organiser-dashboard">
            <h1>Event Organiser Dashboard</h1>

            <h2>Welcome, {user?.name || "Organiser"}!</h2>

            <button onClick={logout}>Logout</button>

            {message && <p>{message}</p>}

            <hr />

            <h2>
                {editingEventId
                    ? "Edit Draft Event"
                    : "Create New Event"}
            </h2>

            <form
                onSubmit={editingEventId ? updateEvent : createEvent}
            >
                <input
                    name="title"
                    placeholder="Event title"
                    value={form.title}
                    onChange={handleChange}
                    required
                />

                <br /><br />

                <textarea
                    name="description"
                    placeholder="Event description (minimum 10 characters)"
                    value={form.description}
                    onChange={handleChange}
                    minLength={10}
                    maxLength={2000}
                    required
                />

                <br /><br />

                <input
                    name="venue"
                    placeholder="Event venue"
                    value={form.venue}
                    onChange={handleChange}
                    required
                />

                <br /><br />

                <label>Start date and time</label>
                <br />

                <input
                    type="datetime-local"
                    name="startDate"
                    value={form.startDate}
                    onChange={handleChange}
                    required
                />

                <br /><br />

                <label>End date and time</label>
                <br />

                <input
                    type="datetime-local"
                    name="endDate"
                    value={form.endDate}
                    onChange={handleChange}
                    required
                />

                <br /><br />

                <input
                    type="number"
                    name="capacity"
                    min="1"
                    placeholder="Capacity"
                    value={form.capacity}
                    onChange={handleChange}
                    required
                />

                <br /><br />

                <button type="submit" disabled={creating}>
                    {creating
                        ? "Please wait..."
                        : editingEventId
                            ? "Save Changes"
                            : "Create Event"}
                </button>

                {editingEventId && (
                    <button
                        type="button"
                        onClick={resetForm}
                        style={{ marginLeft: "10px" }}
                    >
                        Cancel Editing
                    </button>
                )}
            </form>

            <hr />

            <h2>My Events</h2>

            {loading ? (
                <p>Loading events...</p>
            ) : events.length === 0 ? (
                <p>You haven't created any events yet.</p>
            ) : (
                events.map((event) => (
                    <div
                        key={event.id}
                        style={{
                            border: "1px solid #475569",
                            padding: "20px",
                            margin: "15px 0",
                            borderRadius: "10px"
                        }}
                    >
                        <h3>{event.title}</h3>

                        <p>{event.description}</p>
                        <p>Venue: {event.venue}</p>
                        <p>Capacity: {event.capacity}</p>
                        <p>Status: {event.status}</p>

                        {event.status === "DRAFT" && (
                            <>
                                <button
                                    onClick={() => startEditing(event)}
                                >
                                    Edit Draft
                                </button>

                                <button
                                    onClick={() => publishEvent(event.id)}
                                    style={{ marginLeft: "10px" }}
                                >
                                    Publish Event
                                </button>
                            </>
                        )}

                        {event.status !== "CANCELLED" && (
                            <button
                                onClick={() => cancelEvent(event.id)}
                                style={{ marginLeft: "10px" }}
                            >
                                Cancel Event
                            </button>
                        )}
                    </div>
                ))
            )}
        </div>
    );
}

export default OrganiserDashboard;
