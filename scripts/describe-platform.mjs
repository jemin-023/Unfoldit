// Google's installer writes package.xml. A platform unzipped by hand needs the same file, or Gradle cannot see it.
// node scripts/describe-platform.mjs <installed 36.1 package.xml> <sdk>/platforms/android-37.0
import { readFileSync, writeFileSync } from 'node:fs';
const [from, folder] = process.argv.slice(2);
const swap = (t, a, b) => { if (t.split(a).length !== 2) throw new Error(`Unexpected package.xml near ${a}`); return t.replace(a, b); };
const props = readFileSync(`${folder}/source.properties`, 'utf8');
if (!/ApiLevel=37\.0\b/.test(props) || !/Pkg\.Revision=2\b/.test(props) || !/ExtensionLevel=22\b/.test(props)) throw new Error('Not platform 37.0 revision 2');
let t = readFileSync(from, 'utf8');
t = swap(t, 'path="platforms;android-36.1"', 'path="platforms;android-37.0"');
t = swap(t, '<api-level>36.1</api-level>', '<api-level>37.0</api-level>');
t = swap(t, '<extension-level>20</extension-level>', '<extension-level>22</extension-level>');
t = swap(t, '<major>1</major>', '<major>2</major>');
t = swap(t, 'Android SDK Platform 36.1', 'Android SDK Platform 37.0');
writeFileSync(`${folder}/package.xml`, t);
