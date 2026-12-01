import { useEffect, useState } from "react";
import {
  Bell,
  Check,
  CheckCheck,
  ArrowLeft,
  Clock
} from "lucide-react";

import api from "../services/api";

function Notifications({ onBack }) {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchNotifications = async () => {
    try {
      setError("");

      const response = await api.get("/notifications");
      setNotifications(response.data);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to load notifications."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();

    // Refresh notifications every 30 seconds
    const interval = setInterval(fetchNotifications, 30000);

    return () => clearInterval(interval);
  }, []);

  const markAsRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);

      setNotifications((previous) =>
        previous.map((notification) =>
          notification.id === id
            ? { ...notification, isRead: true }
            : notification
        )
      );

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to mark notification as read."
      );
    }
  };

  const markAllAsRead = async () => {
    const unread = notifications.filter(
      (notification) => !notification.isRead
    );

    for (const notification of unread) {
      try {
        await api.put(
          `/notifications/${notification.id}/read`
        );
      } catch (err) {
        console.error(
          "Failed to mark notification as read:",
          err
        );
      }
    }

    await fetchNotifications();
  };

  const unreadCount = notifications.filter(
    (notification) => !notification.isRead
  ).length;

  return (
    <section className="dashboard-content">

      <button className="view-btn" onClick={onBack}>
        <ArrowLeft size={17} />
        Back to Dashboard
      </button>

      <div className="welcome-row" style={{ marginTop: "25px" }}>

        <div>
          <h1>Notifications</h1>
          <p>
            Stay updated with your project activities.
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            className="primary-btn"
            onClick={markAllAsRead}
          >
            <CheckCheck size={17} />
            Mark All as Read
          </button>
        )}

      </div>

      <div className="notification-summary">
        <Bell size={20} />

        <div>
          <h3>{unreadCount} Unread Notifications</h3>
          <p>
            You have {notifications.length} total notifications.
          </p>
        </div>

      </div>

      {error && (
        <p className="project-error">{error}</p>
      )}

      {loading ? (

        <p>Loading notifications...</p>

      ) : notifications.length === 0 ? (

        <div className="notification-empty">
          <Bell size={35} />
          <h3>No Notifications Yet</h3>
          <p>
            Task reminders and updates will appear here.
          </p>
        </div>

      ) : (

        <div className="notification-list">

          {notifications.map((notification) => (

            <div
              className={`notification-card ${
                notification.isRead ? "read" : "unread"
              }`}
              key={notification.id}
            >

              <div className="notification-icon">
                <Bell size={19} />
              </div>

              <div className="notification-details">

                <p>{notification.message}</p>

                <span>
                  <Clock size={13} />
                  {new Date(
                    notification.createdAt
                  ).toLocaleString()}
                </span>

              </div>

              {!notification.isRead && (

                <button
                  className="mark-read-btn"
                  onClick={() => markAsRead(notification.id)}
                  title="Mark as read"
                >
                  <Check size={18} />
                </button>

              )}

            </div>

          ))}

        </div>

      )}

    </section>
  );
}

export default Notifications;