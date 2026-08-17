import {
  BUILD_COMPLETE,
  DO_UPDATE,
  DONE_UPDATE,
  LOCAL_RELOAD_SOCKET_PORT,
  LOCAL_RELOAD_SOCKET_URL,
} from '../consts.js';
import MessageInterpreter from '../interpreter/index.js';
import { WebSocketServer } from 'ws';
import { fileURLToPath } from 'node:url';
import type { WebSocket } from 'ws';

const clientsThatNeedToUpdate: Set<WebSocket> = new Set();

let startPromise: Promise<void> | null = null;

/**
 * Start the HMR reload server once per process.
 * Resolves when listening, or when the port is already in use (another process owns it).
 */
const startReloadServer = (): Promise<void> => {
  if (startPromise) {
    return startPromise;
  }

  startPromise = new Promise((resolve, reject) => {
    const wss = new WebSocketServer({ port: LOCAL_RELOAD_SOCKET_PORT });

    wss.on('listening', () => {
      console.log(`[HMR] Server listening at ${LOCAL_RELOAD_SOCKET_URL}`);
      resolve();
    });

    wss.on('connection', ws => {
      clientsThatNeedToUpdate.add(ws);

      ws.addEventListener('close', () => {
        clientsThatNeedToUpdate.delete(ws);
      });

      ws.addEventListener('message', event => {
        if (typeof event.data !== 'string') return;

        const message = MessageInterpreter.receive(event.data);

        if (message.type === DONE_UPDATE) {
          ws.close();
        }

        if (message.type === BUILD_COMPLETE) {
          clientsThatNeedToUpdate.forEach((client: WebSocket) =>
            client.send(MessageInterpreter.send({ type: DO_UPDATE, id: message.id })),
          );
        }
      });
    });

    wss.on('error', (error: Error & { code: string }) => {
      if (error.code === 'EADDRINUSE') {
        console.info(
          `[HMR] Server already running at ${LOCAL_RELOAD_SOCKET_URL}, skipping reload server initialization`,
        );
        resolve();
        return;
      }

      console.error(`[HMR] Failed to start server at ${LOCAL_RELOAD_SOCKET_URL}`);
      startPromise = null;
      reject(error);
    });
  });

  return startPromise;
};

const currentFile = fileURLToPath(import.meta.url).replaceAll('\\', '/');
const invokedFile = (process.argv[1] ?? '').replaceAll('\\', '/');
const isDirectRun = Boolean(invokedFile) && currentFile.endsWith(invokedFile.replace(/^\.\//, ''));

if (isDirectRun) {
  void startReloadServer();
}

export { startReloadServer };
