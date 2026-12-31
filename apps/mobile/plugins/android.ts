/** Android build settings: app IDs, pilot signing, no backup or phone transfer, no silent SDK downloads. */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import plugins from 'expo/config-plugins';

const { withAndroidManifest, withAppBuildGradle, withDangerousMod, withGradleProperties, withProjectBuildGradle, withAndroidColors, withAndroidStyles } = plugins;
type Config = Parameters<typeof withAppBuildGradle>[0];

function swap(text: string, from: string, to: string): string {
  if (text.split(from).length !== 2) throw new Error(`Expo's Android template changed near: ${from}`);
  return text.replace(from, () => to);
}

const VARIANTS = `
// Three app IDs, so the pilot, self-test and debug apps never overwrite each other.
def unfolditVariant = findProperty('unfoldit.variant') ?: 'debug'
def unfolditLabels = [pilot: 'UnfoldIt', selftest: 'UnfoldIt Test', debug: 'UnfoldIt Debug']
if (!unfolditLabels.containsKey(unfolditVariant)) throw new GradleException("Unknown variant: \${unfolditVariant}")
def unfolditSigning = new Properties()
def unfolditSigningFile = System.getenv('UNFOLDIT_SIGNING')
if (unfolditSigningFile) new File(unfolditSigningFile).withInputStream { unfolditSigning.load(it) }

android {`;

const RULES = `<?xml version="1.0" encoding="utf-8"?>
<!-- Nothing leaves the phone through Google backup or phone-to-phone transfer. -->
<data-extraction-rules>
${['cloud-backup', 'device-transfer'].map((tag) => `  <${tag}>\n${['root', 'file', 'database', 'sharedpref', 'external', 'device_root', 'device_file', 'device_database', 'device_sharedpref'].map((d) => `    <exclude domain="${d}" path="." />`).join('\n')}\n  </${tag}>`).join('\n')}
</data-extraction-rules>
`;

/** Plain HTTP only to this phone itself, where the USB cable brings the test publisher. */
const network = (all: boolean) => `<?xml version="1.0" encoding="utf-8"?>
<network-security-config>
  <base-config cleartextTrafficPermitted="${all}" />
  <domain-config cleartextTrafficPermitted="true"><domain includeSubdomains="false">127.0.0.1</domain></domain-config>
</network-security-config>
`;

/** What Android shows before the JavaScript runs: the logo on the colour of the page, so that the app's own loading screen can go on from it without a jump. */
const splash = (icon: string) => `<?xml version="1.0" encoding="utf-8"?>
<resources>
  <style name="Theme.App.SplashScreen" parent="AppTheme">
    <item name="android:windowBackground">@color/unfoldit_page</item>${icon}
  </style>
</resources>
`;
const SPLASH_31 = `
    <item name="android:windowSplashScreenBackground">@color/unfoldit_page</item>
    <item name="android:windowSplashScreenIconBackgroundColor">@color/iconBackground</item>`;

export default function withUnfoldItAndroid(config: Config): Config {
  config = withAppBuildGradle(config, (c) => {
    let t = c.modResults.contents;
    t = swap(t, '\nandroid {', VARIANTS);
    t = t.replace(/applicationId ['"]com\.unfoldit\.app['"]/, `applicationId "com.unfoldit.app.\${unfolditVariant}"
        manifestPlaceholders += [appLabel: unfolditLabels[unfolditVariant], buildId: findProperty('unfoldit.buildId') ?: 'dev', feedHost: findProperty('unfoldit.feedHost') ?: 'http://127.0.0.1:8765']
`);
    if (!t.includes('manifestPlaceholders += [appLabel')) throw new Error("Expo's Android template changed near applicationId");
    t = swap(t, 'signingConfigs {', `signingConfigs {
        pilot {
            if (unfolditSigningFile) {
                storeFile new File(unfolditSigning.getProperty('storeFile'))
                storePassword unfolditSigning.getProperty('storePassword')
                keyAlias unfolditSigning.getProperty('keyAlias')
                keyPassword unfolditSigning.getProperty('storePassword')
            }
        }`);
    const release = t.lastIndexOf('signingConfig signingConfigs.debug');
    t = t.slice(0, release) + 'signingConfig signingConfigs.pilot' + t.slice(release + 'signingConfig signingConfigs.debug'.length);
    // Gradle does not see changes in packages/core, so it would reuse old JavaScript. Always bundle again.
    t += "\ntasks.matching { it.name.startsWith('createBundle') }.configureEach { outputs.upToDateWhen { false } }\n";
    c.modResults.contents = t;
    return c;
  });
  config = withProjectBuildGradle(config, (c) => {
    // Only Google and Maven Central are approved sources.
    c.modResults.contents = c.modResults.contents.replace(/^.*jitpack\.io.*$\n?/m, '');
    return c;
  });
  config = withGradleProperties(config, (c) => {
    const set = (key: string, value: string) => {
      c.modResults = c.modResults.filter((p) => p.type !== 'property' || p.key !== key);
      c.modResults.push({ type: 'property', key, value });
    };
    set('android.builder.sdkDownload', 'false');
    set('org.gradle.jvmargs', '-Xmx4096m -XX:MaxMetaspaceSize=1024m');
    set('org.gradle.workers.max', '6');
    return c;
  });
  config = withAndroidManifest(config, (c) => {
    const app = c.modResults.manifest.application?.[0];
    if (!app) throw new Error('No application in the manifest');
    Object.assign(app.$, {
      'android:label': '${appLabel}', 'android:allowBackup': 'false', 'android:fullBackupContent': 'false',
      'android:dataExtractionRules': '@xml/unfoldit_data_extraction', 'android:networkSecurityConfig': '@xml/unfoldit_network',
    });
    app['meta-data'] = [...(app['meta-data'] ?? []), { $: { 'android:name': 'com.unfoldit.BUILD_ID', 'android:value': '${buildId}' } }, { $: { 'android:name': 'com.unfoldit.FEED_HOST', 'android:value': '${feedHost}' } }];
    return c;
  });
  config = withAndroidColors(config, (c) => {
    c.modResults = plugins.AndroidConfig.Colors.assignColorValue(c.modResults, { name: 'unfoldit_page', value: '#F5EFE3' });
    return c;
  });
  config = withAndroidStyles(config, (c) => {
    // Otherwise the window is white, or black on a dark phone, for a moment before the first screen is drawn.
    c.modResults = plugins.AndroidConfig.Styles.assignStylesValue(c.modResults, { add: true, parent: { name: 'AppTheme' }, name: 'android:windowBackground', value: '@color/unfoldit_page' });
    return c;
  });
  return withDangerousMod(config, ['android', (c) => {
    const folder = join(c.modRequest.platformProjectRoot, 'app/src/main/res/xml');
    mkdirSync(folder, { recursive: true });
    writeFileSync(join(folder, 'unfoldit_data_extraction.xml'), RULES);
    writeFileSync(join(folder, 'unfoldit_network.xml'), network(false));
    for (const [name, icon] of [['values-v24', ''], ['values-v31', SPLASH_31]] as const) {
      const values = join(c.modRequest.platformProjectRoot, 'app/src/main/res', name);
      mkdirSync(values, { recursive: true });
      writeFileSync(join(values, 'unfoldit_splash.xml'), splash(icon));
    }
    // The debug app loads its JavaScript from the PC. It is never given to anybody.
    const debug = join(c.modRequest.platformProjectRoot, 'app/src/debug/res/xml');
    mkdirSync(debug, { recursive: true });
    writeFileSync(join(debug, 'unfoldit_network.xml'), network(true));
    return c;
  }]);
}
