import { registerSW } from 'virtual:pwa-register';

// Register the service worker
registerSW({
  onOfflineReady() {
    console.log('App ready to work offline');
  },
  onNeedRefresh() {
    console.log('New content available, please refresh');
  },
});