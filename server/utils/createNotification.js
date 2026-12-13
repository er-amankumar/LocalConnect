
import Notification from "../models/Notification.js";

export async function createNotification({
  recipient,
  title,
  message,
  type = "system",
  relatedBooking = null,
}) {
  try {
    if (!recipient || !title || !message) {
      console.error("Notification requires recipient, title and message");
      return null;
    }

    const notification = await Notification.create({
      recipient,
      title,
      message,
      type,
      relatedBooking,
    });

    return notification;
  } catch (error) {
    console.error("Notification creation failed:", error.message);
    return null;
  }
}
