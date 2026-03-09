// Options page script for BlockySite Enhanced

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

// Load current settings
function loadSettings() {
  chrome.storage.local.get(['settings'], (result) => {
    const settings = result.settings || getDefaultSettings();
    
    document.getElementById('sensitivity').value = settings.sensitivity;
    const actionRadio = document.querySelector(`input[name="action"][value="${settings.action}"]`);
    if (actionRadio) {
      actionRadio.checked = true;
    }
    document.getElementById('whitelist').value = settings.whitelist.join('\n');
    document.getElementById('blacklist').value = settings.blacklist.join('\n');
  });
}

// Save settings
document.getElementById('saveBtn').addEventListener('click', () => {
  chrome.storage.local.get(['settings'], (result) => {
    const settings = result.settings || getDefaultSettings();
    
    settings.sensitivity = document.getElementById('sensitivity').value;
    const checkedAction = document.querySelector('input[name="action"]:checked');
    settings.action = checkedAction ? checkedAction.value : 'blur';
    
    settings.whitelist = document.getElementById('whitelist').value
      .split('\n')
      .map(s => s.trim())
      .filter(s => s.length > 0);
    
    settings.blacklist = document.getElementById('blacklist').value
      .split('\n')
      .map(s => s.trim())
      .filter(s => s.length > 0);
    
    chrome.storage.local.set({ settings }, () => {
      // Show success message
      const successMsg = document.getElementById('successMsg');
      successMsg.style.display = 'block';
      setTimeout(() => {
        successMsg.style.display = 'none';
      }, 3000);
      
      // Notify all tabs to reload settings
      chrome.tabs.query({}, (tabs) => {
        tabs.forEach(tab => {
          chrome.tabs.sendMessage(tab.id, { action: 'settingsChanged' }).catch(() => {});
        });
      });
    });
  });
});

// Initialize
loadSettings();
