/** The words of Phase 12: a question to a paper, dates in order, the public status label, languages and Drive. Joined to the other words in index.ts. */
export const en12 = {
  'ask.title': 'Ask this paper', 'ask.text': 'UnfoldIt looks for the answer in this paper, on this phone. It shows the paper’s own words. Your question is not saved and not sent.', 'ask.label': 'Your question', 'ask.go': 'Look in the paper', 'ask.clear': 'Ask something else',
  'ask.how.found': 'Found in your document', 'ask.how.explained': 'Explained', 'ask.where': 'Page {number}, line {line}', 'ask.open': 'Show it on the page', 'ask.doubtful': 'A part of this was not read clearly. Compare it with the page.',
  'ask.more': 'Some parts of this paper could not be read, so there may be more.', 'ask.many': 'There may be more places. Ask with one more word.',
  'ask.notVerified': 'I couldn’t verify this in the pages I could read.', 'ask.notVerifiedText': 'Some parts could not be read or are missing. The answer may be there.', 'ask.openUnread': 'Show a part that was not read',
  'ask.notFound': 'I did not find this in the paper.', 'ask.notFoundText': 'Every line was read. The paper may use other words. Try the words it would use.',
  'ask.near': 'These parts use some of your words. They may not answer your question.', 'ask.empty': 'Write a question first.', 'ask.tooLong': 'This question is longer than 300 characters.', 'ask.noWords': 'Name what you want to know, for example “last date for the hostel fee”.',
  'ask.notDecision': 'This is what the paper says. It is not a decision about you.',

  'dates.title': 'Dates in order', 'dates.line': 'Line', 'dates.table': 'Table', 'dates.none': 'No date is known yet.', 'dates.when': 'Date', 'dates.what': 'What', 'dates.how': 'From today',
  'dates.today': 'Today', 'dates.in': 'in {days} days', 'dates.ago': '{days} days ago', 'dates.tomorrow': 'tomorrow', 'dates.yesterday': 'yesterday',
  'dates.paper': 'Date in the paper', 'dates.named': 'In the paper: {words}', 'dates.official': 'Official last date: {words}', 'dates.start': 'Latest day to start: {words} (estimate)', 'dates.own': 'Your own day: {words}',
  'dates.doubt': 'The weekday written beside it does not fit this date.', 'dates.unread': 'Dates that could not be read for certain: {count}. They are not in this list.', 'dates.counted': 'UnfoldIt only sorted these dates and counted the days.',

  'status.title': 'Public status', 'status.text': 'Anyone can see what is known about this public source. The label says nothing about you or your papers.', 'status.show': 'Show the public label', 'status.hide': 'Hide the label', 'status.all': 'all of it',
  'status.standing.no-change-known': 'No later change is known', 'status.standing.changed': 'Changed after this version', 'status.standing.newer-edition': 'A newer edition is out. This one stays true for its own time.', 'status.standing.withdrawn': 'Withdrawn by its publisher', 'status.standing.unknown-version': 'This version is not known',
  'status.version': 'Version: {version}', 'status.firstVersion': 'as first seen by UnfoldIt', 'status.changedOn': 'Changed on {date}. It affects: {groups}.', 'status.until': 'This is valid until {date}. After that, check for updates again.', 'status.incomplete': 'A part of the history is missing here, so a change may not be shown.',
  'status.byUs': 'This label is made by UnfoldIt. The publisher of the source has not confirmed it.', 'status.code': 'QR code with the public address', 'status.share': 'Share the link', 'status.stale': 'The list on this phone is out of date. Check for updates before you share this.',

  'lang.works': 'What works in which language', 'lang.yes': 'Yes', 'lang.no': 'Not yet', 'lang.partly': 'Partly', 'lang.draft': 'Draft. No speaker has checked these words.', 'lang.draftText': 'What is not translated yet is shown in English.',
  'lang.do.words': 'Words of the app', 'lang.do.scan': 'Read a photo or scan', 'lang.do.typed': 'Read typed lines', 'lang.do.ask': 'Ask a paper', 'lang.do.explain': 'Explain a paper', 'lang.do.listen': 'Listen', 'lang.do.status': 'Public status page',

  'drive.title': 'Google Drive', 'drive.text': 'UnfoldIt can open only the files you pick. It never sees the rest of your Drive.', 'drive.connect': 'Pick files from Drive', 'drive.disconnect': 'Disconnect Drive', 'drive.look': 'Look for changes',
  'drive.again': 'Google asks you to sign in again. Your saved papers stay on this phone.', 'drive.wide': 'Google offered more access than UnfoldIt needs. It was given back.', 'drive.later': 'Drive could not be reached. Nothing was changed.', 'drive.off': 'Drive is disconnected. UnfoldIt can no longer open files there. Papers you already saved stay on this phone.', 'drive.offPartly': 'Drive is disconnected on this phone, but Google could not be told. Remove UnfoldIt in your Google account too.',
  'drive.state.same': 'No change', 'drive.state.changed': 'Changed in Drive', 'drive.state.renamed': 'It has another name now. Is it still the right file?', 'drive.state.gone': 'It was deleted or is no longer shared with you', 'drive.state.trashed': 'It is in the bin', 'drive.state.no-access': 'You may no longer download it', 'drive.state.unknown': 'Not checked',
} as const;
export type Key12 = keyof typeof en12;
export const hi12: Record<Key12, string> = {
  'ask.title': 'इस कागज़ से पूछें', 'ask.text': 'UnfoldIt जवाब इसी कागज़ में, इसी फ़ोन पर ढूँढता है। वह कागज़ के अपने शब्द दिखाता है। आपका सवाल न सेव होता है, न कहीं भेजा जाता है।', 'ask.label': 'आपका सवाल', 'ask.go': 'कागज़ में देखें', 'ask.clear': 'कुछ और पूछें',
  'ask.how.found': 'आपके दस्तावेज़ में मिला', 'ask.how.explained': 'समझाया गया', 'ask.where': 'पन्ना {number}, पंक्ति {line}', 'ask.open': 'पन्ने पर दिखाएँ', 'ask.doubtful': 'इसका एक हिस्सा साफ़ नहीं पढ़ा गया। इसे पन्ने से मिलाएँ।',
  'ask.more': 'इस कागज़ के कुछ हिस्से पढ़े नहीं जा सके, इसलिए और भी कुछ हो सकता है।', 'ask.many': 'और भी जगहें हो सकती हैं। एक शब्द और जोड़कर पूछें।',
  'ask.notVerified': 'जो पन्ने मैं पढ़ पाया, उनमें इसकी पुष्टि नहीं हो सकी।', 'ask.notVerifiedText': 'कुछ हिस्से पढ़े नहीं जा सके या मौजूद नहीं हैं। जवाब वहाँ हो सकता है।', 'ask.openUnread': 'बिना पढ़ा हिस्सा दिखाएँ',
  'ask.notFound': 'यह मुझे कागज़ में नहीं मिला।', 'ask.notFoundText': 'हर पंक्ति पढ़ी गई है। हो सकता है कि कागज़ में दूसरे शब्द हों। वे शब्द आज़माएँ जो कागज़ में होंगे।',
  'ask.near': 'इन हिस्सों में आपके कुछ शब्द हैं। हो सकता है कि ये आपके सवाल का जवाब न हों।', 'ask.empty': 'पहले एक सवाल लिखें।', 'ask.tooLong': 'यह सवाल 300 अक्षरों से लंबा है।', 'ask.noWords': 'बताएँ कि आप क्या जानना चाहते हैं, जैसे “छात्रावास शुल्क की अंतिम तारीख”।',
  'ask.notDecision': 'यह वह है जो कागज़ कहता है। यह आपके बारे में कोई फ़ैसला नहीं है।',

  'dates.title': 'तारीखें क्रम से', 'dates.line': 'रेखा', 'dates.table': 'तालिका', 'dates.none': 'अभी कोई तारीख पता नहीं है।', 'dates.when': 'तारीख', 'dates.what': 'क्या', 'dates.how': 'आज से',
  'dates.today': 'आज', 'dates.in': '{days} दिन बाद', 'dates.ago': '{days} दिन पहले', 'dates.tomorrow': 'आने वाला कल', 'dates.yesterday': 'बीता हुआ कल',
  'dates.paper': 'कागज़ में लिखी तारीख', 'dates.named': 'कागज़ में: {words}', 'dates.official': 'आधिकारिक अंतिम तारीख: {words}', 'dates.start': 'शुरू करने का आखिरी दिन: {words} (अनुमान)', 'dates.own': 'आपका अपना दिन: {words}',
  'dates.doubt': 'इसके साथ लिखा वार इस तारीख से मेल नहीं खाता।', 'dates.unread': 'जो तारीखें पक्के तौर पर नहीं पढ़ी जा सकीं: {count}। वे इस सूची में नहीं हैं।', 'dates.counted': 'UnfoldIt ने केवल इन तारीखों को क्रम में रखा और दिन गिने।',

  'status.title': 'सार्वजनिक स्थिति', 'status.text': 'इस सार्वजनिक स्रोत के बारे में जो पता है, उसे कोई भी देख सकता है। यह लेबल आपके या आपके कागज़ों के बारे में कुछ नहीं बताता।', 'status.show': 'सार्वजनिक लेबल दिखाएँ', 'status.hide': 'लेबल छिपाएँ', 'status.all': 'सब कुछ',
  'status.standing.no-change-known': 'बाद के किसी बदलाव का पता नहीं है', 'status.standing.changed': 'इस संस्करण के बाद बदलाव हुआ', 'status.standing.newer-edition': 'नया संस्करण आ गया है। यह वाला अपने समय के लिए सही रहता है।', 'status.standing.withdrawn': 'प्रकाशक ने इसे वापस ले लिया', 'status.standing.unknown-version': 'इस संस्करण का पता नहीं है',
  'status.version': 'संस्करण: {version}', 'status.firstVersion': 'जैसा UnfoldIt ने पहली बार देखा', 'status.changedOn': '{date} को बदला गया। इन पर असर है: {groups}।', 'status.until': 'यह {date} तक मान्य है। उसके बाद फिर से अपडेट जाँचें।', 'status.incomplete': 'यहाँ इतिहास का एक हिस्सा नहीं है, इसलिए हो सकता है कि कोई बदलाव न दिखे।',
  'status.byUs': 'यह लेबल UnfoldIt ने बनाया है। स्रोत के प्रकाशक ने इसकी पुष्टि नहीं की है।', 'status.code': 'सार्वजनिक पते वाला QR कोड', 'status.share': 'लिंक साझा करें', 'status.stale': 'इस फ़ोन की सूची पुरानी है। इसे साझा करने से पहले अपडेट जाँचें।',

  'lang.works': 'किस भाषा में क्या काम करता है', 'lang.yes': 'हाँ', 'lang.no': 'अभी नहीं', 'lang.partly': 'कुछ हद तक', 'lang.draft': 'मसौदा। इन शब्दों को इस भाषा के किसी जानकार ने नहीं जाँचा है।', 'lang.draftText': 'जिसका अनुवाद अभी नहीं हुआ, वह अंग्रेज़ी में दिखता है।',
  'lang.do.words': 'ऐप के शब्द', 'lang.do.scan': 'फ़ोटो या स्कैन पढ़ना', 'lang.do.typed': 'टाइप की हुई पंक्तियाँ पढ़ना', 'lang.do.ask': 'कागज़ से पूछना', 'lang.do.explain': 'कागज़ समझाना', 'lang.do.listen': 'सुनना', 'lang.do.status': 'सार्वजनिक स्थिति का पन्ना',

  'drive.title': 'Google Drive', 'drive.text': 'UnfoldIt केवल वे फ़ाइलें खोल सकता है जिन्हें आप चुनते हैं। वह आपकी बाकी Drive कभी नहीं देखता।', 'drive.connect': 'Drive से फ़ाइलें चुनें', 'drive.disconnect': 'Drive को अलग करें', 'drive.look': 'बदलाव देखें',
  'drive.again': 'Google आपसे फिर से साइन इन करने को कहता है। आपके सेव किए कागज़ इस फ़ोन पर रहते हैं।', 'drive.wide': 'Google ने UnfoldIt की ज़रूरत से ज़्यादा अनुमति दी। वह लौटा दी गई।', 'drive.later': 'Drive तक पहुँचा नहीं जा सका। कुछ नहीं बदला।', 'drive.off': 'Drive अलग कर दी गई है। UnfoldIt अब वहाँ की फ़ाइलें नहीं खोल सकता। जो कागज़ आप सेव कर चुके हैं, वे इस फ़ोन पर रहते हैं।', 'drive.offPartly': 'इस फ़ोन पर Drive अलग कर दी गई है, लेकिन Google को बताया नहीं जा सका। अपने Google खाते में भी UnfoldIt को हटाएँ।',
  'drive.state.same': 'कोई बदलाव नहीं', 'drive.state.changed': 'Drive में बदली गई', 'drive.state.renamed': 'अब इसका नाम दूसरा है। क्या यह अब भी सही फ़ाइल है?', 'drive.state.gone': 'इसे मिटा दिया गया या अब आपके साथ साझा नहीं है', 'drive.state.trashed': 'यह बिन में है', 'drive.state.no-access': 'अब आप इसे डाउनलोड नहीं कर सकते', 'drive.state.unknown': 'जाँची नहीं गई',
};
