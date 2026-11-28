import type { CapacitorConfig } from '@capacitor/cli';

// After `pnpm build`, add native shells with `npx cap add ios` / `npx cap add android`,
// then `pnpm cap:sync` whenever the web build changes.
const config: CapacitorConfig = {
  appId: 'com.example.coffeelog', // change before shipping
  appName: 'Coffee Log',
  webDir: 'dist',
};

export default config;
