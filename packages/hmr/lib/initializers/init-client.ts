import { DO_UPDATE, DONE_UPDATE, LOCAL_RELOAD_SOCKET_URL } from '../consts.js';
import MessageInterpreter from '../interpreter/index.js';

const INITIAL_RETRY_MS = 1_000;
const MAX_RETRY_MS = 10_000;
const FIRST_CONNECT_DELAY_MS = 300;

/**
 * Connect to the local HMR reload server.
 * Chrome reports a refused websocket as an extension error; retry quietly until the
 * `pnpm dev` reload server is listening instead of failing once on startup.
 */
export default ({ id, onUpdate }: { id: string; onUpdate: () => void }) => {
  let retryDelay = INITIAL_RETRY_MS;
  let reconnectTimer: ReturnType<typeof setTimeout> | null = null;

  const scheduleReconnect = () => {
    if (reconnectTimer !== null) {
      return;
    }

    reconnectTimer = setTimeout(() => {
      reconnectTimer = null;
      retryDelay = Math.min(MAX_RETRY_MS, retryDelay * 2);
      connect();
    }, retryDelay);
  };

  const connect = () => {
    let ws: WebSocket;

    try {
      ws = new WebSocket(LOCAL_RELOAD_SOCKET_URL);
    } catch {
      scheduleReconnect();
      return;
    }

    ws.onerror = () => {
      // Swallow the failed handshake so it is not an uncaught extension exception.
      try {
        ws.close();
      } catch {
        scheduleReconnect();
      }
    };

    ws.onopen = () => {
      retryDelay = INITIAL_RETRY_MS;
      ws.addEventListener('message', event => {
        const message = MessageInterpreter.receive(String(event.data));

        if (message.type === DO_UPDATE && message.id === id) {
          onUpdate();
          ws.send(MessageInterpreter.send({ type: DONE_UPDATE }));
        }
      });
    };

    ws.onclose = () => {
      scheduleReconnect();
    };
  };

  setTimeout(connect, FIRST_CONNECT_DELAY_MS);
};
