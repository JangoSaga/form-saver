// Prevent multiple initializations
if (window.formSaverInitialized) {
  // Already initialized, exit
} else {
  window.formSaverInitialized = true;
  window.formPageNumber = 1;
  window.formSessionId = `form_${Date.now()}`;

  function getFormName() {
    const h1 = document.querySelector("h1");
    if (h1 && h1.textContent.trim()) return h1.textContent.trim();
    if (document.title && document.title.trim()) return document.title.trim();
    return "";
  }

  function getCurrentPageNumber() {
    // Try to detect page number from Google Forms UI
    const progressBar = document.querySelector('[role="progressbar"]');
    if (progressBar) {
      const ariaValueNow = progressBar.getAttribute("aria-valuenow");
      const ariaValueMax = progressBar.getAttribute("aria-valuemax");
      if (ariaValueNow && ariaValueMax) {
        return {
          current: parseInt(ariaValueNow),
          total: parseInt(ariaValueMax),
        };
      }
    }

    // Fallback: look for page indicator text
    const pageIndicator = document.querySelector("[data-page-number]");
    if (pageIndicator) {
      return {
        current: parseInt(pageIndicator.dataset.pageNumber),
        total: null,
      };
    }

    return { current: window.formPageNumber, total: null };
  }

  function captureCurrentPage(isSubmit = false) {
    const formName = getFormName();
    const pageInfo = getCurrentPageNumber();
    const pageLabel = isSubmit ? "Final" : `Page ${pageInfo.current}`;
    const totalPages = pageInfo.total ? ` of ${pageInfo.total}` : "";

    chrome.runtime.sendMessage(
      {
        action: "captureMHTML",
        formName: formName,
        pageNumber: pageInfo.current,
        isMultiPage: !isSubmit,
        pageLabel: `${pageLabel}${totalPages}`,
        sessionId: window.formSessionId,
      },
      (response) => {
        if (chrome.runtime.lastError) {
          console.error("Message error:", chrome.runtime.lastError);
          return;
        }
        console.log("Form page capture triggered:", response);

        // Increment page number for next capture
        if (!isSubmit) {
          window.formPageNumber++;
        }
      }
    );
  }

  let nextButtonAttached = false;
  let submitButtonAttached = false;

  function attachNextButtonListener() {
    // Find "Next" button (usually has specific aria-label)
    const nextButtons = Array.from(
      document.querySelectorAll('[role="button"]')
    ).filter((btn) => {
      const text = btn.textContent.trim().toLowerCase();
      const ariaLabel = btn.getAttribute("aria-label")?.toLowerCase() || "";
      return (
        text === "next" || ariaLabel.includes("next") || text === "continue"
      );
    });

    nextButtons.forEach((button) => {
      if (button.dataset.listenerAttached) return;

      button.addEventListener("click", () => {
        // Small delay to capture the current page before navigation
        setTimeout(() => {
          captureCurrentPage(false);
        }, 100);
      });

      button.dataset.listenerAttached = "true";
    });

    if (nextButtons.length > 0) {
      nextButtonAttached = true;
    }
  }

  function attachSubmitListener() {
    if (submitButtonAttached) return;

    const submitButton = document.querySelector(
      'div[role="button"][aria-label="Submit"]'
    );
    if (!submitButton) return;

    submitButton.addEventListener("click", () => {
      captureCurrentPage(true);
    });

    submitButtonAttached = true;
  }

  function attachBackButtonListener() {
    // Detect back button to decrement page counter
    const backButtons = Array.from(
      document.querySelectorAll('[role="button"]')
    ).filter((btn) => {
      const text = btn.textContent.trim().toLowerCase();
      const ariaLabel = btn.getAttribute("aria-label")?.toLowerCase() || "";
      return (
        text === "back" ||
        ariaLabel.includes("back") ||
        ariaLabel.includes("previous")
      );
    });

    backButtons.forEach((button) => {
      if (button.dataset.listenerAttached) return;

      button.addEventListener("click", () => {
        if (window.formPageNumber > 1) {
          window.formPageNumber--;
        }
      });

      button.dataset.listenerAttached = "true";
    });
  }

  function attachAllListeners() {
    attachNextButtonListener();
    attachSubmitListener();
    attachBackButtonListener();
  }

  // Try to attach immediately
  attachAllListeners();

  // Also observe for dynamic content
  const observer = new MutationObserver(() => {
    attachAllListeners();
  });
  observer.observe(document.body, { childList: true, subtree: true });

  // Prepare current form state
  chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (msg.action === "prepareForMHTML") {
      try {
        const els = document.querySelectorAll("input, textarea, select");
        els.forEach((el) => {
          const tag = el.tagName.toLowerCase();
          if (tag === "input") {
            const input = /** @type {HTMLInputElement} */ (el);
            const type = (input.type || "").toLowerCase();
            if (type === "checkbox" || type === "radio") {
              if (input.checked) input.setAttribute("checked", "checked");
              else input.removeAttribute("checked");
            } else {
              input.setAttribute("value", input.value);
            }
          } else if (tag === "textarea") {
            const ta = /** @type {HTMLTextAreaElement} */ (el);
            ta.textContent = ta.value;
          } else if (tag === "select") {
            const sel = /** @type {HTMLSelectElement} */ (el);
            Array.from(sel.options).forEach((opt) => {
              if (opt.selected) opt.setAttribute("selected", "selected");
              else opt.removeAttribute("selected");
            });
          }
        });

        const editables = document.querySelectorAll("[contenteditable]");
        editables.forEach((ed) => {
          ed.setAttribute("data-snapshot-html", ed.innerHTML);
        });

        sendResponse({ prepared: true });
      } catch (err) {
        console.error("prepareForMHTML error:", err);
        sendResponse({ prepared: false, error: err.message });
      }

      return true;
    }
  });
}
