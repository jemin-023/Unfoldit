import { assetUrl } from '../utils/asset';

export const PROJECT_LINKS = {
  github: 'https://github.com/jemin-023/Unfoldit',
  youtube: '',
  downloadApp: 'https://github.com/jemin-023/Unfoldit/releases/download/v0.0.1/UnfoldIt-v0.0.1.apk',
  heroVideo: assetUrl('hero-bg.mp4'),
} as const;

export const REPO_META = {
  currentPhase: 'Android v0.0.1 · 49.8 MB APK',
  testDevice: 'Android 7+ · ARM64',
} as const;
