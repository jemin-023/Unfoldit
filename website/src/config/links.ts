export const PROJECT_LINKS = {
  /** Verified from git remote origin in this repository. */
  github: 'https://github.com/jemin-023/CodeSolstice',
  /** Paste your published YouTube walkthrough URL here. Leave empty to open the video page. */
  youtube: '',
  /** Paste your published APK / app download URL here. Defaults to GitHub Releases while empty. */
  downloadApp: '',
  /** Optional channel or playlist link. */
  youtubeLabel: 'Demo Video',
  /** Drop your Veo clip in website/public/assets/hero-bg.mp4 and set './assets/hero-bg.mp4' here. */
  heroVideo: './assets/hero-bg.mp4',
} as const;

export const REPO_META = {
  name: 'UnfoldIt',
  repoSlug: 'jemin-023/CodeSolstice',
  edition: 'Spec 1.0 · Dec 2026',
  currentPhase: 'Phase 1 signed off · Phase 2 next',
  signoffDate: '30 Dec 2026',
  testDevice: 'Redmi Note 14 5G · Android 16',
  commitPhase1: 'cb4cf2be3d',
} as const;
