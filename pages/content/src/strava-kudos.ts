export const initStravaKudos = () => {
  console.log('[Strava Kudos] Content script loaded');

  // Only show buttons on the dashboard page
  if (!window.location.href.includes('/dashboard')) {
    console.log('[Strava Kudos] Not on dashboard page, skipping UI');
    return;
  }

  // Get the current athlete's name from the dashboard
  const athleteNameElement = document.querySelector('[data-testid="dashboard-athlete-name"]');
  const athleteName = athleteNameElement ? athleteNameElement.textContent?.trim() : '';

  console.log('[Strava Kudos] Athlete name:', athleteName || '(not found)');

  let intervalId: number | null = null;
  let allButtons: HTMLButtonElement[] = [];
  let currentIndex = 0;
  let skipNew = false;

  /**
   * Get kudos count from a feed entry
   * @param entry - The feed entry element
   * @returns The kudos count, or null if not found
   */
  const getKudosCount = (entry: Element): number | null => {
    const kudosCountEl = entry.querySelector('[data-testid="kudos_count"]');
    if (!kudosCountEl) return null;

    const text = kudosCountEl.textContent?.trim() || '';
    // Extract number from text like "5 kudos" or "5"
    const match = text.match(/\d+/);
    return match ? parseInt(match[0], 10) : null;
  };

  /**
   * Start the kudos clicking process
   * @param excludedText - The name of the current athlete to filter out their own posts
   */
  const startClicking = (excludedText: string) => {
    console.log('[Strava Kudos] Starting kudos process, excluding:', excludedText);
    console.log('[Strava Kudos] Skip new (kudos < 2):', skipNew);

    // 1) Select all feed entries with an id starting "feed-entry-"
    const feedEntries = Array.from(document.querySelectorAll('[id^="feed-entry-"]'));
    console.log('[Strava Kudos] Found feed entries:', feedEntries.length);

    // 2) Filter feed entries that have a [data-testid="owners-name"]
    //    element containing the excluded athlete name.
    let filteredEntries = feedEntries.filter(entry => {
      const ownersNameEl = entry.querySelector('[data-testid="owners-name"]');
      return ownersNameEl && ownersNameEl.textContent?.includes(excludedText);
    });
    console.log('[Strava Kudos] Filtered to entries without excluded athlete:', filteredEntries.length);

    // 3) If skipNew is enabled, filter out entries with kudos count < 2
    if (skipNew) {
      const beforeCount = filteredEntries.length;
      filteredEntries = filteredEntries.filter(entry => {
        const kudosCount = getKudosCount(entry);
        return kudosCount !== null && kudosCount >= 2;
      });
      console.log('[Strava Kudos] Filtered out entries with kudos < 2:', beforeCount - filteredEntries.length);
    }

    // 4) From these filtered entries, gather all kudos buttons
    allButtons = filteredEntries.flatMap(entry =>
      Array.from(entry.querySelectorAll('button[data-testid="kudos_button"]')),
    );
    console.log('[Strava Kudos] Found kudos buttons:', allButtons.length);

    // 5) Filter to keep only those buttons that have an SVG with fill="currentColor"
    allButtons = allButtons.filter(btn => btn.querySelector('svg[fill="currentColor"]'));
    console.log('[Strava Kudos] Filtered to buttons with fill="currentColor":', allButtons.length);

    // Reset index
    currentIndex = 0;

    // If no matching buttons found, do nothing
    if (!allButtons.length) {
      console.log('[Strava Kudos] No kudos buttons to click');
      return;
    }

    // 6) Set an interval to process each button in turn, every 2 seconds
    intervalId = window.setInterval(() => {
      if (currentIndex >= allButtons.length) {
        console.log('[Strava Kudos] Finished clicking all kudos buttons');
        stopClicking();
        return;
      }

      const button = allButtons[currentIndex];

      // Scroll to the feed entry (instead of the button itself)
      const feedEntry = button.closest('[id^="feed-entry-"]');

      if (feedEntry) {
        feedEntry.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }

      console.log(`[Strava Kudos] Clicking kudos button ${currentIndex + 1}/${allButtons.length}`);

      // Click the button
      button.click();

      currentIndex++;
    }, 2000);
  };

  /**
   * Stop the kudos clicking process
   */
  const stopClicking = () => {
    console.log('[Strava Kudos] Stopping kudos process');
    if (intervalId) {
      clearInterval(intervalId);
      intervalId = null;
    }
    allButtons = [];
    currentIndex = 0;
  };

  /**
   * Listen for messages from popup/side panel
   */
  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (message.action === 'START_KUDOS') {
      startClicking(athleteName);
      sendResponse({ success: true });
    } else if (message.action === 'STOP_KUDOS') {
      stopClicking();
      sendResponse({ success: true });
    } else if (message.action === 'TOGGLE_SKIP_NEW') {
      skipNew = message.value ?? !skipNew;
      sendResponse({ success: true, skipNew });
    } else if (message.action === 'GET_STATUS') {
      sendResponse({
        success: true,
        isRunning: intervalId !== null,
        skipNew,
        currentIndex,
        totalButtons: allButtons.length,
      });
    }
    return true; // Keep channel open for async response
  });

  /*****************************************************
   * Create Two DOM Buttons to Start/Stop the Process   *
   *****************************************************/
  const container = document.createElement('div');
  container.style.position = 'fixed';
  container.style.left = '20px';
  container.style.bottom = '20px';
  container.style.zIndex = '9999';
  container.style.display = 'flex';
  container.style.flexDirection = 'column';
  container.style.gap = '8px';

  // "Start Kudos" Button
  const startBtn = document.createElement('button');
  startBtn.textContent = 'Start Kudos';
  startBtn.onclick = () => {
    console.log('[Strava Kudos] Start button clicked');
    startClicking(athleteName);
  };

  // "Stop Kudos" Button
  const stopBtn = document.createElement('button');
  stopBtn.textContent = 'Stop Kudos';
  stopBtn.onclick = () => {
    console.log('[Strava Kudos] Stop button clicked');
    stopClicking();
  };

  // "Skip New" Checkbox
  const skipNewLabel = document.createElement('label');
  skipNewLabel.style.display = 'flex';
  skipNewLabel.style.alignItems = 'center';
  skipNewLabel.style.gap = '4px';
  skipNewLabel.style.cursor = 'pointer';
  skipNewLabel.style.fontSize = '12px';
  skipNewLabel.style.color = '#333';

  const skipNewCheckbox = document.createElement('input');
  skipNewCheckbox.type = 'checkbox';
  skipNewCheckbox.checked = skipNew;
  skipNewCheckbox.onchange = e => {
    skipNew = (e.target as HTMLInputElement).checked;
    console.log('[Strava Kudos] Skip new option:', skipNew);
  };

  const skipNewText = document.createTextNode('Skip new (kudos < 2)');
  skipNewLabel.appendChild(skipNewCheckbox);
  skipNewLabel.appendChild(skipNewText);

  // Add buttons into container, then into the document
  container.appendChild(startBtn);
  container.appendChild(stopBtn);
  container.appendChild(skipNewLabel);
  document.body.appendChild(container);

  console.log('[Strava Kudos] Control panel added to page');
};
