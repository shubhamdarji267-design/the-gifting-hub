import type { CapacitorConfig } from '@capacitor/cli';
const config: CapacitorConfig = {
  appId: 'in.thegiftinghub.app',
  appName: 'The Gifting Hub',
  webDir: 'out',
  server: {
    // Set this to your HTTPS production website URL for the remote-web app build.
    // Remove this block for a bundled static app after adapting the Next.js app for static export.
    url: process.env.CAPACITOR_SERVER_URL,
    cleartext: false
  }
};
export default config;
