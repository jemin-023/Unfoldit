/** The words of the AI card. They are in a table of their own, because a build without an AI address never shows one of them. */
import type { AnswerPart, FieldKind, StopReason, SumResult, TraceRow } from '@unfoldit/core';
import type { Language } from './index.ts';

export const agentEn = {
  title: 'Ask AI about this paper', offer: 'AI can read this paper and answer questions about it. Nothing is sent before you say yes.',
  question: 'Your question (you can also ask later)', preview: 'See what will be sent',
  consent: 'Let AI read this paper? This text, and what you ask about it, goes through UnfoldIt’s server to Sarvam AI in order to answer you. Our server does not keep it. Phone numbers, e-mails and long numbers are already replaced. Names and addresses are not: tap a line to hide it.',
  yes: 'Read it', yesPublic: 'This paper is public. Read it', publicHint: 'Choose this only if the paper and your questions hold nothing private.', no: 'Keep it on this phone',
  hide: 'Hide this line', hidden: 'Hidden. Show it', back: 'Previous lines', next: 'More lines', sentAs: 'It is sent as:',
  asked: 'Your question and the text you allowed go to Sarvam AI through our server.', ask: 'Ask', another: 'Ask something',
  reading: 'Reading the paper…', answering: 'Working on it…', stop: 'Stop', goOn: 'Go on', open: 'Show the line', openPage: 'Open the page', readOn: 'read on {date}',
  says: 'What AI found on this paper', kind: 'Kind of paper: {kind}', doubtful: 'Not certain. Compare it with the page.', unread: 'Some parts of this paper could not be read.',
  noFacts: 'No amount or date was found.', unconfirmed: 'What I couldn’t confirm', changeText: 'Change what is sent',
  asks: 'AI has a question', skip: 'Skip', yourAnswer: 'Your answer', send: 'Answer', why: 'Why this is asked: {why}',
  search: 'UnfoldIt will search the web for these words. It may word them a little differently. They go to Tavily, a search service.', searchYes: 'Search for this', searchNo: 'Do not search',
  oneSite: 'Only one website says this.', step: 'A reminder is proposed', stepText: '{words}, on {date}', stepBefore: 'Reminder {days} days before', understood: 'Is this the day you meant?', stepFrom: 'The day comes from: {label}',
  stepSave: 'Save this step', stepSaved: 'Saved in the plan', draft: 'A draft for you', draftText: 'Nothing has left this phone. You choose the app and send it there yourself.', share: 'Share the draft',
  warning: 'Read by AI. Check it before you act.', edited: 'This paper was changed. Ask again.',
  settings: 'AI reading', settingsText: 'What AI may read. Whatever you choose here, no paper is sent before you have seen its text and said yes.',
  modeAsk: 'Ask me for each paper', modePublic: 'Only public papers', modeOff: 'Off', code: 'Access code, if you were given one', codeSave: 'Save the code', codeSaved: 'Saved',
  sends: 'Besides the checks for updates and a backup, AI reading uses the network. It sends only the text you saw and allowed, and your questions about it. A picture of a page, your voice or an answer to be read aloud goes to Sarvam AI only when you tap for it.',
} as const;
export type AgentKey = keyof typeof agentEn;
export const agentHi: Record<AgentKey, string> = {
  title: 'इस कागज़ के बारे में AI से पूछें', offer: 'AI यह कागज़ पढ़कर इसके बारे में सवालों के जवाब दे सकता है। आपकी हाँ से पहले कुछ नहीं भेजा जाता।',
  question: 'आपका सवाल (बाद में भी पूछ सकते हैं)', preview: 'देखें कि क्या भेजा जाएगा',
  consent: 'क्या AI यह कागज़ पढ़े? जवाब देने के लिए यह पाठ और इसके बारे में आपके सवाल UnfoldIt के सर्वर से होकर Sarvam AI को जाते हैं। हमारा सर्वर इन्हें नहीं रखता। फ़ोन नंबर, ईमेल और लंबी संख्याएँ पहले ही बदल दी गई हैं। नाम और पते नहीं बदले गए: किसी पंक्ति को छिपाने के लिए उसे दबाएँ।',
  yes: 'पढ़ने दें', yesPublic: 'यह कागज़ सार्वजनिक है। पढ़ने दें', publicHint: 'इसे तभी चुनें जब कागज़ और आपके सवालों में कुछ भी निजी न हो।', no: 'इसी फ़ोन पर रखें',
  hide: 'इस पंक्ति को छिपाएँ', hidden: 'छिपी है। दिखाएँ', back: 'पिछली पंक्तियाँ', next: 'और पंक्तियाँ', sentAs: 'यह इस रूप में भेजा जाता है:',
  asked: 'आपका सवाल और जिस पाठ की आपने अनुमति दी, वे हमारे सर्वर से होकर Sarvam AI को जाते हैं।', ask: 'पूछें', another: 'कुछ पूछें',
  reading: 'कागज़ पढ़ा जा रहा है…', answering: 'काम चल रहा है…', stop: 'रोकें', goOn: 'आगे बढ़ें', open: 'पंक्ति दिखाएँ', openPage: 'पन्ना खोलें', readOn: '{date} को पढ़ा गया',
  says: 'AI को इस कागज़ पर क्या मिला', kind: 'कागज़ का प्रकार: {kind}', doubtful: 'पक्का नहीं है। इसे पन्ने से मिलाएँ।', unread: 'इस कागज़ के कुछ हिस्से पढ़े नहीं जा सके।',
  noFacts: 'कोई राशि या तारीख नहीं मिली।', unconfirmed: 'जिसकी पुष्टि नहीं हो सकी', changeText: 'भेजा जाने वाला पाठ बदलें',
  asks: 'AI का एक सवाल है', skip: 'छोड़ें', yourAnswer: 'आपका जवाब', send: 'जवाब दें', why: 'यह क्यों पूछा जा रहा है: {why}',
  search: 'UnfoldIt इन शब्दों को वेब पर खोजेगा। शब्द थोड़े बदल सकते हैं। ये Tavily नाम की खोज सेवा को जाते हैं।', searchYes: 'यह खोजें', searchNo: 'न खोजें',
  oneSite: 'केवल एक वेबसाइट यह कहती है।', step: 'एक याद दिलाने का सुझाव', stepText: '{words}, {date} को', stepBefore: '{days} दिन पहले याद दिलाएँ', understood: 'क्या आपका मतलब इसी दिन से था?', stepFrom: 'तारीख यहाँ से है: {label}',
  stepSave: 'यह कदम सेव करें', stepSaved: 'योजना में सेव हो गया', draft: 'आपके लिए एक मसौदा', draftText: 'इस फ़ोन से कुछ बाहर नहीं गया है। ऐप आप चुनते हैं और भेजते भी आप ही हैं।', share: 'मसौदा साझा करें',
  warning: 'AI ने पढ़ा है। कुछ करने से पहले जाँच लें।', edited: 'यह कागज़ बदल गया है। फिर से पूछें।',
  settings: 'AI से पढ़ना', settingsText: 'AI क्या पढ़ सकता है। आप यहाँ जो भी चुनें, कोई कागज़ तब तक नहीं भेजा जाता जब तक आपने उसका पाठ देखकर हाँ न कही हो।',
  modeAsk: 'हर कागज़ के लिए मुझसे पूछें', modePublic: 'केवल सार्वजनिक कागज़', modeOff: 'बंद', code: 'एक्सेस कोड, अगर आपको दिया गया हो', codeSave: 'कोड सेव करें', codeSaved: 'सेव हो गया',
  sends: 'अपडेट की जाँच और बैकअप के अलावा AI से पढ़ना नेटवर्क का उपयोग करता है। वह केवल वही पाठ भेजता है जिसे आपने देखकर अनुमति दी, और उसके बारे में आपके सवाल। पन्ने की तस्वीर, आपकी आवाज़ या सुनाने के लिए जवाब Sarvam AI को तभी जाता है जब आप उसके लिए दबाते हैं।',
};

type Both = readonly [en: string, hi: string];
/** Why a run ended without a full answer. The basic reading of the phone always stays. */
export const STOPS: Record<StopReason, Both> = {
  offline: ['No connection. The basic reading works without one. You can go on when you are online.', 'कनेक्शन नहीं है। साधारण पढ़ाई बिना कनेक्शन के चलती है। ऑनलाइन होने पर आगे बढ़ें।'],
  busy: ['The AI service is busy. Try again in a minute.', 'AI सेवा अभी व्यस्त है। एक मिनट बाद फिर कोशिश करें।'],
  'used-up': ['AI reading is used up for today. The basic reading goes on.', 'आज के लिए AI से पढ़ना पूरा हो चुका है। साधारण पढ़ाई चलती रहेगी।'],
  'public-only': ['This AI service reads only papers that you call public. Nothing was sent. If nothing in this paper is private, tap “Change what is sent” and then “This paper is public. Read it”.', 'यह AI सेवा केवल वे कागज़ पढ़ती है जिन्हें आप सार्वजनिक बताते हैं। कुछ नहीं भेजा गया। अगर इस कागज़ में कुछ भी निजी नहीं है, तो “भेजा जाने वाला पाठ बदलें” और फिर “यह कागज़ सार्वजनिक है। पढ़ने दें” दबाएँ।'],
  off: ['AI is not set up, or it does not take this paper. The basic reading goes on.', 'AI चालू नहीं है, या यह कागज़ नहीं लेता। साधारण पढ़ाई चलती रहेगी।'],
  code: ['This AI service needs an access code. You can enter it in Settings.', 'इस AI सेवा के लिए एक्सेस कोड चाहिए। इसे सेटिंग में लिख सकते हैं।'],
  update: ['Please update UnfoldIt to use AI.', 'AI का उपयोग करने के लिए UnfoldIt को अपडेट करें।'],
  unclear: ['The AI service gave no clear answer. Try again.', 'AI सेवा से साफ़ जवाब नहीं मिला। फिर कोशिश करें।'],
  turns: ['This question took too many steps, so it was ended. Try a shorter question.', 'इस सवाल में बहुत अधिक कदम लगे, इसलिए इसे रोक दिया गया। छोटा सवाल पूछें।'],
  time: ['This took too long, so it was ended.', 'इसमें बहुत समय लगा, इसलिए इसे रोक दिया गया।'],
  money: ['The limit for one question was reached.', 'एक सवाल की सीमा पूरी हो गई।'],
  'same-call': ['The AI went in circles, so it was ended. Try other words.', 'AI एक ही जगह अटक गया, इसलिए इसे रोक दिया गया। दूसरे शब्दों में पूछें।'],
  'bad-output': ['The AI gave an answer that could not be checked, so it is not shown.', 'AI के जवाब की जाँच नहीं हो सकी, इसलिए वह नहीं दिखाया गया।'],
  cancelled: ['Stopped.', 'रोक दिया गया।'], edited: [agentEn.edited, agentHi.edited],
  permission: ['The permission was taken back.', 'अनुमति वापस ले ली गई।'],
};
export const SIGNS: Record<AnswerPart['sign'], Both> = {
  paper: ['On your paper', 'आपके कागज़ पर'], 'worked-out': ['Worked out', 'हिसाब करके निकाला'], official: ['From an official page', 'एक सरकारी पन्ने से'],
  institution: ['From an institution’s page', 'एक संस्था के पन्ने से'], website: ['From another website', 'किसी और वेबसाइट से'],
};
export const SUMS: Record<Exclude<SumResult, 'unknown'>, Both> = {
  holds: ['The sum adds up: {printed}.', 'जोड़ सही है: {printed}।'], differs: ['The parts come to {found}, the paper says {printed}.', 'हिस्सों का जोड़ {found} है, कागज़ पर {printed} लिखा है।'],
  'maybe-differs': ['I think this does not add up: {found} against {printed}. Please check these lines.', 'लगता है यह जोड़ सही नहीं है: {found} और {printed}। कृपया ये पंक्तियाँ जाँचें।'],
};
export const KINDS: Record<FieldKind, Both> = {
  money: ['Amount', 'राशि'], number: ['Number', 'संख्या'], percent: ['Percentage', 'प्रतिशत'], date: ['Date', 'तारीख'], time: ['Time', 'समय'], duration: ['Length of time', 'अवधि'], identifier: ['Number or code', 'संख्या या कोड'], name: ['Name', 'नाम'], text: ['Text', 'पाठ'],
};
/** What really happened, one line for each step. A refusal says why, and one that this table does not know is left out. */
export const TRACE: Record<string, Both> = {
  'read:records': ['Used {lines} lines of the paper', 'कागज़ की {lines} पंक्तियाँ देखीं'], 'read:direct-source-answer': ['Found it on the paper', 'कागज़ पर मिल गया'], 'calculate:calculated': ['Worked it out', 'हिसाब किया'],
  'search:searched': ['Searched the web: {words}', 'वेब पर खोजा: {words}'], 'page:opened': ['Opened a page of {host}', '{host} का एक पन्ना खोला'],
  'page:pdf': ['A result of {host} is a PDF. Open it and add it as a paper', '{host} का एक नतीजा PDF है। उसे खोलकर कागज़ की तरह जोड़ें'], 'page:unread': ['A page of {host} could not be read', '{host} का एक पन्ना पढ़ा नहीं जा सका'],
  'ask:asked': ['Asked you', 'आपसे पूछा'], 'write:drafted': ['Wrote a draft', 'मसौदा लिखा'], 'write:step': ['Proposed a step', 'एक कदम सुझाया'],
  'refused:search-not-allowed': ['You did not allow the search', 'आपने खोज की अनुमति नहीं दी'], 'refused:nothing-found': ['Nothing was found', 'कुछ नहीं मिला'],
  'refused:private-words': ['A search with words of your paper was refused', 'आपके कागज़ के शब्दों वाली खोज रोक दी गई'], 'refused:date-not-certain': ['A step was refused, its date is not certain', 'एक कदम रोका गया, उसकी तारीख पक्की नहीं है'],
  'refused:secret': ['A question for a password or a code was refused', 'पासवर्ड या कोड माँगने वाला सवाल रोक दिया गया'],
  'refused:date-passed': ['A step was refused, its day is over', 'एक कदम रोका गया, उसका दिन बीत चुका है'],
};

const fill = (text: string, values: Readonly<Record<string, string | number>>) => text.replace(/\{(\w+)\}/g, (_, name: string) => {
  if (!Object.hasOwn(values, name)) throw new Error(`a sentence needs ${name}`);
  return String(values[name]);
});
export const agentLocale = (language: Language): 'en' | 'hi' => language === 'hi' ? 'hi' : 'en';
/** Gujarati has no words of its own here yet and shows English, as the rest of the app does. */
export function agentWords(language: Language) {
  const at = agentLocale(language) === 'hi' ? 1 : 0, table = at ? agentHi : agentEn;
  return {
    w: (key: AgentKey, values: Readonly<Record<string, string | number>> = {}) => fill(table[key], values),
    pick: (both: Both, values: Readonly<Record<string, string | number>> = {}) => fill(both[at], values),
    trace: (row: TraceRow) => { const both = TRACE[`${row.kind}:${row.key}`]; return both ? fill(both[at], row.params) : null; },
  };
}
