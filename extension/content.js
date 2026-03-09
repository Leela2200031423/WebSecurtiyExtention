// Show floating overlay on websites
function showOverlay(status, details) {
  const old = document.getElementById("webdefender-overlay");
  if (old) old.remove();

  const overlay = document.createElement("div");
  overlay.id = "webdefender-overlay";

  overlay.style.position = "fixed";
  overlay.style.top = "20px";
  overlay.style.right = "20px";
  overlay.style.zIndex = "999999";
  overlay.style.padding = "12px 18px";
  overlay.style.borderRadius = "8px";
  overlay.style.fontFamily = "Segoe UI, Arial, sans-serif";
  overlay.style.color = "white";
  overlay.style.fontWeight = "bold";
  overlay.style.boxShadow = "0 4px 12px rgba(0,0,0,0.3)";
  overlay.style.transition = "opacity 0.5s ease-in-out";

  if (status === "safe") {
    overlay.style.background = "rgba(34,197,94,0.95)"; // green
    overlay.textContent = "✅ This site looks safe";
  } else {
    overlay.style.background = "rgba(239,68,68,0.95)"; // red
    overlay.textContent = "⚠️ Unsafe site detected!";
  }

  if (details) {
    const small = document.createElement("div");
    small.style.fontSize = "12px";
    small.style.marginTop = "4px";
    small.style.opacity = "0.8";
    small.textContent = details;
    overlay.appendChild(small);
  }

  document.body.appendChild(overlay);

  // Auto-hide after 5 seconds
  setTimeout(() => {
    overlay.style.opacity = "0";
    setTimeout(() => overlay.remove(), 500);
  }, 5000);
}

// Listen for messages from background.js
chrome.runtime.onMessage.addListener((msg) => {
  if (msg.action === "showStatus") {
    showOverlay(msg.status, msg.details);
  }
});
