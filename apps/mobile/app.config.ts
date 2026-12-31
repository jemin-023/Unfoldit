import type { ExpoConfig } from 'expo/config';
import withUnfoldItAndroid from './plugins/android.ts';

const config: ExpoConfig = {
  name: 'UnfoldIt',
  slug: 'unfoldit',
  version: '0.0.1',
  platforms: ['android'],
  orientation: 'default',
  userInterfaceStyle: 'light',
  icon: './assets/icon.png',
  android: {
    package: 'com.unfoldit.app',
    versionCode: 1,
    allowBackup: false,
    adaptiveIcon: { foregroundImage: './assets/adaptive.png', monochromeImage: './assets/mono.png', backgroundColor: '#1F6B4F' },
    blockedPermissions: [
      'android.permission.SYSTEM_ALERT_WINDOW', 'android.permission.VIBRATE',
      'android.permission.READ_EXTERNAL_STORAGE', 'android.permission.WRITE_EXTERNAL_STORAGE',
      'android.permission.USE_FINGERPRINT',
    ],
    intentFilters: [
      { action: 'SEND', category: ['DEFAULT'], data: [{ mimeType: 'application/pdf' }, { mimeType: 'image/*' }, { mimeType: 'text/plain' }] },
      { action: 'SEND_MULTIPLE', category: ['DEFAULT'], data: [{ mimeType: 'image/*' }] },
    ],
  },
  plugins: [
    ['expo-sqlite', { useSQLCipher: true, enableFTS: true }],
    ['expo-secure-store', { configureAndroidBackup: false }],
    ['expo-build-properties', { android: { buildArchs: ['arm64-v8a'] } }],
    withUnfoldItAndroid as never,
  ],
};
export default config;
