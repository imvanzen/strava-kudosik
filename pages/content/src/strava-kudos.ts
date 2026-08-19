import { sounds } from '@extension/shared';
import { mountKudosPanel } from '@src/kudos-panel';
import type { KudosPanelApi } from '@src/kudos-panel';

export const initStravaKudos = () => {
  console.log('[Strava Kudos] Content script loaded');

  // Only show buttons on the dashboard page
  if (!window.location.href.includes('/dashboard')) {
    console.log('[Strava Kudos] Not on dashboard page, skipping UI');
    return;
  }

  const getCurrentAthleteName = (): string => {
    const athleteNameElement = document.querySelector('[data-testid="dashboard-athlete-name"]');
    return athleteNameElement?.textContent?.trim() ?? '';
  };

  const getCurrentAthleteId = (): string | null => {
    const athleteNameElement = document.querySelector('[data-testid="dashboard-athlete-name"]');
    const profileLink =
      athleteNameElement?.closest('a[href^="/athletes/"]') ??
      document.querySelector('#athlete-profile a[href^="/athletes/"]');
    const href = profileLink?.getAttribute('href') ?? '';
    return href.match(/\/athletes\/(\d+)/)?.[1] ?? null;
  };

  console.log('[Strava Kudos] Athlete name:', getCurrentAthleteName() || '(not found)');

  let intervalId: number | null = null;
  let allButtons: HTMLButtonElement[] = [];
  let currentIndex = 0;
  let skipNew = false;
  // eslint-disable-next-line prefer-const
  let panel!: KudosPanelApi;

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

  const isOwnFeedEntry = (entry: Element, athleteName: string, athleteId: string | null): boolean => {
    const ownerNameEls = Array.from(entry.querySelectorAll('[data-testid="owners-name"]'));

    return ownerNameEls.some(el => {
      if (athleteName && el.textContent?.includes(athleteName)) {
        return true;
      }

      const href = el.getAttribute('href') ?? '';
      return Boolean(athleteId && href.includes(`/athletes/${athleteId}`));
    });
  };

  /**
   * Start the kudos clicking process
   */
  const startClicking = () => {
    if (intervalId !== null) {
      return;
    }

    const excludedText = getCurrentAthleteName();
    const athleteId = getCurrentAthleteId();

    console.log('[Strava Kudos] Starting kudos process, excluding:', excludedText || athleteId || '(unknown)');
    console.log('[Strava Kudos] Skip new (kudos < 2):', skipNew);

    // 1) Select all feed entries with an id starting "feed-entry-"
    const feedEntries = Array.from(document.querySelectorAll('[id^="feed-entry-"]'));
    console.log('[Strava Kudos] Found feed entries:', feedEntries.length);

    // 2) Drop feed entries owned by the current athlete
    let filteredEntries = feedEntries.filter(entry => {
      const ownersNameEl = entry.querySelector('[data-testid="owners-name"]');
      if (!ownersNameEl) {
        return false;
      }
      return !isOwnFeedEntry(entry, excludedText, athleteId);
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
      sounds.kudosDone();
      return;
    }

    sounds.kudosStart();

    // 6) Set an interval to process each button in turn, every 2 seconds
    intervalId = window.setInterval(() => {
      if (currentIndex >= allButtons.length) {
        console.log('[Strava Kudos] Finished clicking all kudos buttons');
        sounds.kudosDone();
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
      sounds.kudosClick();

      currentIndex++;
    }, 2000);

    panel.setRunning(true);
  };

  /**
   * Stop the kudos clicking process
   */
  const stopClicking = () => {
    console.log('[Strava Kudos] Stopping kudos process');
    if (intervalId) {
      sounds.kudosStop();
      clearInterval(intervalId);
      intervalId = null;
    }
    allButtons = [];
    currentIndex = 0;
    panel.setRunning(false);
  };

  panel = mountKudosPanel({
    isRunning: false,
    skipNew,
    onToggleKudos: () => {
      if (intervalId !== null) {
        console.log('[Strava Kudos] Stop button clicked');
        stopClicking();
        return;
      }

      console.log('[Strava Kudos] Start button clicked');
      startClicking();
    },
    onSkipNewChange: value => {
      skipNew = value;
      console.log('[Strava Kudos] Skip new option:', skipNew);
    },
  });

  /**
   * Listen for messages from popup/side panel
   */
  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (message.action === 'START_KUDOS') {
      startClicking();
      sendResponse({ success: true });
    } else if (message.action === 'STOP_KUDOS') {
      stopClicking();
      sendResponse({ success: true });
    } else if (message.action === 'TOGGLE_SKIP_NEW') {
      skipNew = message.value ?? !skipNew;
      panel.setSkipNew(skipNew);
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

  console.log('[Strava Kudos] Control panel added to page');
};
