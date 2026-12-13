
import { useEffect, useState } from "react";
import {
  Bell,
  CheckCheck,
  Trash2,
  X,
} from "lucide-react";
import api from "../services/api";

export default function NotificationBell() {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  // Fetch notifications
  const fetchNotifications = async () => {
    try {
      const [notificationRes, countRes] = await Promise.all([
        api.get("/notifications"),
        api.get("/notifications/unread-count"),
      ]);

      setNotifications(notificationRes.data?.data || []);
      setUnreadCount(countRes.data?.count || 0);
    } catch (error) {
      console.error(
        "Notification fetch error:",
        error.response?.data || error.message
      );
    }
  };

  // Initial load and automatic refresh
  useEffect(() => {
    fetchNotifications();

    const interval = setInterval(fetchNotifications, 30000);

    return () => clearInterval(interval);
  }, []);

  // Mark one notification as read
  const markAsRead = async (id) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      await fetchNotifications();
    } catch (error) {
      console.error("Mark as read error:", error);
    }
  };

  // Mark all notifications as read
  const markAllAsRead = async () => {
    try {
      setLoading(true);

      await api.patch("/notifications/read-all");
      await fetchNotifications();
    } catch (error) {
      console.error("Mark all as read error:", error);
    } finally {
      setLoading(false);
    }
  };

  // Delete notification
  const deleteNotification = async (id) => {
    try {
      await api.delete(`/notifications/${id}`);
      await fetchNotifications();
    } catch (error) {
      console.error("Delete notification error:", error);
    }
  };

  return (
    <div className="relative">
      {/* Notification Bell */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="relative flex h-10 w-10 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-700 hover:bg-gray-100"
        aria-label="Notifications"
      >
        <Bell size={21} />

        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-xs font-bold text-white">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {/* Notification Dropdown */}
      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />

          <div className="absolute right-0 top-12 z-50 w-[340px] max-w-[calc(100vw-24px)] overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xl sm:w-[380px]">

            {/* Header */}
            <div className="flex items-center justify-between border-b p-4">
              <div>
                <h3 className="font-semibold text-gray-900">
                  Notifications
                </h3>
                <p className="text-xs text-gray-500">
                  {unreadCount} unread notifications
                </p>
              </div>

              <div className="flex items-center gap-2">
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={markAllAsRead}
                    disabled={loading}
                    title="Mark all as read"
                    className="rounded-lg p-2 text-blue-600 hover:bg-blue-50 disabled:opacity-50"
                  >
                    <CheckCheck size={19} />
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
                  aria-label="Close notifications"
                >
                  <X size={19} />
                </button>
              </div>
            </div>

            {/* Notification List */}
            <div className="max-h-[420px] overflow-y-auto">

              {notifications.length === 0 ? (
                <div className="px-4 py-10 text-center">
                  <Bell
                    size={32}
                    className="mx-auto mb-3 text-gray-300"
                  />
                  <p className="font-medium text-gray-600">
                    No notifications yet
                  </p>
                  <p className="mt-1 text-sm text-gray-400">
                    Your notifications will appear here.
                  </p>
                </div>
              ) : (
                notifications.map((notification) => (
                  <div
                    key={notification._id}
                    className={`flex gap-3 border-b p-4 ${
                      notification.isRead
                        ? "bg-white"
                        : "bg-blue-50"
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start gap-2">
                        <span
                          className={`mt-1 h-2 w-2 shrink-0 rounded-full ${
                            notification.isRead
                              ? "bg-gray-300"
                              : "bg-blue-600"
                          }`}
                        />

                        <div className="min-w-0 flex-1">
                          <h4 className="text-sm font-semibold text-gray-900">
                            {notification.title}
                          </h4>

                          <p className="mt-1 break-words text-sm text-gray-600">
                            {notification.message}
                          </p>

                          <p className="mt-2 text-xs text-gray-400">
                            {new Date(
                              notification.createdAt
                            ).toLocaleString()}
                          </p>

                          {!notification.isRead && (
                            <button
                              type="button"
                              onClick={() =>
                                markAsRead(notification._id)
                              }
                              className="mt-2 text-xs font-semibold text-blue-600 hover:underline"
                            >
                              Mark as read
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        deleteNotification(notification._id)
                      }
                      title="Delete notification"
                      className="h-fit rounded-lg p-2 text-gray-400 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            {notifications.length > 0 && (
              <div className="border-t p-3 text-center">
                <button
                  type="button"
                  onClick={fetchNotifications}
                  className="text-sm font-medium text-blue-600 hover:underline"
                >
                  Refresh notifications
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
