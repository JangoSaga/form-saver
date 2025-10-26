// Load centralized notifications handler
try {
  importScripts("notifications.js");
} catch (e) {
  console.error("Failed to load notifications.js:", e);
}

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.action === "captureMHTML") {
    const formName = msg.formName || "";
    const pageNumber = msg.pageNumber || 1;
    const isMultiPage = msg.isMultiPage || false;
    const pageLabel = msg.pageLabel || "";
    const sessionId = msg.sessionId || `form_${Date.now()}`;

    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const tab = tabs[0];
      if (!tab) {
        sendResponse({ success: false, error: "No active tab" });
        return;
      }

      // Inject content script if not already present
      chrome.scripting.executeScript(
        {
          target: { tabId: tab.id },
          files: ["content.js"],
        },
        () => {
          if (chrome.runtime.lastError) {
            console.warn(
              "Script injection warning:",
              chrome.runtime.lastError.message
            );
          }

          // Small delay to ensure content script is ready
          setTimeout(() => {
            chrome.tabs.sendMessage(
              tab.id,
              { action: "prepareForMHTML" },
              (prepareResp) => {
                if (chrome.runtime.lastError) {
                  console.warn(
                    "prepareForMHTML failed:",
                    chrome.runtime.lastError.message
                  );
                }

                chrome.pageCapture.saveAsMHTML(
                  { tabId: tab.id },
                  (mhtmlData) => {
                    if (!mhtmlData) {
                      showNotification(
                        "error",
                        "Capture failed",
                        "Failed to capture the page as MHTML."
                      );
                      sendResponse({ success: false, error: "Capture failed" });
                      return;
                    }

                    const reader = new FileReader();
                    reader.onload = () => {
                      const dataUrl = reader.result;
                      const key = `formCapture_${Date.now()}`;

                      // Store with multi-page metadata
                      chrome.storage.local.set(
                        {
                          [key]: {
                            dataUrl,
                            formName,
                            pageNumber,
                            pageLabel,
                            isMultiPage,
                            sessionId,
                          },
                        },
                        () => {
                          const title = isMultiPage
                            ? `${formName} - ${pageLabel} saved`
                            : `Form saved: ${formName}`;

                          showNotification(
                            "success",
                            title,
                            isMultiPage
                              ? "Page capture saved. Continue to next page."
                              : "Your form capture has been saved."
                          );

                          sendResponse({
                            success: true,
                            key,
                            formName,
                            pageNumber,
                          });
                        }
                      );
                    };

                    reader.onerror = () => {
                      showNotification(
                        "error",
                        "Read failed",
                        "Failed to read MHTML data."
                      );
                      sendResponse({
                        success: false,
                        error: "Failed to read MHTML data",
                      });
                    };

                    reader.readAsDataURL(mhtmlData);
                  }
                );
              }
            );
          }, 100);
        }
      );
    });

    return true;
  }

  if (msg.action === "downloadMHTML") {
    const key = msg.key;
    chrome.storage.local.get([key], (result) => {
      if (!result[key]) {
        sendResponse({ success: false, error: "Data not found" });
        return;
      }

      const { dataUrl, formName, pageLabel } = result[key];
      if (!dataUrl) {
        sendResponse({ success: false, error: "Data not found" });
        return;
      }

      // Create filename with page info if available
      let filename = formName || key;
      if (pageLabel) {
        filename = `${formName}_${pageLabel.replace(/\s+/g, "_")}`;
      }
      filename = `${filename}.mhtml`;

      chrome.downloads.download(
        {
          url: dataUrl,
          filename: filename,
          saveAs: true,
        },
        (downloadId) => {
          if (chrome.runtime.lastError) {
            console.error("Download error:", chrome.runtime.lastError);
            sendResponse({
              success: false,
              error: chrome.runtime.lastError.message,
            });
          } else {
            sendResponse({ success: true, downloadId });
          }
        }
      );
    });
    return true;
  }

  if (msg.action === "deleteMHTML") {
    const key = msg.key;
    chrome.storage.local.remove([key], () => {
      sendResponse({ success: true });
    });
    return true;
  }

  if (msg.action === "deleteSession") {
    const sessionId = msg.sessionId;
    chrome.storage.local.get(null, (items) => {
      const keysToDelete = [];
      for (const [key, value] of Object.entries(items)) {
        if (key.startsWith("formCapture_") && value.sessionId === sessionId) {
          keysToDelete.push(key);
        }
      }

      if (keysToDelete.length > 0) {
        chrome.storage.local.remove(keysToDelete, () => {
          sendResponse({ success: true, deletedCount: keysToDelete.length });
        });
      } else {
        sendResponse({ success: true, deletedCount: 0 });
      }
    });
    return true;
  }
});

function showNotification(status, title, message) {
  try {
    const notifTitle = title || (status === "success" ? "Success" : "Notice");
    const notifMessage = message || "";
    const iconUrl = chrome.runtime.getURL("icon.png");

    chrome.notifications.create({
      type: "basic",
      iconUrl: iconUrl,
      title: notifTitle,
      message: notifMessage,
    });
  } catch (err) {
    console.error("Notification error:", err);
  }
}
