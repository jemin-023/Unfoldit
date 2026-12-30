import type { watchEn } from './watch.en.ts';
export const watchHi: Record<keyof typeof watchEn, string> = {
  'watch.title': 'क्या इसके स्रोत पर नज़र रखी जा रही है?', 'watch.on': 'नज़र रखी जा रही है: {title}', 'watch.approximate': 'केवल नाम से मिलाया गया है, इसलिए यह दूसरा संस्करण हो सकता है।',
  'watch.state.checked': 'स्रोत जाँचा गया', 'watch.state.unable': 'स्रोत की जाँच नहीं हो पाई', 'watch.state.overdue': 'स्रोत पर कुछ बदला है। किसी व्यक्ति ने इसकी जाँच अभी पूरी नहीं की है', 'watch.state.stale': 'इस फ़ोन में स्रोतों की ताज़ा सूची नहीं है', 'watch.state.paused': 'इस स्रोत की जाँच अभी रुकी है', 'watch.state.unavailable': 'इस स्रोत की जाँच अब नहीं होती',
  'watch.lastGood': 'पिछली सफल जाँच: {date}।', 'watch.never': 'अभी तक कोई जाँच सफल नहीं हुई।', 'watch.failed': 'पिछली असफल कोशिश: {date}।', 'watch.next': 'अगली जाँच लगभग {date} को।',
  'watch.found': 'यह कागज़ इस स्रोत का उपयोग करता है: {title}', 'watch.probably': 'शायद यही स्रोत है, केवल नाम से मिलाया गया: {title}', 'watch.which': 'एक से ज़्यादा स्रोत मिलते हैं। कौन सा सही है?',
  'watch.start': 'इस स्रोत पर नज़र रखें', 'watch.startThis': 'नज़र रखें: {title}', 'watch.notThis': 'यह वाला नहीं', 'watch.stop': 'नज़र रखना बंद करें',
  'watch.about': 'मुझे इनके बारे में बताएँ', 'watch.corrections': 'इस संस्करण के सुधार', 'watch.releases': 'नए संस्करण', 'watch.oneKind': 'दोनों में से एक चालू रहता है। कोई खबर न चाहिए तो “नज़र रखना बंद करें” दबाएँ।', 'watch.quiet': 'सुधार इस कागज़ तक फिर भी पहुँचते हैं, लेकिन बिना सूचना के।',
  'watch.pause': 'रोकें', 'watch.paused': 'आपने इसे रोका है। जब तक आप इसे फिर से शुरू नहीं करते, आपका कागज़ इस स्रोत के नए अपडेट से नहीं मिलाया जाता।', 'watch.waiting': 'इंतज़ार में अपडेट: {count}।', 'watch.catchUp': 'फिर शुरू करें और छूटे अपडेट भी लें', 'watch.fromNow': 'अब से आगे के लिए शुरू करें', 'watch.skipped': 'आपने छोड़े हुए अपडेट: {count}, {date} तक। यह कागज़ उनसे नहीं मिलाया गया।',
  'watch.none': 'निगरानी उपलब्ध नहीं है', 'watch.noneText': 'आपका कागज़ सहेजा हुआ है, लेकिन UnfoldIt इसके स्रोत की जाँच नहीं करता।', 'watch.noList': 'अभी तक जाँच नहीं हुई', 'watch.noListText': 'UnfoldIt जिन स्रोतों को जाँचता है, उनकी सूची पाने के लिए एक बार अपडेट जाँचें। यह सूची सबके लिए एक जैसी है।',
  'watch.sources': 'UnfoldIt जिन स्रोतों को जाँचता है', 'watch.sourcesText': 'बस यही सारे स्रोत हैं। किसी और जगह के कागज़ की जाँच नहीं होती।',
};
