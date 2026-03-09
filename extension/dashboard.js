async function fetchLogs() {
  try {
    const response = await fetch("http://localhost:5000/logs");
    const logs = await response.json();

    // ✅ update status
    const statusEl = document.getElementById("status");
    if (statusEl) statusEl.innerText = "✅ Data loaded";

    // ✅ count safe vs unsafe
    let safeCount = logs.filter(log => log.status === "safe").length;
    let unsafeCount = logs.filter(log => log.status === "unsafe").length;

    // Update card counts dynamically
    document.getElementById("safeCount").innerText = safeCount;
    document.getElementById("unsafeCount").innerText = unsafeCount;
    document.getElementById("totalCount").innerText = logs.length;
    
    // ✅ draw chart
    const ctx = document.getElementById("chart").getContext("2d");
    new Chart(ctx, {
      type: "pie",
      data: {
        labels: ["Safe", "Unsafe"],
        datasets: [{                        
          data: [safeCount, unsafeCount],
          backgroundColor: ["#4caf50", "#f44336"]
        }]
      }
    });

    // ✅ fill table
    const tableBody = document.getElementById("logTable");
    tableBody.innerHTML = "";
    logs.forEach(log => {
      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${log.ip}</td>
        <td>${log.url}</td>
        <td style="color:${log.status === "safe" ? "green" : "red"}">
          ${log.status || 'unknown'}
        </td>
        <td>${log.timestamp ? new Date(log.timestamp).toLocaleString() : '—'}</td>
      `;
      tableBody.appendChild(row);
    });

  } catch (err) {
    console.error("Error fetching logs:", err);
    const statusEl = document.getElementById("status");
    if (statusEl) statusEl.innerText = "❌ Error loading data";
  }
}

fetchLogs();
