let readings = JSON.parse(
    localStorage.getItem("electricityReadings") || "[]"
);

const get = (id) => document.getElementById(id);

get("generateBtn").addEventListener("click", () => {
    readings = [];

    for (let i = 29; i >= 0; i--) {
        const day = new Date();
        day.setDate(day.getDate() - i);

        const date = [
            day.getFullYear(),
            String(day.getMonth() + 1).padStart(2, "0"),
            String(day.getDate()).padStart(2, "0")
        ].join("-");

        const units = Math.round((5 + Math.random() * 20) * 10) / 10;

        readings.push({ date, units });
    }

    updateDashboard();
});

get("readingForm").addEventListener("submit", (event) => {
    event.preventDefault();

    const date = get("date").value;
    const units = get("units").valueAsNumber;

    if (!date || !Number.isFinite(units) || units < 0) {
        return;
    }

    readings.push({ date, units });
    readings.sort((a, b) => a.date.localeCompare(b.date));

    updateDashboard();
    get("readingForm").reset();
});

function updateDashboard() {
    localStorage.setItem(
    "electricityReadings",
    JSON.stringify(readings)
);
    const values = readings.map((reading) => reading.units);
    const total = values.reduce((sum, value) => sum + value, 0);

    const average = values.length ? total / values.length : 0;
    const highest = values.length ? Math.max(...values) : 0;
    const lowest = values.length ? Math.min(...values) : 0;

    get("total").textContent = total.toFixed(1) + " kWh";
    get("average").textContent = average.toFixed(1) + " kWh";
    get("highest").textContent = highest.toFixed(1) + " kWh";
    get("lowest").textContent = lowest.toFixed(1) + " kWh";
    const highestReading = readings.find(
    reading => reading.units === highest
);

const lowestReading = readings.find(
    reading => reading.units === lowest
);

if (highestReading) {
    const date = document.createElement("span");
    date.className = "reading-date";
    date.textContent = "Date: " + highestReading.date;
    get("highest").appendChild(date);
}

if (lowestReading) {
    const date = document.createElement("span");
    date.className = "reading-date";
    date.textContent = "Date: " + lowestReading.date;
    get("lowest").appendChild(date);
}

    const table = get("readingTable");
    table.replaceChildren();

    readings.forEach((reading) => {
        const row = table.insertRow();
        row.insertCell().textContent = reading.date;
        row.insertCell().textContent = reading.units.toFixed(1);
    });
}
function drawCharts() {
    ["barChart", "lineChart"].forEach((id) => {
        const canvas = get(id);
        const ctx = canvas.getContext("2d");

        canvas.width = Math.max(300, canvas.clientWidth);
        canvas.height = 260;

        const w = canvas.width;
        const h = canvas.height;
        const left = 45;
        const bottom = h - 35;
        const values = readings.map(r => r.units);

        if (!values.length) return;

        const max = Math.max(1, ...values);
        const gap = (w - left - 15) / values.length;

        ctx.font = "12px Arial";
        ctx.fillStyle = "#475569";

        for (let i = 0; i <= 5; i++) {
            const y = bottom - i * (bottom - 20) / 5;
            ctx.fillText((max * i / 5).toFixed(1), 2, y);
            ctx.fillStyle = "#e2e8f0";
            ctx.fillRect(left, y, w - left - 15, 1);
            ctx.fillStyle = "#475569";
        }

        ctx.beginPath();

        values.forEach((value, i) => {
            const x = left + gap * (i + 0.5);
            const y = bottom - (value / max) * (bottom - 20);

            if (id === "barChart") {
                ctx.fillStyle = "#2563eb";
                ctx.fillRect(x - gap * 0.35,
                    y, gap * 0.7, bottom - y);
            } else {
                if (i === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }

            if (i % Math.max(1, Math.ceil(values.length / 6)) === 0) {
                ctx.fillStyle = "#475569";
                ctx.fillText(readings[i].date.slice(5), x - 15, h - 12);
            }
        });

        if (id === "lineChart") {
            ctx.strokeStyle = "#16a34a";
            ctx.lineWidth = 3;
            ctx.stroke();
        }
    });
}

const originalUpdate = updateDashboard;

updateDashboard = function () {
    originalUpdate();
    drawCharts();
};

window.addEventListener("resize", drawCharts);
updateDashboard();
get("clearBtn").addEventListener("click", () => {
    if (!confirm("Clear all saved readings?")) return;

    readings = [];
    updateDashboard();
    drawCharts();
});