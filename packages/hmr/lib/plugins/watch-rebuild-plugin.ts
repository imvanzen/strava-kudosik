import { BUILD_COMPLETE, LOCAL_RELOAD_SOCKET_URL } from '../consts.js';
import { startReloadServer } from '../initializers/init-reload-server.js';
import MessageInterpreter from '../interpreter/index.js';
import { WebSocket } from 'ws';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { PluginConfigType } from '../types.js';
import type { PluginOption } from 'vite';

const injectionsPath = resolve(import.meta.dirname, '..', 'injections');

const refreshCode = readFileSync(resolve(injectionsPath, 'refresh.js'), 'utf-8');
const reloadCode = readFileSync(resolve(injectionsPath, 'reload.js'), 'utf-8');

export const watchRebuildPlugin = (config: PluginConfigType): PluginOption => {
  const { refresh, reload, id: _id, onStart } = config;
  const hmrCode = (refresh ? refreshCode : '') + (reload ? reloadCode : '');

  let ws: WebSocket | null = null;

  const id = _id ?? Math.random().toString(36);
  let reconnectDelay = 1_000;
  let reconnectTimer: ReturnType<typeof setTimeout> | null = null;

  const scheduleReconnect = () => {
    if (reconnectTimer !== null) {
      return;
    }

    reconnectTimer = setTimeout(() => {
      reconnectTimer = null;
      reconnectDelay = Math.min(10_000, reconnectDelay * 2);
      initializeWebSocket();
    }, reconnectDelay);
  };

  const initializeWebSocket = () => {
    ws = new WebSocket(LOCAL_RELOAD_SOCKET_URL);

    ws.onopen = () => {
      reconnectDelay = 1_000;
      console.log(`[HMR] Connected to dev-server at ${LOCAL_RELOAD_SOCKET_URL}`);
    };

    ws.onerror = () => {
      console.warn(`[HMR] Failed to connect server at ${LOCAL_RELOAD_SOCKET_URL}. Retrying...`);
      try {
        ws?.close();
      } catch {
        ws = null;
        scheduleReconnect();
      }
    };

    ws.onclose = () => {
      ws = null;
      scheduleReconnect();
    };
  };

  void startReloadServer()
    .then(() => {
      if (!ws) {
        initializeWebSocket();
      }
    })
    .catch(error => {
      console.error('[HMR] Failed to start reload server', error);
    });

  return {
    name: 'watch-rebuild',
    closeBundle() {
      onStart?.();
      if (ws?.readyState === WebSocket.OPEN) {
        /**
         * When the build is complete, send a message to the reload server.
         * The reload server will send a message to the client to reload or refresh the extension.
         */
        ws.send(MessageInterpreter.send({ type: BUILD_COMPLETE, id }));
        return;
      }

      if (!ws || ws.readyState === WebSocket.CLOSED) {
        initializeWebSocket();
      }
    },
    generateBundle(_options, bundle) {
      for (const module of Object.values(bundle)) {
        if (module.type === 'chunk') {
          module.code = `(function() {let __HMR_ID = "${id}";\n` + hmrCode + '\n' + '})();' + '\n' + module.code;
        }
      }
    },
  };
};
