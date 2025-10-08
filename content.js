chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  (async () => {
    try {
      if (request.action === "fetchText") {
        const el = document.querySelector(
          'div[aria-placeholder="Type a message"] span.selectable-text.copyable-text'
        );
        const text = el ? el.innerText.trim() : null;
        sendResponse({ text });
        return;
      }

      if (request.action === "insertText") {
        const text = request.text || "";
        const container = document.querySelector(
          'div[aria-placeholder="Type a message"]'
        );

        if (!container) {
          sendResponse({ success: false, error: "Input element not found" });
          return;
        }

        // Focus it
        container.focus();

        // If there's an inner span used for displayed text, set it; otherwise set container text
        const span =
          container.querySelector("span.selectable-text.copyable-text") ||
          container;

        // Update content
        // Use textContent to avoid injecting HTML
        span.textContent = text;

        // Dispatch input events so React/WhatsApp detects the change
        const inputEvent = new InputEvent("input", { bubbles: true });
        container.dispatchEvent(inputEvent);

        // Also dispatch an 'keyup' to be extra safe
        const keyUpEvent = new KeyboardEvent("keyup", { bubbles: true });
        container.dispatchEvent(keyUpEvent);

        sendResponse({ success: true });
        return;
      }
    } catch (err) {
      console.error("content.js handler error:", err);
      sendResponse({ success: false, error: String(err) });
      return;
    }
  })();

  // Return true to indicate async response (keeps channel open)
  return true;
});
