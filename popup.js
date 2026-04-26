let timerInterval;
const display = document.getElementById('display');
const startPauseBtn = document.getElementById('startPause');
const resetBtn = document.getElementById('reset');
const setTimeBtn = document.getElementById('setTime');
const minutesInput = document.getElementById('minutes');

// Update the display every second
function updateDisplay(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  display.textContent = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

// Get current state from background script
async function refreshUI() {
  const state = await chrome.runtime.sendMessage({ type: 'GET_STATE' });
  updateDisplay(state.remainingTime);
  startPauseBtn.textContent = state.isRunning ? 'Pause' : 'Start';
}

startPauseBtn.addEventListener('click', async () => {
  const state = await chrome.runtime.sendMessage({ type: 'TOGGLE_TIMER' });
  startPauseBtn.textContent = state.isRunning ? 'Pause' : 'Start';
});

resetBtn.addEventListener('click', () => {
  chrome.runtime.sendMessage({ type: 'RESET_TIMER' });
});

setTimeBtn.addEventListener('click', () => {
  const mins = parseInt(minutesInput.value);
  if (mins > 0) {
    chrome.runtime.sendMessage({ type: 'SET_TIMER', minutes: mins });
  }
});

// Listen for updates from background script
chrome.runtime.onMessage.addListener((message) => {
  if (message.type === 'TICK') {
    updateDisplay(message.remainingTime);
  }
});

// Initial UI load
refreshUI();
setInterval(refreshUI, 1000);
