
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import "../styles/DashboardTheme.css";

function AdminDashboard() {
    const { user, logout } = useAuth();

    const [stats, setStats] = useState(null);
    const [users, setUsers] = useState([]);
    const [events, setEvents] = useState([]);
    const [bookings, setBookings] = useState([]);

    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");
	const [editingEvent, setEditingEvent] = useState(null);

const [eventForm, setEventForm] = useState({
    title: "",
    description: "",
    venue: "",
    startDate: "",
    endDate: "",
    capacity: 1
});

    // Fetch users
    const fetchUsers = async () => {
        const response = await api.get("/api/admin/users");
        setUsers(response.data);
    };

    // Load dashboard data
    const loadDashboard = async () => {
        setLoading(true);
        setMessage("");

        try {
            const [
                statsResponse,
                usersResponse,
                eventsResponse,
                bookingsResponse
            ] = await Promise.all([
                api.get("/api/admin/dashboard"),
                api.get("/api/admin/users"),
                api.get("/api/admin/events"),
                api.get("/api/admin/bookings")
            ]);

            setStats(statsResponse.data);
            setUsers(usersResponse.data);
            setEvents(eventsResponse.data);
            setBookings(bookingsResponse.data);

        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                "Unable to load admin dashboard."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadDashboard();
    }, []);

    // Change user role
    const handleRoleChange = async (userId, newRole) => {
        try {
            await api.put(`/api/admin/users/${userId}/role`, {
                role: newRole
            });

            alert("User role updated successfully!");

            await fetchUsers();

        } catch (error) {
            alert(
                error.response?.data?.message ||
                "Failed to update user role."
            );
        }
    };

    // Delete user
    const handleDeleteUser = async (userId) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this user? This action cannot be undone."
        );

        if (!confirmed) return;

        try {
            await api.delete(`/api/admin/users/${userId}`);

            alert("User deleted successfully!");

            await fetchUsers();

        } catch (error) {
            alert(
                error.response?.data?.message ||
                "Failed to delete user."
            );
        }
    };
// Start editing an event
const handleEditEvent = (event) => {
    if (event.status !== "DRAFT") {
        alert("Only draft events can be edited.");
        return;
    }

    setEditingEvent(event.id);

    setEventForm({
        title: event.title || "",
        description: event.description || "",
        venue: event.venue || "",
        startDate: event.startDate
            ? event.startDate.substring(0, 16)
            : "",
        endDate: event.endDate
            ? event.endDate.substring(0, 16)
            : "",
        capacity: event.capacity || 1
    });
};

// Save event changes
const handleSaveEvent = async (eventId) => {
    try {
        await api.put(`/api/events/${eventId}`, {
            ...eventForm,
            capacity: Number(eventForm.capacity)
        });

        alert("Event updated successfully!");

        setEditingEvent(null);
        await loadDashboard();

    } catch (error) {
        alert(
            error.response?.data?.message ||
            "Failed to update event."
        );
    }
};

// Publish event
const handlePublishEvent = async (eventId) => {
    if (!window.confirm("Are you sure you want to publish this event?")) {
        return;
    }

    try {
        await api.patch(`/api/events/${eventId}/publish`);

        alert("Event published successfully!");
        await loadDashboard();

    } catch (error) {
        alert(
            error.response?.data?.message ||
            "Failed to publish event."
        );
    }
};

// Cancel event
const handleCancelEvent = async (eventId) => {
    if (!window.confirm("Are you sure you want to cancel this event?")) {
        return;
    }

    try {
        await api.patch(`/api/events/${eventId}/cancel`);

        alert("Event cancelled successfully!");
        await loadDashboard();

    } catch (error) {
        alert(
            error.response?.data?.message ||
            "Failed to cancel event."
        );
    }
};

    // Dashboard statistics
    const statCards = stats ? [
        ["Total Users", stats.totalUsers],
        ["Total Events", stats.totalEvents],
        ["Published Events", stats.publishedEvents],
        ["Draft Events", stats.draftEvents],
        ["Cancelled Events", stats.cancelledEvents],
        ["Total Bookings", stats.totalBookings],
        ["Confirmed Bookings", stats.confirmedBookings],
        ["Cancelled Bookings", stats.cancelledBookings]
    ] : [];
// REPORT CALCULATIONS

const totalBookings = bookings.length;

const confirmedBookings = bookings.filter(
    booking => booking.status?.toUpperCase() === "CONFIRMED"
).length;

const cancelledBookings = bookings.filter(
    booking => booking.status?.toUpperCase() === "CANCELLED"
).length;

// Event-wise registration report
const eventReports = events.map(event => {
    const eventBookings = bookings.filter(
        booking => booking.eventId === event.id
    );

    return {
        eventId: event.id,
        title: event.title,
        totalRegistrations: eventBookings.length,
        confirmed: eventBookings.filter(
            booking => booking.status?.toUpperCase() === "CONFIRMED"
        ).length,
        cancelled: eventBookings.filter(
            booking => booking.status?.toUpperCase() === "CANCELLED"
        ).length
    };
});


// Export event-wise registration reports as CSV
const exportEventReports = () => {
    const headers = [
        "Event ID",
        "Event Name",
        "Total Registrations",
        "Confirmed",
        "Cancelled"
    ];

    const rows = eventReports.map(report => [
        report.eventId,
        report.title,
        report.totalRegistrations,
        report.confirmed,
        report.cancelled
    ]);

    const escapeCSV = (value) =>
        `"${String(value ?? "").replace(/"/g, '""')}"`;

    const csvContent = [
        headers,
        ...rows
    ]
        .map(row => row.map(escapeCSV).join(","))
        .join("\n");

    const blob = new Blob(
        ["\uFEFF" + csvContent],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "EventSphere_Event_Reports.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
};


    // Export booking reports as CSV
    const exportBookingReports = () => {
        const headers = [
            "Booking ID",
            "Event Name",
            "Participant Name",
            "Participant ID",
            "Booking Status",
            "Booking Date"
        ];

        const rows = bookings.map(booking => [
            booking.bookingId,
            booking.eventTitle,
            booking.participantName,
            booking.participantId,
            booking.status,
            booking.bookingDate
                ? new Date(booking.bookingDate).toLocaleString()
                : ""
        ]);

        const escapeCSV = (value) =>
            `"${String(value ?? "").replace(/"/g, '""')}"`;

        const csvContent = [
            headers,
            ...rows
        ]
            .map(row => row.map(escapeCSV).join(","))
            .join("\n");

        const blob = new Blob(
            ["\uFEFF" + csvContent],
            { type: "text/csv;charset=utf-8;" }
        );

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = "EventSphere_Booking_Reports.csv";
        document.body.appendChild(link);
        link.click();
        link.remove();

        URL.revokeObjectURL(url);
    };

    if (loading) {
        return (
            <div className="dashboard-page admin-dashboard"><h2 className="dashboard-loading">Loading Admin Dashboard...</h2></div>
        );
    }

    return (
        <div className="dashboard-page admin-dashboard">

            <h1>Super Admin Dashboard</h1>

            <h2>
                Welcome, {user?.name || "Super Admin"}!
            </h2>

            <button onClick={logout}>
                Logout
            </button>

            <button
                onClick={loadDashboard}
                style={{ marginLeft: "10px" }}
            >
                Refresh Data
            </button>

            {message && (
                <p style={{ color: "red" }}>{message}</p>
            )}

            <hr />

            {/* PLATFORM STATISTICS */}

            <h2>Platform Overview</h2>

            <div style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
                gap: "15px"
            }}>
                {statCards.map(([label, value]) => (
                    <div
                        key={label}
                        style={{
                            border: "1px solid #475569",
                            borderRadius: "10px",
                            padding: "18px",
                            textAlign: "center"
                        }}
                    >
                        <h3>{label}</h3>
                        <h2>{value}</h2>
                    </div>
                ))}
            </div>

            <hr />

            {/* USER MANAGEMENT */}

            <h2>Registered Users ({users.length})</h2>

            <div style={{ overflowX: "auto" }}>
                <table style={{
                    width: "100%",
                    borderCollapse: "collapse"
                }}>
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Role</th>
                            <th>Change Role</th>
                            <th>Actions</th>
                        </tr>
                    </thead>

                    <tbody>
                        {users.map((item) => (
                            <tr key={item.id}>
                                <td>{item.id}</td>
                                <td>{item.name}</td>
                                <td>{item.email}</td>
                                <td>{item.role}</td>

                                {/* ROLE CHANGE AND DELETE */}

                                <td>
                                    <select
                                        value={item.role}
                                        onChange={(e) => {
                                            const newRole = e.target.value;

                                            if (
                                                window.confirm(
                                                    `Change ${item.name}'s role to ${newRole}?`
                                                )
                                            ) {
                                                handleRoleChange(
                                                    item.id,
                                                    newRole
                                                );
                                            }
                                        }}
                                    >
                                        <option value="PARTICIPANT">
    Participant
</option>

<option value="ORGANISER">
    Organiser
</option>

<option value="SUPER_ADMIN">
    Super Admin
</option>
                                    </select>
                                </td>

                                <td>
                                    <button
                                        onClick={() =>
                                            handleDeleteUser(item.id)
                                        }
                                        style={{
                                            backgroundColor: "#dc2626",
                                            color: "white",
                                            border: "none",
                                            padding: "7px 12px",
                                            borderRadius: "5px",
                                            cursor: "pointer"
                                        }}
                                    >
                                        Delete
                                    </button>
                                </td>
                            </tr>
                        ))}

                        {users.length === 0 && (
                            <tr>
                                <td colSpan="6">
                                    No registered users found.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            <hr />

            {/* EVENT MANAGEMENT */}

<h2>All Events ({events.length})</h2>

{events.map((event) => (
    <div
        key={event.id}
        style={{
            border: "1px solid #475569",
            padding: "20px",
            margin: "15px 0",
            borderRadius: "10px"
        }}
    >
        {editingEvent === event.id ? (

            // EDIT EVENT FORM

            <div>
                <h3>Edit Event</h3>

                <input
                    placeholder="Event Title"
                    value={eventForm.title}
                    onChange={(e) =>
                        setEventForm({
                            ...eventForm,
                            title: e.target.value
                        })
                    }
                />

                <br /><br />

                <textarea
                    placeholder="Description"
                    value={eventForm.description}
                    onChange={(e) =>
                        setEventForm({
                            ...eventForm,
                            description: e.target.value
                        })
                    }
                />

                <br /><br />

                <input
                    placeholder="Venue"
                    value={eventForm.venue}
                    onChange={(e) =>
                        setEventForm({
                            ...eventForm,
                            venue: e.target.value
                        })
                    }
                />

                <br /><br />

                <label>Start Date:</label>
                <input
                    type="datetime-local"
                    value={eventForm.startDate}
                    onChange={(e) =>
                        setEventForm({
                            ...eventForm,
                            startDate: e.target.value
                        })
                    }
                />

                <br /><br />

                <label>End Date:</label>
                <input
                    type="datetime-local"
                    value={eventForm.endDate}
                    onChange={(e) =>
                        setEventForm({
                            ...eventForm,
                            endDate: e.target.value
                        })
                    }
                />

                <br /><br />

                <input
                    type="number"
                    min="1"
                    placeholder="Capacity"
                    value={eventForm.capacity}
                    onChange={(e) =>
                        setEventForm({
                            ...eventForm,
                            capacity: e.target.value
                        })
                    }
                />

                <br /><br />

                <button
                    onClick={() => handleSaveEvent(event.id)}
                >
                    Save Changes
                </button>

                <button
                    onClick={() => setEditingEvent(null)}
                    style={{ marginLeft: "10px" }}
                >
                    Cancel Editing
                </button>
            </div>

        ) : (

            // EVENT DETAILS

            <div>
                <h3>{event.title}</h3>

                <p>Event ID: {event.id}</p>
                <p>Venue: {event.venue}</p>
                <p>Organiser ID: {event.organiserId}</p>
                <p>Capacity: {event.capacity}</p>
                <p>Status: {event.status}</p>

                <p>
                    Start: {event.startDate
                        ? new Date(event.startDate).toLocaleString()
                        : "Not available"}
                </p>

                <p>
                    End: {event.endDate
                        ? new Date(event.endDate).toLocaleString()
                        : "Not available"}
                </p>

                {event.status === "DRAFT" && (
                    <>
                        <button
                            onClick={() => handleEditEvent(event)}
                        >
                            Edit Event
                        </button>

                        <button
                            onClick={() => handlePublishEvent(event.id)}
                            style={{ marginLeft: "10px" }}
                        >
                            Publish
                        </button>
                    </>
                )}

                {event.status !== "CANCELLED" && (
                    <button
                        onClick={() => handleCancelEvent(event.id)}
                        style={{
                            marginLeft: "10px",
                            backgroundColor: "#dc2626",
                            color: "white",
                            border: "none",
                            padding: "7px 12px",
                            borderRadius: "5px"
                        }}
                    >
                        Cancel Event
                    </button>
                )}
            </div>
        )}
    </div>
))}

<hr />

{/* REPORTS AND ANALYTICS */}

<div style={{
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "10px"
}}>
    <h2>All Bookings ({bookings.length})</h2>

    <button onClick={exportBookingReports}>
        Download Booking CSV
    </button>
</div>

<h2>Reports & Analytics</h2>

{/* REPORT SUMMARY CARDS */}

<div style={{
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
    gap: "15px",
    marginBottom: "25px"
}}>
    {[
        ["Total Bookings", totalBookings, "#2563eb"],
        ["Confirmed Bookings", confirmedBookings, "#16a34a"],
        ["Cancelled Bookings", cancelledBookings, "#dc2626"],
        ["Total Events", events.length, "#9333ea"]
    ].map(([label, value, color]) => (
        <div
            key={label}
            style={{
                border: `1px solid ${color}`,
                borderRadius: "10px",
                padding: "20px",
                textAlign: "center"
            }}
        >
            <h3>{label}</h3>
            <h2 style={{ color }}>{value}</h2>
        </div>
    ))}
</div>

{/* BOOKING STATUS CHART */}

<h3>Booking Status Overview</h3>

<div style={{
    border: "1px solid #475569",
    borderRadius: "10px",
    padding: "20px",
    marginBottom: "25px"
}}>
    <p>
        Confirmed: {confirmedBookings}
    </p>

    <div style={{
        backgroundColor: "#e5e7eb",
        height: "22px",
        borderRadius: "10px",
        overflow: "hidden"
    }}>
        <div style={{
            backgroundColor: "#16a34a",
            width: `${totalBookings ? confirmedBookings / totalBookings * 100 : 0}%`,
            height: "100%"
        }} />
    </div>

    <p>
        Cancelled: {cancelledBookings}
    </p>

    <div style={{
        backgroundColor: "#e5e7eb",
        height: "22px",
        borderRadius: "10px",
        overflow: "hidden"
    }}>
        <div style={{
            backgroundColor: "#dc2626",
            width: `${totalBookings ? cancelledBookings / totalBookings * 100 : 0}%`,
            height: "100%"
        }} />
    </div>
</div>

{/* EVENT-WISE REGISTRATION REPORT */}

<div style={{
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "10px"
}}>
    <h3>Event-wise Registration Report</h3>

    <button onClick={exportEventReports}>
        Download CSV Report
    </button>
</div>

<div style={{ overflowX: "auto" }}>
    <table style={{
        width: "100%",
        borderCollapse: "collapse"
    }}>
        <thead>
            <tr>
                <th>Event ID</th>
                <th>Event Name</th>
                <th>Total Registrations</th>
                <th>Confirmed</th>
                <th>Cancelled</th>
            </tr>
        </thead>

        <tbody>
            {eventReports.map((report) => (
                <tr key={report.eventId}>
                    <td>{report.eventId}</td>
                    <td>{report.title}</td>
                    <td>{report.totalRegistrations}</td>
                    <td>{report.confirmed}</td>
                    <td>{report.cancelled}</td>
                </tr>
            ))}

            {eventReports.length === 0 && (
                <tr>
                    <td colSpan="5">
                        No event reports available.
                    </td>
                </tr>
            )}
        </tbody>
    </table>
</div>


        </div>
    );
}

export default AdminDashboard;
