import { assetUrl } from '../utils/asset';

export const PROJECT_LINKS = {
  github: 'https://github.com/jemin-023/Unfoldit',
  youtube: '',
  videoDrive: 'https://drive.google.com/file/d/1UA7MVpHW3JuSJzSEyCzXhdP-flRhB1Z0/view?usp=sharing',
  videoDriveEmbed: 'https://drive.google.com/file/d/1UA7MVpHW3JuSJzSEyCzXhdP-flRhB1Z0/preview',
  downloadApp: 'https://github.com/jemin-023/Unfoldit/releases/download/v0.0.1/UnfoldIt-v0.0.1.apk',
  heroVideo: assetUrl('hero-bg.mp4'),
} as const;

export const REPO_META = {
  currentPhase: 'Android v0.0.1 · 49.8 MB APK',
  testDevice: 'Android 7+ · ARM64',
} as const;
