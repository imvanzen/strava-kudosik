/**
 * Returns the Chrome extension path.
 * @param browser
 * @returns path to the Chrome extension
 */
export const getChromeExtensionPath = async (browser: WebdriverIO.Browser) => {
  await browser.url('chrome://extensions/');

  /**
   * Chrome's extensions page uses nested shadow roots. Query them in the page
   * context so this keeps working when the host elements are not pierceable
   * from WebdriverIO's shadow$ helper (Chrome 137+).
   *
   *  @url https://github.com/webdriverio/webdriverio/issues/13521
   *  @url https://github.com/Jonghakseo/chrome-extension-boilerplate-react-vite/issues/786
   */
  const extensionId = await browser.waitUntil(
    async () =>
      browser.execute(() => {
        const manager = document.querySelector('extensions-manager');
        if (!manager?.shadowRoot) {
          return '';
        }

        const itemList =
          manager.shadowRoot.querySelector('extensions-item-list') ??
          manager.shadowRoot.querySelector('#container > #viewManager > extensions-item-list');
        if (!itemList?.shadowRoot) {
          return '';
        }

        const item = itemList.shadowRoot.querySelector('extensions-item');
        return item?.getAttribute('id') ?? '';
      }),
    {
      timeout: 15000,
      timeoutMsg: 'Chrome extension was not loaded on chrome://extensions',
    },
  );

  if (!extensionId) {
    throw new Error('Extension ID not found');
  }

  return `chrome-extension://${extensionId}`;
};

/**
 * Returns the Firefox extension path.
 * @param browser
 * @returns path to the Firefox extension
 */
export const getFirefoxExtensionPath = async (browser: WebdriverIO.Browser) => {
  await browser.url('about:debugging#/runtime/this-firefox');
  const uuidElement = await browser.$('//dt[contains(text(), "Internal UUID")]/following-sibling::dd').getElement();
  const internalUUID = await uuidElement.getText();

  if (!internalUUID) {
    throw new Error('Internal UUID not found');
  }

  return `moz-extension://${internalUUID}`;
};
