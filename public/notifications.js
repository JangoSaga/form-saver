// This file is now simplified since notifications are handled directly in background.js
// Keeping this file for backwards compatibility if needed

/* global chrome */

// Note: This listener is no longer the primary notification handler
// Notifications are now handled directly in background.js
// This is kept for any legacy code that might still send notify messages

chrome.runtime.onMessage.addListener((msg) => {
  if (!msg || msg.action !== "notify") return;

  const { status, title, message, iconUrl } = msg;

  try {
    const notifTitle = title || (status === "success" ? "Success" : "Notice");
    const notifMessage = message || "";
    const notifIcon = iconUrl || chrome.runtime.getURL("icon.png");

    chrome.notifications.create({
      type: "basic",
      iconUrl: notifIcon,
      title: notifTitle,
      message: notifMessage,
    });
  } catch (err) {
    console.error("Notification error:", err);
  }
});
