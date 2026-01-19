// X/Twitter Video Hider - Popup Script

const toggleSwitch = document.getElementById('toggleSwitch');
const statusText = document.getElementById('status');

// Load saved state
chrome.storage.sync.get(['videoHiderEnabled'], (result) => {
  const isEnabled = result.videoHiderEnabled !== false; // Default to true
  toggleSwitch.checked = isEnabled;
  updateStatus(isEnabled);
});

// Handle toggle
toggleSwitch.addEventListener('change', async () => {
  const isEnabled = toggleSwitch.checked;

  // Save state
  chrome.storage.sync.set({ videoHiderEnabled: isEnabled });

  // Update status text
  updateStatus(isEnabled);

  // Send message to content script
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab && (tab.url.includes('x.com') || tab.url.includes('twitter.com'))) {
      chrome.tabs.sendMessage(tab.id, { action: 'toggle', enabled: isEnabled });
    }
  } catch (error) {
    console.log('Could not communicate with content script:', error);
  }
});

function updateStatus(isEnabled) {
  if (isEnabled) {
    statusText.textContent = 'Videos are hidden';
    statusText.classList.add('active');
  } else {
    statusText.textContent = 'Videos are visible';
    statusText.classList.remove('active');
  }
}
