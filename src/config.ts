import path from 'node:path';
import envPaths from 'env-paths';

const dataDir = envPaths('shopper-mcp', { suffix: '' }).data;
const proxyServer = process.env.SHOPPER_PROXY_SERVER;

// Every value has a working default; env vars exist only for debugging and unusual setups.
export const config = {
  headless: process.env.SHOPPER_HEADLESS !== 'false',
  profileDir: process.env.SHOPPER_PROFILE_DIR ?? path.join(dataDir, 'profile'),
  locale: process.env.SHOPPER_LOCALE, // e.g. de-DE; unset = system language
  cdpEndpoint: process.env.SHOPPER_CDP_ENDPOINT,
  proxy: proxyServer
    ? {
        server: proxyServer,
        ...(process.env.SHOPPER_PROXY_USERNAME ? { username: process.env.SHOPPER_PROXY_USERNAME } : {}),
        ...(process.env.SHOPPER_PROXY_PASSWORD ? { password: process.env.SHOPPER_PROXY_PASSWORD } : {}),
        ...(process.env.SHOPPER_PROXY_BYPASS ? { bypass: process.env.SHOPPER_PROXY_BYPASS } : {}),
      }
    : undefined,
  inContainer: process.env.SHOPPER_IN_CONTAINER === 'true', // set by the Dockerfile
  relayHost: process.env.SHOPPER_RELAY_HOST ?? '127.0.0.1', // 0.0.0.0 inside Docker
  relayPort: Number(process.env.SHOPPER_RELAY_PORT ?? 0), // 0 = any free port
  relayUrl: process.env.SHOPPER_RELAY_URL,
  relayTtlSec: 15 * 60,
  maxResponseChars: 20_000,
  tabIdleMs: 10 * 60_000,
  navigationTimeoutMs: 30_000,
};
