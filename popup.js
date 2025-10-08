const fetchBtn = document.getElementById("fetchBtn");
const status = document.getElementById("status");
const fetchedWrap = document.getElementById("fetchedWrap");
const resultDiv = document.getElementById("result");
const formalizeBtn = document.getElementById("formalizeBtn");
const formalizedWrap = document.getElementById("formalizedWrap");
const formalizedDiv = document.getElementById("formalized");
const casualizeBtn = document.getElementById("casualizeBtn");
const casualizedWrap = document.getElementById("casualizedWrap");
const casualizedDiv = document.getElementById("casualized");
const copyBtn = document.getElementById("copyBtn");
const copyFormalBtn = document.getElementById("copyFormalBtn");
const copyCasualBtn = document.getElementById("copyCasualBtn");
const insertBtn = document.getElementById("insertBtn");
const errorDiv = document.getElementById("error");

const SERVER_URL = "http://localhost:8080/api";
// If your server requires a secret header, set it here (recommended)
const SERVER_SECRET = ""; // e.g. "my-secret-key"

async function ensureContentScript(tabId) {
  // ensure content.js is injected (safe to call multiple times)
  try {
    await chrome.scripting.executeScript({
      target: { tabId },
      files: ["content.js"],
    });
  } catch (e) {
    // extension may not have scripting permission for this tab
    console.warn("scripting.executeScript failed:", e);
  }
}

fetchBtn.addEventListener("click", async () => {
  errorDiv.textContent = "";
  status.textContent = "Fetching...";
  fetchedWrap.classList.add("hidden");
  formalizedWrap.classList.add("hidden");

  let [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab) {
    errorDiv.textContent = "No active tab found.";
    status.textContent = "";
    return;
  }

  await ensureContentScript(tab.id);

  chrome.tabs.sendMessage(tab.id, { action: "fetchText" }, (response) => {
    if (chrome.runtime.lastError) {
      errorDiv.textContent = "Error: " + chrome.runtime.lastError.message;
      status.textContent = "";
      return;
    }
    const text = response?.text || "";
    status.textContent = "";
    if (!text) {
      resultDiv.innerText = "(no text found)";
    } else {
      resultDiv.innerText = text;
    }
    fetchedWrap.classList.remove("hidden");
  });
});

formalizeBtn.addEventListener("click", async () => {
  errorDiv.textContent = "";
  // formalizedWrap.classList.add("hidden");
  const text = resultDiv.innerText.trim();
  if (!text) {
    errorDiv.textContent = "Nothing to formalize.";
    return;
  }

  formalizeBtn.disabled = true;
  formalizeBtn.innerText = "Formalizing...";

  try {
    const fetchUrl = SERVER_URL + "/formal";
    const res = await fetch(fetchUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ text }),
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Server ${res.status}: ${errText}`);
    }

    const data = await res.json().catch(() => null);
    // Server returns JSON { formalText: "..." } or plain text
    const formalText = (data && data.formalText) || (await res.text());

    formalizedDiv.innerText = formalText;
    formalizedWrap.style.display = "block";
  } catch (err) {
    console.error(err);
    errorDiv.textContent = "Error formalizing text: " + err.message;
  } finally {
    formalizeBtn.disabled = false;
    formalizeBtn.innerText = "Make it formal";
  }
});

casualizeBtn.addEventListener("click", async () => {
  errorDiv.textContent = "";
  // formalizedWrap.classList.add("hidden");
  const text = resultDiv.innerText.trim();
  if (!text) {
    errorDiv.textContent = "Nothing to make casual...";
    return;
  }

  casualizeBtn.disabled = true;
  casualizeBtn.innerText = "Making casual...";

  try {
    const fetchUrl = SERVER_URL + "/casual";
    const res = await fetch(fetchUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ text }),
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Server ${res.status}: ${errText}`);
    }

    const data = await res.json().catch(() => null);
    // Server returns JSON { casualText: "..." } or plain text
    const casualText = (data && data.casualText) || (await res.text());

    casualizedDiv.innerText = casualText;
    casualizedWrap.style.display = "block";
  } catch (err) {
    console.error(err);
    errorDiv.textContent = "Error making text casual : " + err.message;
  } finally {
    casualizeBtn.disabled = false;
    casualizeBtn.innerText = "Make it casual";
  }
});

copyBtn.addEventListener("click", async () => {
  const text = resultDiv.innerText;
  if (!text) {
    errorDiv.textContent = "Nothing to copy.";
    return;
  }
  try {
    await navigator.clipboard.writeText(text);
    status.textContent = "Copied!";
    setTimeout(() => (status.textContent = ""), 1500);
  } catch (e) {
    errorDiv.textContent = "Copy failed: " + e.message;
  }
});

copyFormalBtn.addEventListener("click", async () => {
  const text = formalizedDiv.innerText;
  if (!text) {
    errorDiv.textContent = "Nothing to copy.";
    return;
  }
  try {
    await navigator.clipboard.writeText(text);
    status.textContent = "Copied!";
    setTimeout(() => (status.textContent = ""), 1500);
  } catch (e) {
    errorDiv.textContent = "Copy failed: " + e.message;
  }
});

copyCasualBtn.addEventListener("click", async () => {
  const text = casualizedDiv.innerText;
  if (!text) {
    errorDiv.textContent = "Nothing to copy.";
    return;
  }
  try {
    await navigator.clipboard.writeText(text);
    status.textContent = "Copied!";
    setTimeout(() => (status.textContent = ""), 1500);
  } catch (e) {
    errorDiv.textContent = "Copy failed: " + e.message;
  }
});

insertBtn.addEventListener("click", async () => {
  errorDiv.textContent = "";
  let [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab) {
    errorDiv.textContent = "No active tab found.";
    return;
  }

  const textToInsert = formalizedDiv.innerText || resultDiv.innerText;
  if (!textToInsert) {
    errorDiv.textContent = "Nothing to insert.";
    return;
  }

  // ensure content script
  await ensureContentScript(tab.id);

  chrome.tabs.sendMessage(
    tab.id,
    { action: "insertText", text: textToInsert },
    (response) => {
      if (chrome.runtime.lastError) {
        errorDiv.textContent = "Error: " + chrome.runtime.lastError.message;
        return;
      }
      if (response?.success) {
        status.textContent = "Inserted!";
        setTimeout(() => (status.textContent = ""), 1500);
      } else {
        errorDiv.textContent =
          "Insert failed: " + (response?.error || "unknown");
      }
    }
  );
});
