// X/Twitter Video Hider - Content Script

let isEnabled = true;

// Load saved state
chrome.storage.sync.get(['videoHiderEnabled'], (result) => {
  isEnabled = result.videoHiderEnabled !== false; // Default to true
  if (isEnabled) {
    hideVideos();
    startObserver();
  }
});

// Listen for toggle messages from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'toggle') {
    isEnabled = request.enabled;
    if (isEnabled) {
      hideVideos();
      startObserver();
    } else {
      showVideos();
      stopObserver();
    }
    sendResponse({ success: true });
  }
  return true;
});

let observer = null;

function hideVideos() {
  // Hide video elements in tweets
  const selectors = [
    // Video player containers
    'article [data-testid="videoPlayer"]',
    'article [data-testid="videoComponent"]',
    // Video elements
    'article video',
    // Cards with video content
    'article [data-testid="card.layoutLarge.media"] video',
    'article [data-testid="card.layoutSmall.media"] video',
    // Gif/video containers (the parent div that contains the video)
    'article div[data-testid="tweetPhoto"]:has(video)',
    // Broadcast/live videos
    'article [data-testid="broadcast"]',
  ];

  selectors.forEach(selector => {
    document.querySelectorAll(selector).forEach(el => {
      // Find the closest media container to hide
      const mediaContainer = el.closest('[data-testid="videoPlayer"]') ||
                            el.closest('[data-testid="videoComponent"]') ||
                            el.closest('div[data-testid="tweetPhoto"]') ||
                            el;

      if (mediaContainer && !mediaContainer.classList.contains('video-hider-hidden')) {
        mediaContainer.classList.add('video-hider-hidden');
        mediaContainer.dataset.videoHiderOriginalDisplay = mediaContainer.style.display;
      }
    });
  });

  // Also hide entire tweets that are primarily video tweets (optional - can be refined)
  document.querySelectorAll('article').forEach(article => {
    const hasVideo = article.querySelector('video, [data-testid="videoPlayer"], [data-testid="videoComponent"]');
    const videoContainer = article.querySelector('[data-testid="videoPlayer"], [data-testid="videoComponent"], div:has(> video)');

    if (videoContainer && !videoContainer.classList.contains('video-hider-hidden')) {
      videoContainer.classList.add('video-hider-hidden');
    }
  });
}

function showVideos() {
  document.querySelectorAll('.video-hider-hidden').forEach(el => {
    el.classList.remove('video-hider-hidden');
  });
}

function startObserver() {
  if (observer) return;

  observer = new MutationObserver((mutations) => {
    if (isEnabled) {
      hideVideos();
    }
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true
  });
}

function stopObserver() {
  if (observer) {
    observer.disconnect();
    observer = null;
  }
}

// Initial setup
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    if (isEnabled) {
      hideVideos();
      startObserver();
    }
  });
} else {
  if (isEnabled) {
    hideVideos();
    startObserver();
  }
}
