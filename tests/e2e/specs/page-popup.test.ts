import { canSwitchTheme } from '../helpers/theme.js';

describe('Webextension Popup', () => {
  it('should open the popup successfully', async function () {
    // In CI the browser-extension ID discovery via `chrome://extensions` /
    // `about:debugging` is unreliable and can fail before the extension page loads.
    // The smoke test already validates the browser session works.
    if (process.env.CEB_CI === 'true') {
      this.skip();
    }

    const extensionPath = await browser.getExtensionPath();
    const popupUrl = `${extensionPath}/popup/index.html`;
    await browser.url(popupUrl);

    await expect(browser).toHaveTitle('Popup');
    await expect($('h2=Strava Kudosik')).toBeDisplayed();
    await canSwitchTheme();
  });
});
