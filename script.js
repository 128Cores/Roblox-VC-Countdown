const storageKey = "roblox-voice-countdown-end";
const input = document.querySelector("#input");
const clearButton = document.querySelector("#clear");
const notify = document.querySelector("#notify");
const feedback = document.querySelector("#feedback");
const error = document.querySelector("#error");
const time = document.querySelector("#time");
const note = document.querySelector("#note");
const dateFormat = new Intl.DateTimeFormat(undefined, {
  dateStyle: "medium",
  timeStyle: "short",
});

let endTime = null;
let interval = null;

function parseSettings(text) {
  const field = text.match(/^(?:"bannedUntil"|bannedUntil)\s*:\s*("?\d+"?)\s*,?$/i);
  let value = field ? field[1] : text;
  let data;
  try {
    data = JSON.parse(value);
  } catch {
    throw new Error("Paste a settings response or a bannedUntil timestamp.");
  }

  if (data && typeof data === "object") {
    if (data.errors) throw new Error("Sign in to Roblox and reopen the settings link.");
    if (data.isBanned === false) return null;
    value = data.bannedUntil;
    if (value && typeof value === "object") {
      value = value.Seconds ?? value.seconds;
    }
  } else {
    value = data;
  }

  const digits = String(value);
  if (!/^\d{9,13}$/.test(digits)) {
    throw new Error("Enter a Unix timestamp in seconds or milliseconds.");
  }
  return Number(digits) * (digits.length >= 12 ? 1 : 1000);
}

function stopTimer() {
  clearInterval(interval);
  interval = null;
}

function updateTimer() {
  const seconds = Math.max(0, Math.ceil((endTime - Date.now()) / 1000));
  if (seconds === 0) {
    const wasRunning = interval !== null;
    stopTimer();
    time.textContent = "Done";
    note.textContent = "The suspension timer ended " + dateFormat.format(endTime) + ".";
    if (wasRunning && notify.checked && Notification.permission === "granted") {
      try {
        new Notification("Roblox voice chat countdown", {
          body: "Your suspension timer has ended.",
          icon: "favicon.svg",
        });
      } catch {
        feedback.textContent = "The timer ended. Your browser could not display the notification.";
      }
    }
    return;
  }

  const days = Math.floor(seconds / 86400);
  const hours = Math.floor(seconds / 3600) % 24;
  const minutes = Math.floor(seconds / 60) % 60;
  const pad = number => String(number).padStart(2, "0");
  time.textContent = [days + "d", pad(hours) + "h", pad(minutes) + "m", pad(seconds % 60) + "s"].join(" ");
}

function setTimer(timestamp, idleMessage = "Paste your settings below to start.") {
  stopTimer();
  endTime = timestamp;
  clearButton.hidden = timestamp === null;
  if (timestamp === null) {
    time.textContent = "--";
    note.textContent = idleMessage;
    return;
  }

  note.textContent = "Ends " + dateFormat.format(timestamp);
  if (timestamp > Date.now()) interval = setInterval(updateTimer, 250);
  updateTimer();
}

function saveTimer(timestamp) {
  try {
    if (timestamp === null) localStorage.removeItem(storageKey);
    else localStorage.setItem(storageKey, String(timestamp));
  } catch {
    // The countdown still works when browser storage is unavailable.
  }
}

input.addEventListener("input", () => {
  error.textContent = "";
  const text = input.value.trim();
  if (!text) return;
  try {
    const timestamp = parseSettings(text);
    setTimer(timestamp, "No active voice chat suspension.");
    saveTimer(timestamp);
    input.value = "";
  } catch (problem) {
    error.textContent = problem.message;
  }
});

clearButton.addEventListener("click", () => {
  setTimer(null);
  saveTimer(null);
  input.value = "";
  error.textContent = "";
  input.focus();
});

notify.addEventListener("change", async () => {
  feedback.textContent = "";
  if (!notify.checked) return;
  notify.disabled = true;
  notify.checked = false;
  try {
    const permission = await Notification.requestPermission();
    notify.checked = permission === "granted";
    feedback.textContent = notify.checked
      ? "Keep this tab open to receive the notification."
      : "Allow notifications in your browser settings to enable this option.";
  } catch {
    feedback.textContent = "This browser could not enable notifications.";
  } finally {
    notify.disabled = false;
  }
});

if (!window.isSecureContext || !("Notification" in window)) {
  notify.disabled = true;
  feedback.textContent = "Notifications require a supported browser on HTTPS or localhost.";
}

try {
  const saved = Number(localStorage.getItem(storageKey));
  if (saved > 0 && Number.isFinite(new Date(saved).getTime())) setTimer(saved);
} catch {
  // Start with an empty countdown if storage is unavailable.
}
