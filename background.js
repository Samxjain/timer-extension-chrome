let remainingTime = 25 * 60;
let isRunning = false;
let timerInterval;

function tick() {
  if (isRunning && remainingTime > 0) {
    remainingTime--;
    chrome.runtime.sendMessage({ type: 'TICK', remainingTime });
    if (remainingTime === 0) {
      isRunning = false;
      clearInterval(timerInterval);
      // Optional: Show a notification when done
      chrome.notifications.create({
        type: 'basic',
        iconUrl: 'icons/icon128.png',
        title: 'Timer Finished!',
        message: 'Your time is up.'
      });
    }
  }
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'GET_STATE') {
    sendResponse({ remainingTime, isRunning });
  } else if (message.type === 'TOGGLE_TIMER') {
    isRunning = !isRunning;
    if (isRunning) {
      timerInterval = setInterval(tick, 1000);
    } else {
      clearInterval(timerInterval);
    }
    sendResponse({ remainingTime, isRunning });
  } else if (message.type === 'RESET_TIMER') {
    remainingTime = 25 * 60;
    isRunning = false;
    clearInterval(timerInterval);
    chrome.runtime.sendMessage({ type: 'TICK', remainingTime });
  } else if (message.type === 'SET_TIMER') {
    remainingTime = message.minutes * 60;
    isRunning = false;
    clearInterval(timerInterval);
    chrome.runtime.sendMessage({ type: 'TICK', remainingTime });
  }
  return true; // Keep channel open for async response
});
