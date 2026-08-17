import { config as baseConfig } from './wdio.conf.js';
import { getChromeExtensionPath, getFirefoxExtensionPath } from '../utils/extension-path.js';
import { IS_CI, IS_FIREFOX } from '@extension/env';
import { readdir, readFile } from 'node:fs/promises';
import { extname, join, resolve } from 'node:path';

const distPath = resolve(import.meta.dirname, '../../../dist');
const distZipDir = join(import.meta.dirname, '../../../dist-zip');

const chromeCapabilities = {
  // Branded Chrome may block `--load-extension` in recent versions; Chromium keeps this working for extension tests.
  browserName: 'chromium',
  browserVersion: 'latest',
  acceptInsecureCerts: true,
  'goog:chromeOptions': {
    args: [
      '--disable-web-security',
      '--disable-gpu',
      '--no-sandbox',
      '--disable-dev-shm-usage',
      `--load-extension=${distPath}`,
      '--disable-features=DisableLoadExtensionCommandLineSwitch',
      ...(IS_CI ? ['--headless=new'] : []),
    ],
    prefs: { 'extensions.ui.developer_mode': true },
    excludeSwitches: ['enable-automation', 'disable-extensions'],
  },
};

const firefoxCapabilities = {
  browserName: 'firefox',
  acceptInsecureCerts: true,
  'moz:firefoxOptions': {
    args: [...(IS_CI ? ['--headless'] : [])],
  },
};

const getBundledFirefoxExtension = async () => {
  const extensions = await readdir(distZipDir);
  const latestExtension = extensions.filter(file => extname(file) === '.xpi').at(-1);

  if (!latestExtension) {
    throw new Error('No .xpi found in dist-zip');
  }

  return (await readFile(join(distZipDir, latestExtension))).toString('base64');
};

export const config: WebdriverIO.Config = {
  ...baseConfig,
  capabilities: IS_FIREFOX ? [firefoxCapabilities] : [chromeCapabilities],

  maxInstances: IS_CI ? 10 : 1,
  logLevel: 'error',
  execArgv: IS_CI ? [] : ['--inspect'],
  before: async ({ browserName }: WebdriverIO.Capabilities, _specs, browser: WebdriverIO.Browser) => {
    if (browserName === 'firefox') {
      await browser.installAddOn(await getBundledFirefoxExtension(), true);

      browser.addCommand('getExtensionPath', async () => getFirefoxExtensionPath(browser));
    } else if (browserName === 'chrome' || browserName === 'chromium') {
      browser.addCommand('getExtensionPath', async () => getChromeExtensionPath(browser));
    }
  },
  afterTest: async () => {
    if (!IS_CI) {
      await browser.pause(500);
    }
  },
};
