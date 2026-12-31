/** The words of watching a web page. In a table of their own, because a build without a gateway never shows one of them. */
import type { Language } from './index.ts';

const WORDS = {
  goal: ['Get told when the official page changes', 'आधिकारिक पन्ना बदलने पर जानें'],
  title: ['Track changes', 'बदलाव पर नज़र'],
  intro: ['Pick the public web page this paper comes from. UnfoldIt reads it again by itself and shows you which lines changed.', 'वह सार्वजनिक वेब पन्ना चुनें जहाँ से यह कागज़ आया है। UnfoldIt उसे अपने आप फिर पढ़ता है और दिखाता है कि कौन सी पंक्तियाँ बदलीं।'],
  start: ['Find the page', 'पन्ना खोजें'], field: ['Search words, or the link of the page', 'खोज के शब्द, या पन्ने का लिंक'],
  sends: ['These words go through our server to Tavily, a search service. A link is opened by our server. Take out anything private first.', 'ये शब्द हमारे सर्वर से होकर Tavily नाम की खोज सेवा को जाते हैं। लिंक हमारा सर्वर खोलता है। पहले निजी बातें हटा दें।'],
  search: ['Search', 'खोजें'], openLink: ['Watch this link', 'इस लिंक पर नज़र रखें'], pick: ['Which page is it?', 'यह कौन सा पन्ना है?'],
  official: ['Government site', 'सरकारी साइट'], institution: ['Institution site', 'संस्था की साइट'], other: ['Other site', 'अन्य साइट'],
  none: ['No page found. Try other words, or paste the link.', 'कोई पन्ना नहीं मिला। दूसरे शब्द आज़माएँ या लिंक चिपकाएँ।'],
  words: ['Use words without e-mail addresses, phone numbers or long numbers. A link must start with https://', 'ऐसे शब्द लिखें जिनमें ईमेल, फ़ोन नंबर या लंबी संख्या न हो। लिंक https:// से शुरू होना चाहिए।'],
  pdf: ['That one is a PDF. Pick the web page that lists the notices instead.', 'यह PDF है। इसकी जगह वह वेब पन्ना चुनें जिस पर सूचनाओं की सूची है।'],
  unread: ['That page could not be read. Pick another one.', 'वह पन्ना पढ़ा नहीं जा सका। कोई दूसरा चुनें।'],
  offline: ['The service cannot be reached now. Try again later.', 'सेवा से अभी संपर्क नहीं हो पा रहा। बाद में फिर कोशिश करें।'],
  watching: ['Watching {host}', '{host} पर नज़र है'], checked: ['Last read on {date}', 'आखिरी बार {date} को पढ़ा गया'], failed: ['It could not be read on {date}. It is tried again.', '{date} को इसे पढ़ा नहीं जा सका। फिर कोशिश होगी।'],
  when: ['Read again when you open the app, at most every 6 hours. Not while the app is closed.', 'ऐप खोलने पर फिर पढ़ा जाता है, ज़्यादा से ज़्यादा हर 6 घंटे में। ऐप बंद रहने पर नहीं।'],
  cut: ['This page is long. Only its first part is watched.', 'यह पन्ना लंबा है। केवल इसके पहले हिस्से पर नज़र है।'],
  same: ['No change since {date}', '{date} से कोई बदलाव नहीं'], changed: ['This page changed', 'यह पन्ना बदल गया है'], seenOn: ['Seen on {date}', '{date} को देखा गया'],
  added: ['New on the page', 'पन्ने पर नया'], removed: ['No longer on the page', 'अब पन्ने पर नहीं'], more: ['and {count} more lines', 'और {count} पंक्तियाँ'],
  limit: ['Your saved paper stays as it is. Open the page to check what the change means for you.', 'आपका सेव किया कागज़ वैसा ही रहता है। बदलाव का आपके लिए क्या मतलब है, यह पन्ना खोलकर देखें।'],
  now: ['Check now', 'अभी जाँचें'], open: ['Open the page', 'पन्ना खोलें'], seen: ['I have seen it', 'मैंने देख लिया'], stop: ['Stop watching', 'नज़र रखना बंद करें'], cancel: ['Cancel', 'रद्द करें'],
  list: ['Web pages you watch', 'जिन वेब पन्नों पर नज़र है'],
} as const satisfies Record<string, readonly [string, string]>;
export type WatchWord = keyof typeof WORDS;
export const watchWords = (language: Language) => (key: WatchWord, values: Readonly<Record<string, string | number>> = {}) =>
  WORDS[key][language === 'hi' ? 1 : 0].replace(/\{(\w+)\}/g, (_, name: string) => String(values[name] ?? ''));
