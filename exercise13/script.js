// Exercise 13: Timer/Stopwatch
// Complete the TODOs below

// TODO 1: Define your state object
const state = {
  mode: "stopwatch",
  isRunning: false,
  elapsed: 0,
  lastTick: null,
  laps: [],
  markers: [],
  events: [],
  countdown: {
    minutes: 3,
    seconds: 0,
  },
  targetDuration: 3 * 60 * 1000,
  focusField: null,
};

const formatDuration = (milliseconds, includeMillis) => {
  const totalMs = Math.max(0, Math.floor(milliseconds));
  const totalSeconds = Math.floor(totalMs / 1000);
  const centiseconds = Math.floor((totalMs % 1000) / 10);
  const seconds = totalSeconds % 60;
  const minutes = Math.floor(totalSeconds / 60) % 60;
  const hours = Math.floor(totalSeconds / 3600);

  const secondsStr = seconds.toString().padStart(2, "0");
  const minutesStr = minutes.toString().padStart(2, "0");
  const hoursStr = hours.toString();
  const centiStr = centiseconds.toString().padStart(2, "0");

  const base =
    hours > 0
      ? `${hoursStr}:${minutesStr}:${secondsStr}`
      : `${minutesStr}:${secondsStr}`;
  return includeMillis ? `${base}.${centiStr}` : base;
};

const formatTimeStamp = () =>
  new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

// TODO 2: Create updateState function
function updateState(changes) {
  Object.assign(state, changes);
  render();
}

// TODO 3: Create render function
function render() {
  const app = document.getElementById("app");
  if (!app) return;

  const escapeHtml = (str) =>
    str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");

  const remaining =
    state.mode === "countdown"
      ? Math.max(state.targetDuration - state.elapsed, 0)
      : 0;

  const mainDisplay =
    state.mode === "countdown"
      ? formatDuration(remaining, remaining < 60000)
      : formatDuration(state.elapsed, true);

  const progress =
    state.mode === "countdown" && state.targetDuration > 0
      ? Math.min(100, Math.round((state.elapsed / state.targetDuration) * 100))
      : 0;

  const averageLap =
    state.laps.length > 0
      ? formatDuration(
          state.laps.reduce((sum, lap) => sum + lap.lapTime, 0) /
            state.laps.length,
          true
        )
      : "-";

  const bestLap = state.laps.reduce((best, lap) => {
    if (!best || lap.lapTime < best) return lap.lapTime;
    return best;
  }, null);

  const worstLap = state.laps.reduce((worst, lap) => {
    if (!worst || lap.lapTime > worst) return lap.lapTime;
    return worst;
  }, null);

  const lapRows = state.laps
    .map(
      (lap, index) => `
        <tr>
          <td>${state.laps.length - index}</td>
          <td>${formatDuration(lap.total, true)}</td>
          <td>${formatDuration(lap.lapTime, true)}</td>
        </tr>
      `
    )
    .join("");

  const markerRows = state.markers
    .map(
      (mark, index) => `
        <tr>
          <td>${state.markers.length - index}</td>
          <td>${formatDuration(mark.remaining, mark.remaining < 60000)}</td>
          <td>${mark.note}</td>
        </tr>
      `
    )
    .join("");

  const eventItems = state.events
    .map(
      (event) => `
        <li>
          <span class="time">${event.time}</span>
          <span class="message">${escapeHtml(event.message)}</span>
        </li>
      `
    )
    .join("");

  const modeToggle = (mode, label) => `
    <button
      type="button"
      class="${state.mode === mode ? "active" : ""}"
      data-action="setMode"
      data-mode="${mode}"
      ${state.mode === mode ? "disabled" : ""}
    >
      ${label}
    </button>
  `;

  app.innerHTML = `
    <div class="timer-app">
      <header class="timer-header">
        <h2>Precision Timer</h2>
        <div class="mode-toggle">
          ${modeToggle("stopwatch", "Stopwatch")}
          ${modeToggle("countdown", "Countdown")}
        </div>
      </header>

      <section class="display">
        <div class="time">${mainDisplay}</div>
        <p class="status">
          ${
            state.mode === "countdown"
              ? state.isRunning
                ? "Counting down"
                : remaining === 0 && state.elapsed > 0
                ? "Completed"
                : "Ready"
              : state.isRunning
              ? "Running"
              : state.elapsed === 0
              ? "Ready"
              : "Paused"
          }
        </p>
        ${
          state.mode === "countdown"
            ? `
              <div class="progress">
                <div class="fill" style="width: ${progress}%;"></div>
              </div>
              <p class="sub">
                Target: ${formatDuration(state.targetDuration, false)} · Remaining: ${formatDuration(
                remaining,
                remaining < 60000
              )}
              </p>
            `
            : `
              <p class="sub">
                Elapsed: ${formatDuration(state.elapsed, true)} · ${
                state.laps.length > 0
                  ? `Best: ${formatDuration(bestLap, true)}, Worst: ${formatDuration(
                      worstLap,
                      true
                    )}, Avg: ${averageLap}`
                  : "Add laps to compare splits"
              }
              </p>
            `
        }
      </section>

      ${
        state.mode === "countdown"
          ? `
            <section class="countdown-config">
              <h3>Countdown Duration</h3>
              <div class="inputs">
                <label>
                  Minutes
                  <input
                    type="number"
                    id="minutesInput"
                    min="0"
                    max="180"
                    value="${state.countdown.minutes}"
                    ${state.isRunning ? "disabled" : ""}
                  >
                </label>
                <label>
                  Seconds
                  <input
                    type="number"
                    id="secondsInput"
                    min="0"
                    max="59"
                    value="${state.countdown.seconds}"
                    ${state.isRunning ? "disabled" : ""}
                  >
                </label>
              </div>
              <p class="hint">Adjust duration before starting the timer.</p>
            </section>
          `
          : ""
      }

      <section class="controls">
        <button
          type="button"
          data-action="start"
          ${state.isRunning ? "disabled" : ""}
        >
          ${state.elapsed === 0 ? "Start" : "Resume"}
        </button>
        <button
          type="button"
          data-action="pause"
          ${state.isRunning ? "" : "disabled"}
        >
          Pause
        </button>
        <button
          type="button"
          data-action="${state.mode === "countdown" ? "mark" : "lap"}"
          ${state.isRunning ? "" : "disabled"}
        >
          ${state.mode === "countdown" ? "Add marker" : "Lap"}
        </button>
        <button
          type="button"
          class="secondary"
          data-action="reset"
          ${
            state.elapsed === 0 &&
            state.laps.length === 0 &&
            state.markers.length === 0
              ? "disabled"
              : ""
          }
        >
          Reset
        </button>
      </section>

      <section class="details">
        ${
          state.mode === "stopwatch"
            ? `
              <h3>Laps</h3>
              <table>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Total</th>
                    <th>Lap</th>
                  </tr>
                </thead>
                <tbody>
                  ${
                    lapRows ||
                    `<tr><td colspan="3" class="empty">Press Lap to capture split times.</td></tr>`
                  }
                </tbody>
              </table>
            `
            : `
              <h3>Markers</h3>
              <table>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Remaining</th>
                    <th>Note</th>
                  </tr>
                </thead>
                <tbody>
                  ${
                    markerRows ||
                    `<tr><td colspan="3" class="empty">Use Add marker to capture checkpoints.</td></tr>`
                  }
                </tbody>
              </table>
            `
        }
      </section>

      <section class="events">
        <h3>Event log</h3>
        <ul>
          ${
            eventItems ||
            `<li class="empty">Actions will be logged here for quick reference.</li>`
          }
        </ul>
      </section>
    </div>
  `;

  if (!state.isRunning && state.focusField) {
    if (state.focusField === "minutes") {
      const minutesInput = document.getElementById("minutesInput");
      if (minutesInput) {
        minutesInput.focus();
        minutesInput.select();
      }
    } else if (state.focusField === "seconds") {
      const secondsInput = document.getElementById("secondsInput");
      if (secondsInput) {
        secondsInput.focus();
        secondsInput.select();
      }
    }
    state.focusField = null;
  }
}

// TODO 4: Add your event listeners and logic
let intervalId = null;

const ensureTicker = () => {
  if (intervalId !== null) return;
  intervalId = setInterval(() => {
    if (!state.isRunning) {
      clearInterval(intervalId);
      intervalId = null;
      return;
    }
    const now = Date.now();
    const last = state.lastTick ?? now;
    const delta = now - last;
    let nextElapsed = state.elapsed + delta;
    if (state.mode === "countdown") {
      if (nextElapsed >= state.targetDuration) {
        nextElapsed = state.targetDuration;
        clearInterval(intervalId);
        intervalId = null;
        updateState({
          elapsed: nextElapsed,
          isRunning: false,
          lastTick: null,
          events: [
            {
              id: `${Date.now()}-done`,
              message: "Countdown completed",
              time: new Date().toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
              }),
            },
            ...state.events,
          ].slice(0, 8),
        });
        return;
      }
    }
    updateState({
      elapsed: nextElapsed,
      lastTick: now,
    });
  }, 100);
};

const logEvent = (message) => [
  {
    id: `${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
    message,
    time: new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    }),
  },
  ...state.events,
].slice(0, 8);

const resetTimer = () => {
  if (intervalId !== null) {
    clearInterval(intervalId);
    intervalId = null;
  }
  updateState({
    isRunning: false,
    elapsed: 0,
    lastTick: null,
    laps: [],
    markers: [],
  });
};

const appEl = document.getElementById("app");

if (appEl) {
  appEl.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    const action = button.dataset.action;

    if (action === "setMode") {
      const mode = button.dataset.mode;
      if (!mode || mode === state.mode) return;
      if (intervalId !== null) {
        clearInterval(intervalId);
        intervalId = null;
      }
      updateState({
        mode,
        isRunning: false,
        elapsed: 0,
        lastTick: null,
        laps: [],
        markers: [],
        events: logEvent(
          mode === "countdown" ? "Switched to countdown mode" : "Switched to stopwatch mode"
        ),
      });
      return;
    }

    if (action === "start") {
      if (state.isRunning) return;
      if (state.mode === "countdown" && state.targetDuration === 0) return;
      updateState({
        isRunning: true,
        lastTick: Date.now(),
        events: logEvent("Timer started"),
      });
      ensureTicker();
      return;
    }

    if (action === "pause") {
      if (!state.isRunning) return;
      if (intervalId !== null) {
        clearInterval(intervalId);
        intervalId = null;
      }
      updateState({
        isRunning: false,
        lastTick: null,
        events: logEvent("Timer paused"),
      });
      return;
    }

    if (action === "reset") {
      if (
        state.elapsed === 0 &&
        state.laps.length === 0 &&
        state.markers.length === 0
      )
        return;
      resetTimer();
      updateState({
        events: logEvent("Timer reset"),
      });
      return;
    }

    if (action === "lap" && state.isRunning && state.mode === "stopwatch") {
      const previousTotal =
        state.laps.length > 0 ? state.laps[0].total : 0;
      const lapTime = state.elapsed - previousTotal;
      const entry = {
        id: `${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
        total: state.elapsed,
        lapTime,
      };
      updateState({
        laps: [entry, ...state.laps].slice(0, 12),
        events: logEvent(`Lap recorded (${formatDuration(lapTime, true)})`),
      });
      return;
    }

    if (action === "mark" && state.isRunning && state.mode === "countdown") {
      const remaining = Math.max(state.targetDuration - state.elapsed, 0);
      const entry = {
        id: `${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
        remaining,
        note: `Captured at ${formatTimeStamp()}`,
      };
      updateState({
        markers: [entry, ...state.markers].slice(0, 12),
        events: logEvent(
          `Marker saved (${formatDuration(remaining, remaining < 60000)})`
        ),
      });
    }
  });

  appEl.addEventListener("input", (event) => {
    if (state.isRunning) return;
    if (event.target.matches("#minutesInput")) {
      const value = Math.max(
        0,
        Math.min(180, parseInt(event.target.value || "0", 10))
      );
      const seconds = state.countdown.seconds;
      updateState({
        countdown: { minutes: value, seconds },
        targetDuration: value * 60 * 1000 + seconds * 1000,
        focusField: "minutes",
      });
    } else if (event.target.matches("#secondsInput")) {
      const value = Math.max(
        0,
        Math.min(59, parseInt(event.target.value || "0", 10))
      );
      const minutes = state.countdown.minutes;
      updateState({
        countdown: { minutes, seconds: value },
        targetDuration: minutes * 60 * 1000 + value * 1000,
        focusField: "seconds",
      });
    }
  });
}

// TODO 5: Initial render
render();
