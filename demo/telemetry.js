import { init } from '@sentry/browser';

if (__GLITCHTIP_DSN__) {
  init({
    dsn: __GLITCHTIP_DSN__,
    release: 'npm-tech-catalog',
    environment: 'production',
    tracesSampleRate: 0.01,
  });
}
