const { getDefaultConfig } = require('expo/metro-config');
const path = require('node:path');

// Words that no speaker has approved are offered only in the self-test app.
process.env.EXPO_PUBLIC_DRAFTS = process.env.UNFOLDIT_SELFTEST === '1' ? '1' : '0';
const config = getDefaultConfig(__dirname);
// Public builds get an empty stand-in, so the proof and export screens are not in them at all.
const diagnostics = path.join(__dirname, 'src', 'diagnostics', process.env.UNFOLDIT_PUBLIC === '1' ? 'absent.ts' : 'index.tsx');
// The self-test screens, the published test key and the sample vault are only in the self-test app.
const selftest = path.join(__dirname, 'src', 'selftest', process.env.UNFOLDIT_SELFTEST === '1' ? 'index.tsx' : 'absent.ts');
config.resolver.resolveRequest = (context, name, platform) =>
  name === '#diagnostics' ? { type: 'sourceFile', filePath: diagnostics } : name === '#selftest' ? { type: 'sourceFile', filePath: selftest } : context.resolveRequest(context, name, platform);
module.exports = config;
