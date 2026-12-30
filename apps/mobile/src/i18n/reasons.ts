/**
 * The linker gives its reasons as English sentences, and its files are frozen. Here each sentence is recognised by its form and said in Hindi.
 * Words taken from a source or from the user's text stay as they are. A sentence that is not recognised is never guessed at.
 */
import type { Language } from './index.ts';

/** {a}, {b}, {c} stand for words or numbers that are carried over unchanged. */
export const REASONS: readonly (readonly [english: string, hindi: string])[] = [
  // linker.ts
  ['This language is not supported yet.', 'यह भाषा अभी नहीं पढ़ी जा सकती।'],
  ['The number stands alone. It does not say what it measures or for whom.', 'यह संख्या अकेली है। यह नहीं बताती कि क्या मापा गया, या किसके लिए।'],
  ['The number is in these sources, but the text does not say which group it is about.', 'यह संख्या इन स्रोतों में है, पर लेख यह नहीं बताता कि यह किस समूह के बारे में है।'],
  ['It is not clear which figure this rests on.', 'यह साफ़ नहीं है कि यह किस आँकड़े पर टिका है।'],
  ['This limit is your own. It is not compared with a figure from these sources.', 'यह सीमा आपकी अपनी है। इसकी तुलना इन स्रोतों के किसी आँकड़े से नहीं है।'],
  ['It points to a source that is not one of these.', 'यह ऐसे स्रोत की ओर इशारा करता है जो इनमें से नहीं है।'],
  ['It is described as your own figure.', 'इसे आपका अपना आँकड़ा बताया गया है।'],
  ['Its subject is not in these sources.', 'इसका विषय इन स्रोतों में नहीं है।'],
  ['No source is named for this figure.', 'इस आँकड़े के लिए कोई स्रोत नहीं बताया गया है।'],
  ['The words around it may be about something else.', 'इसके आसपास के शब्द किसी और बात के बारे में हो सकते हैं।'],
  ['No source is named here, and another source has a figure that fits as well.', 'यहाँ कोई स्रोत नहीं बताया गया है, और एक दूसरे स्रोत में भी मेल खाता आँकड़ा है।'],
  ['It is not clear which of the named sources this figure comes from.', 'यह साफ़ नहीं है कि यह आँकड़ा बताए गए स्रोतों में से किसका है।'],
  ['One of the sources named here is not one of these.', 'यहाँ बताए गए स्रोतों में से एक इनमें नहीं है।'],
  ['It may be your own figure.', 'यह आपका अपना आँकड़ा हो सकता है।'],
  ['The sentence does not simply report the figure.', 'यह वाक्य आँकड़े को सीधे-सीधे नहीं बताता।'],
  ['Several editions of this source exist, and the text does not say which.', 'इस स्रोत के कई संस्करण हैं, और लेख यह नहीं बताता कि कौन सा।'],
  ['This source has no figure like it.', 'इस स्रोत में ऐसा कोई आँकड़ा नहीं है।'],
  ['More than one figure in this source fits.', 'इस स्रोत के एक से ज़्यादा आँकड़े मेल खाते हैं।'],
  ['The citation names the source.', 'संदर्भ में स्रोत का नाम है।'],
  ['It fits one source this draft names elsewhere, and no other.', 'यह उस एक स्रोत से मेल खाता है जिसका नाम लेख में कहीं और है, और किसी दूसरे से नहीं।'],
  ['It carries on from the source named just before.', 'यह ठीक पहले बताए गए स्रोत से आगे की बात है।'],
  ['The text names the source.', 'लेख में स्रोत का नाम है।'],
  ['Measure and group match: {a}, {b}.', 'माप और समूह मेल खाते हैं: {a}, {b}।'],
  ['The figure it rests on is not from these sources.', 'जिस आँकड़े पर यह टिका है, वह इन स्रोतों का नहीं है।'],
  ['The figure it rests on is not linked yet.', 'जिस आँकड़े पर यह टिका है, वह अभी जुड़ा नहीं है।'],
  ['The text does not say which side of the limit the figure is on.', 'लेख यह नहीं बताता कि आँकड़ा सीमा के किस तरफ़ है।'],
  ['The comparison does not hold for the linked figure.', 'जुड़े हुए आँकड़े पर यह तुलना सही नहीं बैठती।'],
  ['It rests on “{a}”, which is linked.', 'यह “{a}” पर टिका है, जो जुड़ा हुआ है।'],
  ['The limit itself is yours.', 'सीमा आपकी अपनी है।'],
  ['You confirmed this link.', 'आपने इस लिंक की पुष्टि की।'],
  ['You said this source is not yours. It is offered again only if the source changes.', 'आपने कहा कि यह स्रोत आपका नहीं है। यह तभी फिर पूछा जाएगा जब स्रोत बदले।'],
  ['The unit is different.', 'इकाई अलग है।'],
  ['The unit is missing.', 'इकाई नहीं लिखी है।'],
  ['It measures something else.', 'यह कुछ और मापता है।'],
  ['The text does not say clearly what is measured.', 'लेख साफ़ नहीं बताता कि क्या मापा गया।'],
  ['The text is about {a}.', 'लेख इनके बारे में है: {a}।'],
  ['The text does not say which group this is about.', 'लेख यह नहीं बताता कि यह किस समूह के बारे में है।'],
  ['More than one group is named beside this figure.', 'इस आँकड़े के पास एक से ज़्यादा समूहों के नाम हैं।'],
  ['The text says {a}, and this source covers {b}.', 'लेख {a} कहता है, और यह स्रोत {b} के बारे में है।'],
  ['This figure is about {a}.', 'यह आँकड़ा {a} के बारे में है।'],
  ['More than one year is named beside this figure.', 'इस आँकड़े के पास एक से ज़्यादा साल लिखे हैं।'],
  ['The month is different.', 'महीना अलग है।'],
  ['It is a share of {a}, and this source counts {b}.', 'यह इसका हिस्सा है: {a}। यह स्रोत इसे गिनता है: {b}।'],
  ['It is counted over a different stretch of time.', 'यह अलग समय-अवधि पर गिना गया है।'],
  ['The text describes another way of collecting data.', 'लेख में आँकड़े जुटाने का दूसरा तरीका बताया गया है।'],
  ['“{a}” may mean it measures something else.', '“{a}” का मतलब हो सकता है कि यह कुछ और मापता है।'],
  ['“{a}” may mean another group or place.', '“{a}” का मतलब कोई दूसरा समूह या जगह हो सकता है।'],
  ['The source figure does not support this wording.', 'स्रोत का आँकड़ा इन शब्दों का समर्थन नहीं करता।'],
  // practice-12
  ['No source figure is identified for this limit.', 'इस सीमा के लिए स्रोत का कोई आँकड़ा पहचाना नहीं गया।'],
  ['The comparison does not hold for the source figure.', 'स्रोत के आँकड़े पर यह तुलना सही नहीं बैठती।'],
  ['The comparison is qualified or negated.', 'इस तुलना में कोई शर्त या इनकार है, इसलिए यह सीधी तुलना नहीं है।'],
  ['The comparison is separated from the figure by a possible change of subject.', 'तुलना और आँकड़े के बीच शायद विषय बदल गया है।'],
  ['The later figure is not directly attached to this comparison.', 'बाद का आँकड़ा इस तुलना से सीधे नहीं जुड़ा है।'],
  ['The majority may refer to the figure that follows.', 'यह बहुमत शायद आगे आने वाले आँकड़े के बारे में है।'],
  ['The sentence refers to several sources or methods.', 'यह वाक्य कई स्रोतों या तरीकों की बात करता है।'],
  ['The text gives a limit without clearly identifying the measured figure.', 'लेख एक सीमा बताता है, पर यह साफ़ नहीं बताता कि कौन सा आँकड़ा मापा गया।'],
  ['The source now says {a}. An earlier edition said {b}.', 'स्रोत अब {a} कहता है। पहले के संस्करण में {b} था।'],
  ['The source says {a}.', 'स्रोत {a} कहता है।'],
  // draft.ts, always after "Read as"
  ['Read as a difference, not a share.', 'इसे अंतर के रूप में पढ़ा गया, हिस्से के रूप में नहीं।'],
  ['Read as the number could not be read exactly.', 'संख्या ठीक-ठीक पढ़ी नहीं जा सकी।'],
  ['Read as it says more or less than this number.', 'यह इस संख्या से ज़्यादा या कम की बात करता है।'],
  ['Read as a change, not a level.', 'इसे बदलाव के रूप में पढ़ा गया, स्तर के रूप में नहीं।'],
  ['Read as part of a range.', 'इसे एक दायरे के हिस्से के रूप में पढ़ा गया।'],
  ['Read as a lower limit.', 'इसे निचली सीमा के रूप में पढ़ा गया।'],
  ['Read as "most" can be loose wording.', '“most” ढीले ढंग से कहा गया हो सकता है।'],
  ['Read as a rough share.', 'इसे मोटे अनुमान के रूप में पढ़ा गया।'],
  ['Read as a comparison with a limit that is not repeated here.', 'इसे ऐसी सीमा से तुलना के रूप में पढ़ा गया जो यहाँ दोहराई नहीं गई है।'],
  ['Read as a comparison in words, without a figure.', 'इसे शब्दों में की गई तुलना के रूप में पढ़ा गया, बिना आँकड़े के।'],
  // link-choices.ts
  ['You reset this link. Only you can link it again.', 'आपने यह लिंक रीसेट किया। इसे केवल आप ही फिर जोड़ सकते हैं।'],
  ['You have not confirmed a figure for this.', 'आपने इसके लिए किसी आँकड़े की पुष्टि नहीं की है।'],
  // patch.ts
  ['It already uses the corrected figure.', 'इसमें पहले से सुधरा हुआ आँकड़ा है।'],
  ['You changed the words around this figure. Say again whether it is still this one.', 'आपने इस आँकड़े के आसपास के शब्द बदले हैं। फिर बताएँ कि क्या यह वही आँकड़ा है।'],
  ['This passage looks like another one, and the text around them changed. Say which figure it is.', 'यह अंश किसी दूसरे अंश जैसा है, और उनके आसपास का लेख बदल गया है। बताएँ कि यह कौन सा आँकड़ा है।'],
  ['The earlier and the corrected edition point to different figures here.', 'यहाँ पुराना और सुधरा हुआ संस्करण अलग-अलग आँकड़ों की ओर इशारा करते हैं।'],
  // supplied.ts
  ['A source you added has this figure in a sentence like it. Say whether it is this one.', 'आपके जोड़े एक स्रोत में यह आँकड़ा ऐसे ही वाक्य में है। बताएँ कि क्या यह वही है।'],
  ['The newer version of your source gives another figure.', 'आपके स्रोत का नया संस्करण दूसरा आँकड़ा देता है।'],
  ['The newer version of your source no longer says this, and nothing else supports it.', 'आपके स्रोत का नया संस्करण अब यह नहीं कहता, और कोई दूसरा इसका समर्थन नहीं करता।'],
  ['You removed this source, and nothing else supports this.', 'आपने यह स्रोत हटा दिया, और कोई दूसरा इसका समर्थन नहीं करता।'],
  // propagate.ts
  ['This may be the figure that changed. Say what it measures and for whom.', 'हो सकता है यही आँकड़ा बदला हो। बताएँ कि यह क्या मापता है और किसके लिए।'],
  ['You said this source is not yours.', 'आपने कहा कि यह स्रोत आपका नहीं है।'],
  ['It is not linked to this source.', 'यह इस स्रोत से जुड़ा नहीं है।'],
  ['It uses another figure from this source, and that figure did not change.', 'यह इस स्रोत का दूसरा आँकड़ा इस्तेमाल करता है, और वह नहीं बदला।'],
  ['It rests on another source.', 'यह दूसरे स्रोत पर टिका है।'],
  ['It quotes what the earlier edition said. The words, the edition and its reference stay.', 'यह बताता है कि पहले के संस्करण में क्या लिखा था। शब्द, संस्करण और उसका संदर्भ वैसे ही रहेंगे।'],
  ['Only the look of the source changed.', 'केवल स्रोत का रूप बदला है।'],
  ['One source was withdrawn. Another one still supports the wording.', 'एक स्रोत वापस ले लिया गया। दूसरा अब भी इन शब्दों का समर्थन करता है।'],
  ['The source was withdrawn and nothing else supports this.', 'स्रोत वापस ले लिया गया और अब कोई दूसरा इसका समर्थन नहीं करता।'],
  ['A newer figure is out, but this one is still right for its own period.', 'नया आँकड़ा आ गया है, पर यह अपनी अवधि के लिए अब भी सही है।'],
  ['The text says this is current. A figure for {a} is out: {b}.', 'लेख इसे मौजूदा बताता है। {a} का आँकड़ा आ गया है: {b}।'],
  ['Do not call this a rise or a fall. Nobody has checked if both were measured the same way.', 'इसे बढ़त या गिरावट न कहें। किसी ने नहीं जाँचा कि दोनों को एक ही तरीके से मापा गया था या नहीं।'],
  ['Do not call this a rise or a fall. {a}', 'इसे बढ़त या गिरावट न कहें। {a}'],
  ['It rests on several figures together, and one of them changed.', 'यह कई आँकड़ों पर एक साथ टिका है, और उनमें से एक बदल गया।'],
  ['The former figure is documented by the correction notice. The earlier edition itself is not archived.', 'पुराना आँकड़ा सुधार की सूचना में दर्ज है। पहले का संस्करण खुद सहेजा हुआ नहीं है।'],
  ['You declined this change. The source now supports “{a}”, and your text says “{b}”.', 'आपने यह बदलाव नहीं माना। स्रोत अब “{a}” का समर्थन करता है, और आपके लेख में “{b}” है।'],
  ['The wording is still right with the corrected figure.', 'सुधारे गए आँकड़े के साथ भी ये शब्द सही हैं।'],
  ['The wording no longer fits the corrected figure. It needs your own words.', 'ये शब्द सुधारे गए आँकड़े से मेल नहीं खाते। यहाँ आपके अपने शब्द चाहिए।'],
  ['The corrected figure is on the other side of your limit. The limit itself is yours and stays.', 'सुधारा गया आँकड़ा आपकी सीमा के दूसरी तरफ़ है। सीमा आपकी अपनी है और वैसी ही रहेगी।'],
  ['The number in the text could not be read exactly.', 'लेख की संख्या ठीक-ठीक पढ़ी नहीं जा सकी।'],
  ['The figure is the same. Only its evidence is newer.', 'आँकड़ा वही है। केवल उसका सबूत नया है।'],
  ['One source changed and another still supports the old figure. They now disagree.', 'एक स्रोत बदल गया और दूसरा अब भी पुराने आँकड़े का समर्थन करता है। अब दोनों मेल नहीं खाते।'],
  ['The source corrected this figure.', 'स्रोत ने यह आँकड़ा सुधारा है।'],
  ['These statements depend on each other in a circle, so none can be checked.', 'ये कथन घूम-फिरकर एक-दूसरे पर टिके हैं, इसलिए किसी की जाँच नहीं हो सकती।'],
];

const rules = REASONS.map(([english, hindi]) => ({ hindi, form: new RegExp(`^${english.split(/\{\w\}/).map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('([\\s\\S]+?)')}$`), names: [...english.matchAll(/\{(\w)\}/g)].map((m) => m[1]!) }));
/** Null when the sentence is not known. The screen then says so and shows the original. */
export function sayReason(language: Language, reason: string): string | null {
  // Two reasons for one place stand on lines of their own. If one is not known, neither is said alone.
  if (reason.includes('\n')) { const parts = reason.split('\n').map((r) => sayReason(language, r)); return parts.some((p) => p === null) ? null : parts.join(' '); }
  for (const r of rules) {
    const m = r.form.exec(reason);
    if (m) return language !== 'hi' ? reason : r.hindi.replace(/\{(\w)\}/g, (_, n: string) => m[r.names.indexOf(n) + 1]!);
  }
  return null;
}
