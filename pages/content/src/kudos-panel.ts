import { getKudosIconPathProps, KUDOS_ICON_VIEWBOX } from '@extension/shared';

const PANEL_HOST_ID = 'strava-kudosik-panel';

const PANEL_CSS = `
:host {
  position: fixed;
  left: 20px;
  bottom: 20px;
  z-index: 2147483646;
}

.panel {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 4px;
  min-width: 188px;
  padding: 12px 14px 14px;
  overflow: visible;
  background: rgba(255, 255, 255, 0.96);
  border: 1px solid rgba(252, 82, 0, 0.14);
  border-top: 3px solid #fc5200;
  border-radius: 14px;
  box-shadow: 0 12px 36px rgba(24, 24, 27, 0.16);
  backdrop-filter: blur(16px);
  color: #1e1e1e;
  font-family: system-ui, -apple-system, sans-serif;
}

.kudos-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  padding: 14px 12px 12px;
  overflow: visible;
  border: 0;
  border-radius: 10px;
  background: transparent;
  cursor: pointer;
  transition: background-color 160ms ease, transform 160ms ease;
}

.kudos-btn svg {
  display: block;
  overflow: visible;
}

.kudos-btn:hover {
  background: rgba(252, 82, 0, 0.08);
  transform: scale(1.04);
}

.kudos-btn:focus-visible {
  outline: 2px solid #fc5200;
  outline-offset: 2px;
}

.kudos-btn.is-active svg {
  animation: kudos-pulse 1.6s ease-in-out infinite;
}

@keyframes kudos-pulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.07); }
}

.filters {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 6px;
  padding-top: 10px;
  border-top: 1px solid rgba(30, 30, 30, 0.1);
}

.filters-title {
  margin: 0;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #6b6b6b;
}

.filter-option {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  font-size: 12px;
  font-weight: 600;
  color: #1e1e1e;
}

.filter-option input {
  width: 14px;
  height: 14px;
  margin: 0;
  accent-color: #fc5200;
  cursor: pointer;
}
`;

type KudosPanelApi = {
  setRunning: (running: boolean) => void;
  setSkipNew: (skip: boolean) => void;
};

type MountKudosPanelOptions = {
  isRunning: boolean;
  skipNew: boolean;
  onToggleKudos: () => void;
  onSkipNewChange: (value: boolean) => void;
};

const injectStyles = (shadowRoot: ShadowRoot, css: string): void => {
  if (navigator.userAgent.includes('Firefox')) {
    const styleElement = document.createElement('style');
    styleElement.textContent = css;
    shadowRoot.append(styleElement);
    return;
  }

  const sheet = new CSSStyleSheet();
  sheet.replaceSync(css);
  shadowRoot.adoptedStyleSheets = [sheet];
};

const createKudosIcon = (filled: boolean): SVGSVGElement => {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', KUDOS_ICON_VIEWBOX);
  svg.setAttribute('width', '40');
  svg.setAttribute('height', '40');
  svg.setAttribute('overflow', 'visible');
  svg.setAttribute('aria-hidden', 'true');

  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  const props = getKudosIconPathProps(filled);
  path.setAttribute('d', props.d);
  path.setAttribute('fill', props.fill);
  path.setAttribute('stroke', props.stroke);
  path.setAttribute('stroke-width', String(props.strokeWidth));
  path.setAttribute('stroke-linejoin', props.strokeLinejoin);
  svg.append(path);

  return svg;
};

const applyKudosState = (button: HTMLButtonElement, isRunning: boolean): void => {
  button.classList.toggle('is-active', isRunning);
  button.setAttribute('aria-pressed', String(isRunning));
  button.setAttribute('aria-label', isRunning ? 'Stop Kudos' : 'Start Kudos');
  button.title = isRunning ? 'Stop Kudos' : 'Start Kudos';
  button.replaceChildren(createKudosIcon(isRunning));
};

const mountKudosPanel = ({
  isRunning,
  skipNew,
  onToggleKudos,
  onSkipNewChange,
}: MountKudosPanelOptions): KudosPanelApi => {
  document.getElementById(PANEL_HOST_ID)?.remove();

  const host = document.createElement('div');
  host.id = PANEL_HOST_ID;
  const shadowRoot = host.attachShadow({ mode: 'open' });
  injectStyles(shadowRoot, PANEL_CSS);

  const panel = document.createElement('div');
  panel.className = 'panel';

  const kudosBtn = document.createElement('button');
  kudosBtn.type = 'button';
  kudosBtn.className = 'kudos-btn';
  applyKudosState(kudosBtn, isRunning);
  kudosBtn.addEventListener('click', onToggleKudos);

  const filters = document.createElement('div');
  filters.className = 'filters';

  const filtersTitle = document.createElement('p');
  filtersTitle.className = 'filters-title';
  filtersTitle.textContent = 'Filters';

  const skipNewLabel = document.createElement('label');
  skipNewLabel.className = 'filter-option';

  const skipNewCheckbox = document.createElement('input');
  skipNewCheckbox.type = 'checkbox';
  skipNewCheckbox.checked = skipNew;
  skipNewCheckbox.addEventListener('change', () => {
    onSkipNewChange(skipNewCheckbox.checked);
  });

  skipNewLabel.append(skipNewCheckbox, document.createTextNode('Skip new (kudos < 2)'));
  filters.append(filtersTitle, skipNewLabel);
  panel.append(kudosBtn, filters);
  shadowRoot.append(panel);
  document.body.append(host);

  return {
    setRunning: (running: boolean) => applyKudosState(kudosBtn, running),
    setSkipNew: (skip: boolean) => {
      skipNewCheckbox.checked = skip;
    },
  };
};

export type { KudosPanelApi };
export { mountKudosPanel };
