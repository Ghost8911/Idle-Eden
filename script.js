const KEY = "idle-eden";
const THIRSTY_MS = 10000;
const WILT_MS = 30000;
const SCALE = 1;

function loadState() {
  const saved = localStorage.getItem(KEY);
  if (saved) return JSON.parse(saved);
  return { plantedAt: Date.now(), lastWatered: Date.now(), waterCount: 0, hue: Math.floor(Math.random() * 360) };
}

function saveState(state) {
  localStorage.setItem(KEY, JSON.stringify(state));
}

const state = loadState();
if (state.hue === undefined) state.hue = Math.floor(Math.random() * 360);
saveState(state);
console.log(state);

function getAgeSeconds(state) {
  return Math.floor((Date.now() - state.plantedAt) / 1000);
}

function formatTime(s) {
  if (s < 60) return s + "s";
  return Math.floor(s / 60) + "m " + (s % 60) + "s";
}

function getStage(age) {
  age = age / SCALE;
  if (age < 10) return "seed";
  if (age < 30) return "sprout";
  if (age < 90) return "plant";
  return "tree";
}

function logStage() {
  if (!state.log) state.log = [];
  const stage = getStage(getAgeSeconds(state));
  const last = state.log[state.log.length - 1];
  if (!last || last.stage !== stage) {
    state.log.push({ stage: stage, at: Date.now() });
    saveState(state);
  }
}

function renderLog() {
  const list = document.getElementById("log");
  list.innerHTML = "";
  state.log.forEach(function (entry) {
    const li = document.createElement("li");
    li.textContent = entry.stage + " at " + formatTime(Math.floor((entry.at - state.plantedAt) / 1000));
    list.appendChild(li);
  });
}

function render() {
  const thirsty = Date.now() - state.lastWatered > THIRSTY_MS;
  document.getElementById("status").textContent =
    "Age: " + formatTime(getAgeSeconds(state)) + " | Water: " + state.waterCount + (thirsty ? " | thirsty" : "");
  const height = 10 + getAgeSeconds(state) / SCALE;
  document.getElementById("plant").style.height = Math.min(height, 200) + "px";
  document.getElementById("plant").dataset.stage = getStage(getAgeSeconds(state));
  document.getElementById("plant").classList.toggle("wilted", Date.now() - state.lastWatered > WILT_MS);
  document.getElementById("plant").style.filter = "hue-rotate(" + state.hue + "deg)";
  document.getElementById("thirst").textContent = "Last watered: " + Math.floor((Date.now() - state.lastWatered) / 1000) + "s ago";
  logStage();
  renderLog();
}

render();

document.getElementById("water").addEventListener("click", function () {
  state.lastWatered = Date.now();
  state.waterCount++;
  saveState(state);
  render();
    const plant = document.getElementById("plant");
  plant.classList.add("bounce");
  setTimeout(function () { plant.classList.remove("bounce"); }, 400);
});

document.getElementById("reset").addEventListener("click", function () {
  if (!confirm("Plant a new garden? The old one will be gone.")) return;
  localStorage.removeItem(KEY);
  location.reload();
});

setInterval(render, 1000);
// --- Clock & Calendar ---
let lastCalDay = -1;

function updateClock() {
  const now = new Date();
  const h = now.getHours();
  const m = now.getMinutes();
  const s = now.getSeconds();

  // Analog hands
  const hDeg = (h % 12) * 30 + m * 0.5;
  const mDeg = m * 6 + s * 0.1;
  const sDeg = s * 6;
  document.getElementById("hour-hand").style.transform = `translateX(-50%) rotate(${hDeg}deg)`;
  document.getElementById("minute-hand").style.transform = `translateX(-50%) rotate(${mDeg}deg)`;
  document.getElementById("second-hand").style.transform = `translateX(-50%) rotate(${sDeg}deg)`;

  // Digital clock
  const pad = n => String(n).padStart(2, "0");
  document.getElementById("digital-clock").textContent = `${pad(h)}:${pad(m)}:${pad(s)}`;

  // Calendar (only rebuild when day changes)
  if (now.getDate() !== lastCalDay) {
    lastCalDay = now.getDate();
    renderCalendar(now);
  }
}

function renderCalendar(date) {
  const year = date.getFullYear();
  const month = date.getMonth();
  const today = date.getDate();

  document.getElementById("cal-header").textContent =
    date.toLocaleString("default", { month: "long", year: "numeric" });

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const grid = document.getElementById("cal-grid");
  grid.innerHTML = "";

  for (let i = 0; i < firstDay; i++) {
    grid.appendChild(document.createElement("span"));
  }
  for (let d = 1; d <= daysInMonth; d++) {
    const cell = document.createElement("span");
    cell.textContent = d;
    if (d === today) cell.className = "today";
    grid.appendChild(cell);
  }
}

updateClock();
setInterval(updateClock, 1000);