import '@src/Popup.css';
import { t } from '@extension/i18n';
import { useStorage, withErrorBoundary, withSuspense } from '@extension/shared';
import { exampleThemeStorage } from '@extension/storage';
import { cn, ErrorDisplay, LoadingSpinner, ToggleButton } from '@extension/ui';
import { useState, useEffect, useCallback } from 'react';

const Popup = () => {
  const { isLight } = useStorage(exampleThemeStorage);
  const [isRunning, setIsRunning] = useState(false);
  const [skipNew, setSkipNew] = useState(false);

  // Send message to content script
  const sendMessageToContent = async (action: string, value?: boolean) => {
    const [tab] = await chrome.tabs.query({ currentWindow: true, active: true });
    if (!tab.id) return null;

    try {
      const response = await chrome.tabs.sendMessage(tab.id, { action, value });
      return response;
    } catch (err) {
      console.error('Failed to send message:', err);
      return null;
    }
  };

  // Update status from content script
  const updateStatus = useCallback(async () => {
    const response = await sendMessageToContent('GET_STATUS');
    if (response?.success) {
      setIsRunning(response.isRunning ?? false);
      setSkipNew(response.skipNew ?? false);
    }
  }, []);

  // Update status on mount and periodically
  useEffect(() => {
    updateStatus();
    const interval = setInterval(updateStatus, 1000);
    return () => clearInterval(interval);
  }, [updateStatus]);

  const handleStart = async () => {
    await sendMessageToContent('START_KUDOS');
    setIsRunning(true);
  };

  const handleStop = async () => {
    await sendMessageToContent('STOP_KUDOS');
    setIsRunning(false);
  };

  const handleSkipNewChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.checked;
    await sendMessageToContent('TOGGLE_SKIP_NEW', newValue);
    setSkipNew(newValue);
  };

  return (
    <div className={cn('App', isLight ? 'bg-slate-50' : 'bg-gray-800')}>
      <header className={cn('App-header', isLight ? 'text-gray-900' : 'text-gray-100')}>
        <img src={chrome.runtime.getURL('popup/kudos.svg')} className="App-logo" alt="logo" />
        <h2 className={cn('mb-4 text-xl font-bold', isLight ? 'text-gray-900' : 'text-gray-100')}>Strava Kudosik</h2>

        <div className="flex w-full flex-col gap-3">
          <button
            className={cn(
              'rounded px-4 py-2 font-bold shadow transition-transform hover:scale-105',
              isRunning
                ? isLight
                  ? 'bg-red-200 text-black'
                  : 'bg-red-700 text-white'
                : isLight
                  ? 'bg-green-200 text-black'
                  : 'bg-green-700 text-white',
            )}
            onClick={isRunning ? handleStop : handleStart}>
            {isRunning ? 'Stop Kudos' : 'Start Kudos'}
          </button>

          <label
            className={cn(
              'flex cursor-pointer items-center gap-2 text-sm',
              isLight ? 'text-gray-700' : 'text-gray-300',
            )}>
            <input type="checkbox" checked={skipNew} onChange={handleSkipNewChange} className="h-4 w-4" />
            <span>Skip new (kudos &lt; 2)</span>
          </label>

          <div className="mt-2 border-t border-gray-400 pt-2">
            <ToggleButton>{t('toggleTheme')}</ToggleButton>
          </div>
        </div>
      </header>
    </div>
  );
};

export default withErrorBoundary(withSuspense(Popup, <LoadingSpinner />), ErrorDisplay);
