chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === "complete" && tab.url && tab.url.startsWith("http")) {
    console.log("🔎 Checking URL:", tab.url);

    // collect platform info and userAgent when available
    chrome.runtime.getPlatformInfo(function(platformInfo) {
      const payload = {
        url: tab.url,
        os: platformInfo?.os || 'unknown',
        userAgent: (typeof navigator !== 'undefined' && navigator.userAgent) ? navigator.userAgent : ''
      };

      fetch("http://localhost:5000/check-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      })
        .then(res => res.json())
        .then(data => {
        console.log("✅ Backend response:", data);

        if (data.safe === false) {
          console.warn("⚠️ Unsafe site detected:", tab.url);

          // 🔔 Notify user via overlay
          chrome.tabs.sendMessage(tabId, {
            action: "showStatus",
            status: "unsafe",
            details: data.threats?.[0]?.threatType || "Threat detected"
          });

          // 🚫 Redirect to blocked.html
          chrome.tabs.update(tabId, { url: chrome.runtime.getURL("blocked.html") });
        } else {
          console.log("✅ Site is safe:", tab.url);

          // 🔔 Notify user via overlay
          chrome.tabs.sendMessage(tabId, {
            action: "showStatus",
            status: "safe",
            details: "No threats found"
          });
        }
        })
        .catch(err => console.error("❌ Error contacting backend:", err));
    });
  }
});
