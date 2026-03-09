const DEBUG = 1;
if (!DEBUG) console.log = () => { };

// Settings and state management
let settings = null;
let isScrolling;
let images = [...document.getElementsByTagName('img')];

const replacementImages = [
  'replacements/safe-image.jpg',
  'replacements/safe-image2.jpg',
  'replacements/safe-image3.jpg'
];

const GORE_KEYWORDS = [
  'gore', 'violent', 'blood', 'brutal', 'grotesque', 'splatter', 
  'guts', 'massacre', 'slaughter', 'carnage', 'dismember',
  'mutilation', 'torture', 'cannibal', 'decapitation', 'entrails',
  'viscera', 'disembowel', 'eviscerate', 'wound', 'injury',
  'bloody', 'horror', 'death', 'corpse', 'cadaver', 'morgue'
];

// Sensitivity thresholds
const THRESHOLDS = {
  strict: 0.3,
  moderate: 0.5,
  relaxed: 0.7
};

// Load settings from storage
function loadSettings(callback) {
  chrome.storage.local.get(['settings'], (result) => {
    settings = result.settings || {
      enabled: true,
      sensitivity: 'moderate',
      action: 'blur',
      whitelist: [],
      blacklist: [],
      stats: { totalBlocked: 0, lastReset: Date.now() }
    };
    if (callback) callback();
  });
}

// Check if extension is enabled for current site
function isEnabledForSite() {
  if (!settings || !settings.enabled) return false;
  
  const domain = window.location.hostname;
  
  // Check whitelist
  if (settings.whitelist.some(w => domain.includes(w))) {
    return false;
  }
  
  return true;
}

function checkForGoreContext() {
  // Check URL
  const urlHasGore = GORE_KEYWORDS.some(keyword => 
    window.location.href.toLowerCase().includes(keyword)
  );

  // Check page text near images
  const hasGoreContext = GORE_KEYWORDS.some(keyword => {
    const elements = document.querySelectorAll('a, p, h1, h2, h3, h4, h5, span');
    return Array.from(elements).some(el => 
      el.textContent.toLowerCase().includes(keyword)
    );
  });

  return urlHasGore || hasGoreContext;
}

function clasifyImages() {
  /*
  Classifies images and calls all the helper functions.
  */
  [...images, ...document.getElementsByTagName('img')].unique().filter(validImage).forEach(analyzeImage);
}

function validImage(image) {
  /*
  Checks if the image is of a certain height and width and check if the image has already been replaced,
  preventing infinite loops.
  */
  const valid = image.src &&
    image.width > 64 && image.height > 64 &&
    !image.dataset.isReplaced;
  console.log('image %s valid', image.src, valid);
  return valid;
}

function analyzeImage(image) {
  if (!isEnabledForSite()) return;
  
  console.log('analyze image %s', image.src);
  
  const domain = window.location.hostname;
  const isBlacklisted = settings.blacklist.some(b => domain.includes(b));
  
  // Quick checks first (fast)
  const hasGoreContext = checkForGoreContext();
  const hasGoreVisuals = hasGoreVisualCharacteristics(image);
  const isGoreSuspicious = hasGoreContext || hasGoreVisuals || isBlacklisted;
  
  // AGGRESSIVE: If ANY gore indicator, filter immediately
  if (isGoreSuspicious) {
    console.log('🔴 GORE DETECTED - Filtering immediately:', image.src);
    applyFilter(image);
    updateStats();
    return;
  }

  // Normal flow - check with NSFW model for sexual content
  chrome.runtime.sendMessage({ 
    url: image.src,
    sensitivity: settings.sensitivity
  }, response => {
    console.log('prediction for image %s', image.src, response);
    if (response && response.result === true) {
      applyFilter(image);
      updateStats();
    }
  });
}

// Apply filter based on user settings
function applyFilter(image) {
  switch (settings.action) {
    case 'replace':
      const randomIndex = Math.floor(Math.random() * replacementImages.length);
      const replacementImage = chrome.runtime.getURL(replacementImages[randomIndex]);
      image.src = replacementImage;
      image.srcset = "";
      break;
    case 'blur':
      image.style.filter = 'blur(20px)';
      image.style.cursor = 'pointer';
      image.title = 'Click to reveal (NSFW content detected)';
      image.onclick = () => {
        image.style.filter = 'none';
        image.onclick = null;
        image.title = '';
      };
      break;
    case 'hide':
      image.style.display = 'none';
      break;
  }
  image.dataset.filtered = true;
  image.dataset.isReplaced = true;
}

// Update statistics
function updateStats() {
  if (settings) {
    settings.stats.totalBlocked++;
    chrome.storage.local.set({ settings });
  }
}

document.addEventListener("scroll", (images) => {
  /*
  Call function when scrolling and timeout after scrolling stops.
  */
  clearTimeout(isScrolling);
  isScrolling = setTimeout(() => { clasifyImages() }, 100);
});

document.addEventListener("DOMContentLoaded", () => {
  loadSettings(() => {
    clasifyImages();
  });
});

// Listen for settings changes
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "classify") {
    clasifyImages();
  } else if (request.action === "settingsChanged") {
    loadSettings(() => {
      clasifyImages();
    });
  }
});

Array.prototype.unique = function () {
  return this.filter(function (value, index, self) {
    return self.indexOf(value) === index;
  });
};

// Initialize settings on load
loadSettings();


// Analyze image color to detect blood-like red dominance (OPTIMIZED)
function hasBloodLikeColors(img, sensitivity = 'moderate') {
  try {
    // Create a canvas to analyze image colors
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    
    // Use very small size for performance (30x30 is enough)
    const sampleSize = 30;
    canvas.width = sampleSize;
    canvas.height = sampleSize;
    
    // Draw image to canvas
    ctx.drawImage(img, 0, 0, sampleSize, sampleSize);
    
    // Get image data
    const imageData = ctx.getImageData(0, 0, sampleSize, sampleSize);
    const pixels = imageData.data;
    
    let redDominantPixels = 0;
    let darkRedPixels = 0;
    let totalPixels = 0;
    
    // Sample every 4th pixel for even faster analysis
    for (let i = 0; i < pixels.length; i += 16) { // Skip 4 pixels at a time
      const r = pixels[i];
      const g = pixels[i + 1];
      const b = pixels[i + 2];
      const a = pixels[i + 3];
      
      // Skip transparent pixels
      if (a < 128) continue;
      
      totalPixels++;
      
      // Check for blood-like red colors
      if (r > 100 && r > g * 1.5 && r > b * 1.5) {
        redDominantPixels++;
        
        // Dark red (dried blood)
        if (r > 80 && r < 180 && g < 80 && b < 80) {
          darkRedPixels++;
        }
      }
    }
    
    if (totalPixels === 0) return false;
    
    const redPercentage = (redDominantPixels / totalPixels) * 100;
    const darkRedPercentage = (darkRedPixels / totalPixels) * 100;
    
    // Sensitivity-based thresholds
    const thresholds = {
      strict: { red: 25, darkRed: 12 },      // More aggressive
      moderate: { red: 40, darkRed: 20 },    // Balanced
      relaxed: { red: 55, darkRed: 30 }      // Less aggressive
    };
    
    const threshold = thresholds[sensitivity] || thresholds.moderate;
    
    if (redPercentage > threshold.red || darkRedPercentage > threshold.darkRed) {
      console.log('🔴 Blood-like colors detected:', {
        sensitivity: sensitivity,
        redPercentage: redPercentage.toFixed(1) + '%',
        darkRedPercentage: darkRedPercentage.toFixed(1) + '%',
        threshold: threshold
      });
      return true;
    }
    
    return false;
  } catch (error) {
    // CORS or other errors - can't analyze colors
    return false;
  }
}

// Check if image has gore-related visual characteristics
function hasGoreVisualCharacteristics(img) {
  // Check image filename/URL for gore keywords (FAST)
  const imgSrc = img.src.toLowerCase();
  const goreFileKeywords = ['blood', 'gore', 'violent', 'death', 'injury', 'wound', 'knife', 'weapon', 'murder', 'kill', 'axe', 'gun', 'stab', 'cut', 'bleed'];
  
  if (goreFileKeywords.some(keyword => imgSrc.includes(keyword))) {
    console.log('Gore keyword found in URL:', imgSrc);
    return true;
  }
  
  // Check alt text (FAST)
  const altText = (img.alt || '').toLowerCase();
  if (GORE_KEYWORDS.some(keyword => altText.includes(keyword))) {
    console.log('Gore keyword found in alt text:', altText);
    return true;
  }
  
  // Check title attribute (FAST)
  const title = (img.title || '').toLowerCase();
  if (GORE_KEYWORDS.some(keyword => title.includes(keyword))) {
    console.log('Gore keyword found in title:', title);
    return true;
  }
  
  // Check surrounding text (FAST)
  const parent = img.parentElement;
  if (parent) {
    const surroundingText = parent.textContent.toLowerCase();
    const nearbyGoreWords = GORE_KEYWORDS.filter(keyword => surroundingText.includes(keyword));
    if (nearbyGoreWords.length >= 2) {
      console.log('Multiple gore keywords found near image:', nearbyGoreWords);
      return true;
    }
  }
  
  // Check if image is from known gore/violence domains (FAST)
  const goreDomains = ['liveleak', 'bestgore', 'kaotic', 'documenting'];
  if (goreDomains.some(domain => imgSrc.includes(domain))) {
    console.log('Gore domain detected:', imgSrc);
    return true;
  }
  
  // Only do color analysis if image is large enough and loaded
  // AND no keywords found (as a last resort check)
  if (img.complete && img.naturalWidth > 200 && img.naturalHeight > 200) {
    // Only analyze if we're on a suspicious page
    if (checkForGoreContext()) {
      // Pass sensitivity setting to color analysis
      const sensitivity = settings ? settings.sensitivity : 'moderate';
      if (hasBloodLikeColors(img, sensitivity)) {
        return true;
      }
    }
  }
  
  return false;
}
