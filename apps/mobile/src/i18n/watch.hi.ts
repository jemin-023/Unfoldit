import type { watchEn } from './watch.en.ts';
export const watchHi: Record<keyof typeof watchEn, string> = {
  'watch.title': 'क्या इसके स्रोत पर नज़र रखी जा रही है?', 'watch.on': 'नज़र रखी जा रही है: {title}', 'watch.approximate': 'केवल नाम से मिलाया गया है, इसलिए यह दूसरा संस्करण हो सकता है।',
  'watch.state.checked': 'स्रोत जाँचा गया', 'watch.state.unable': 'स्रोत की जाँच नहीं हो पाई', 'watch.state.overdue': 'स्रोत पर कुछ बदला है। किसी व्यक्ति ने इसकी जाँच अभी पूरी नहीं की है', 'watch.state.stale': 'इस फ़ोन में स्रोतों की ताज़ा सूची नहीं है', 'watch.state.paused': 'इस स्रोत की जाँच अभी रुकी है', 'watch.state.unavailable': 'इस स्रोत की जाँच अब नहीं होती',
  'watch.lastGood': 'पिछली सफल जाँच: {date}।', 'watch.never': 'अभी तक कोई जाँच सफल नहीं हुई।', 'watch.failed': 'पिछली असफल कोशिश: {date}।', 'watch.next': 'अगली जाँच लगभग {date} को।',
  'watch.found': 'यह कागज़ इस स्रोत का उपयोग करता है: {title}', 'watch.probably': 'शायद यही स्रोत है, केवल नाम से मिलाया गया: {title}', 'watch.which': 'एक से ज़्यादा स्रोत मिलते हैं। कौन सा सही है?',
  'watch.start': 'इस स्रोत पर नज़र रखें', 'watch.startThis': 'नज़र रखें: {title}', 'watch.notThis': 'यह वाला नहीं', 'watch.stop': 'नज़र रखना बंद करें',
  'watch.none': 'निगरानी उपलब्ध नहीं है', 'watch.noneText': 'आपका कागज़ सहेजा हुआ है, लेकिन UnfoldIt इसके स्रोत की जाँच नहीं करता।', 'watch.noList': 'अभी तक जाँच नहीं हुई', 'watch.noListText': 'UnfoldIt जिन स्रोतों को जाँचता है, उनकी सूची पाने के लिए एक बार अपडेट जाँचें। यह सूची सबके लिए एक जैसी है।',
  'watch.when': 'इस फ़ोन को खबर केवल तब मिलती है जब आप UnfoldIt खोलकर “अपडेट जाँचें” दबाते हैं।', 'watch.sources': 'UnfoldIt जिन स्रोतों को जाँचता है', 'watch.sourcesText': 'बस यही सारे स्रोत हैं। किसी और जगह के कागज़ की जाँच नहीं होती।',
};
