const { getDefaultConfig } = require('expo/metro-config');
const path = require('node:path');

const config = getDefaultConfig(__dirname);
// Public builds get an empty stand-in, so the proof and export screens are not in them at all.
const diagnostics = path.join(__dirname, 'src', 'diagnostics', process.env.UNFOLDIT_PUBLIC === '1' ? 'absent.ts' : 'index.tsx');
config.resolver.resolveRequest = (context, name, platform) =>
  name === '#diagnostics' ? { type: 'sourceFile', filePath: diagnostics } : context.resolveRequest(context, name, platform);
module.exports = config;
