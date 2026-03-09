// Popup script for BlockySite Enhanced

let settings = null;

// Load settings and update UI
async function loadSettings() {
  chrome.storage.local.get(['settings'], (result) => {
    settings = result.settings || getDefaultSettings();
    
    document.getElementById('enableToggle').checked = settings.enabled;
    document.getElementById('blockedCount').textContent = settings.stats.totalBlocked;
    
    // Check current tab status
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]) {
        try {
          const url = new URL(tabs[0].url);
          const domain = url.hostname;
          const isWhitelisted = settings.whitelist.some(w => domain.includes(w));
          
          document.getElementById('siteStatus').textContent = 
            isWhitelisted ? 'Whitelisted' : settings.enabled ? 'Protected' : 'Disabled';
        } catch (e) {
          document.getElementById('siteStatus').textContent = 'N/A';
        }
      }
    });
  });
}

function getDefaultSettings() {
  return {
    enabled: true,
    sensitivity: 'moderate',
    action: 'blur',
    whitelist: [],
    blacklist: [],
    stats: {
      totalBlocked: 0,
      lastReset: Date.now()
    }
  };
}

// Toggle protection
document.getElementById('enableToggle').addEventListener('change', (e) => {
  settings.enabled = e.target.checked;
  chrome.storage.local.set({ settings }, () => {
    loadSettings();
    // Notify content script
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]) {
        chrome.tabs.sendMessage(tabs[0].id, { action: 'settingsChanged' });
      }
    });
  });
});

// Open settings page
document.getElementById('settingsBtn').addEventListener('click', () => {
  chrome.runtime.openOptionsPage();
});

// Reset statistics
document.getElementById('resetBtn').addEventListener('click', () => {
  settings.stats.totalBlocked = 0;
  settings.stats.lastReset = Date.now();
  chrome.storage.local.set({ settings }, () => {
    loadSettings();
  });
});

// Initialize
loadSettings();
