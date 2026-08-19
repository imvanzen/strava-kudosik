import '@src/Popup.css';
import { t } from '@extension/i18n';
import { useStorage, withErrorBoundary, withSuspense, sounds } from '@extension/shared';
import { exampleThemeStorage } from '@extension/storage';
import { cn, ErrorDisplay, LoadingSpinner, KudosToggle, ToggleButton } from '@extension/ui';
import { useState, useEffect, useCallback } from 'react';

const Popup = () => {
  const { isLight } = useStorage(exampleThemeStorage);
  const [isRunning, setIsRunning] = useState(false);
  const [skipNew, setSkipNew] = useState(false);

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

  const updateStatus = useCallback(async () => {
    const response = await sendMessageToContent('GET_STATUS');
    if (response?.success) {
      setIsRunning(response.isRunning ?? false);
      setSkipNew(response.skipNew ?? false);
    }
  }, []);

  useEffect(() => {
    updateStatus();
    const interval = setInterval(updateStatus, 1000);
    return () => clearInterval(interval);
  }, [updateStatus]);

  const handleToggleKudos = async () => {
    if (isRunning) {
      sounds.kudosStop();
      await sendMessageToContent('STOP_KUDOS');
      setIsRunning(false);
      return;
    }

    sounds.kudosStart();
    await sendMessageToContent('START_KUDOS');
    setIsRunning(true);
  };

  const handleSkipNewChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.checked;
    sounds.toggleOn();
    await sendMessageToContent('TOGGLE_SKIP_NEW', newValue);
    setSkipNew(newValue);
  };

  return (
    <div className={cn('App border-t-[3px] border-[#FC5200]', isLight ? 'bg-slate-50' : 'bg-gray-800')}>
      <header className={cn('App-header', isLight ? 'text-gray-900' : 'text-gray-100')}>
        <h2 className={cn('mb-2 text-xl font-bold', isLight ? 'text-gray-900' : 'text-gray-100')}>Strava Kudosik</h2>

        <div className="flex w-full flex-col items-center gap-3">
          <KudosToggle isActive={isRunning} onToggle={handleToggleKudos} size={56} />

          <div
            className={cn('flex w-full flex-col gap-2 border-t pt-3', isLight ? 'border-gray-200' : 'border-gray-600')}>
            <p
              className={cn(
                'text-[10px] font-bold uppercase tracking-widest',
                isLight ? 'text-gray-500' : 'text-gray-400',
              )}>
              Filters
            </p>
            <label
              className={cn(
                'flex cursor-pointer items-center gap-2 text-sm font-semibold',
                isLight ? 'text-gray-700' : 'text-gray-300',
              )}>
              <input
                type="checkbox"
                checked={skipNew}
                onChange={handleSkipNewChange}
                className="h-4 w-4 accent-[#FC5200]"
              />
              <span>Skip new (kudos &lt; 2)</span>
            </label>
          </div>

          <ToggleButton className="mt-1">{t('toggleTheme')}</ToggleButton>
        </div>
      </header>
    </div>
  );
};

export default withErrorBoundary(withSuspense(Popup, <LoadingSpinner />), ErrorDisplay);
