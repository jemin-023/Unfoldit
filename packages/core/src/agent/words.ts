/** Which words a model may write itself. Every value has to stand in a slot, so that code writes it. */
import type { Fact } from './types.ts';

export const SLOT = /\{([a-z][a-z0-9.]*)\}/gi;
const word = (inside: string, flags = 'iu') => new RegExp(`(?<![\\p{L}\\p{M}])(?:${inside})(?![\\p{L}\\p{M}])`, flags);
const TENS = 'twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety', FEW = 'zero|one|two|three|four|five|six|seven|eight|nine|ten';
// Every Hindi number from 11 to 99 is a word of its own. Common second spellings are here too.
const HINDI = 'ग्यारह|बारह|तेरह|चौदह|पंद्रह|पन्द्रह|सोलह|सत्रह|सतरह|अठारह|अट्ठारह|उन्नीस|बीस|इक्कीस|बाईस|बाइस|तेईस|तेइस|चौबीस|पच्चीस|पचीस|छब्बीस|सत्ताईस|सत्ताइस|अट्ठाईस|अठ्ठाईस|अट्ठाइस|उनतीस|उन्तीस|तीस|इकतीस|इकत्तीस|बत्तीस|तैंतीस|तेंतीस|चौंतीस|चौतीस|पैंतीस|छत्तीस|सैंतीस|अड़तीस|उनतालीस|उनचालीस|चालीस|इकतालीस|बयालीस|तैंतालीस|तेतालीस|चौवालीस|चवालीस|पैंतालीस|छियालीस|सैंतालीस|अड़तालीस|उनचास|उनपचास|पचास|इक्यावन|बावन|तिरपन|तिरेपन|चौवन|चौपन|पचपन|छप्पन|सत्तावन|अट्ठावन|अठावन|उनसठ|साठ|इकसठ|बासठ|तिरसठ|तिरेसठ|चौंसठ|चौसठ|पैंसठ|छियासठ|सड़सठ|अड़सठ|उनहत्तर|सत्तर|इकहत्तर|बहत्तर|तिहत्तर|चौहत्तर|पचहत्तर|छिहत्तर|सतहत्तर|अठहत्तर|उनासी|उन्यासी|अस्सी|इक्यासी|बयासी|तिरासी|चौरासी|पचासी|छियासी|सत्तासी|सतासी|अट्ठासी|अठासी|नवासी|नब्बे|इक्यानवे|बानवे|तिरानवे|चौरानवे|पंचानवे|पचानवे|छियानवे|सत्तानवे|सतानवे|अट्ठानवे|अठानवे|निन्यानवे|सौ|हज़ार|हजार|लाख|करोड़|अरब|डेढ़|ढाई|आधा|आधी|आधे|दोगुना|दुगुना|दोगुनी|दर्जन';
const HINDI_FEW = 'शून्य|एक|दो|तीन|चार|पाँच|पांच|छह|छः|छ|सात|आठ|नौ|दस|साढ़े|सवा';
const UNIT = 'days?|weeks?|fortnights?|months?|years?|hours?|minutes?|percent|per\\s+cent|rupees?|rs|inr|paise|dollars?|pounds?|euros?';
const HINDI_UNIT = 'दिनों|दिन|दिवसों|दिवस|सप्ताहों|सप्ताह|हफ़्तों|हफ़्ते|हफ्तों|हफ्ते|हफ़्ता|हफ्ता|महीनों|महीने|महीना|माह|वर्षों|वर्ष|सालों|साल|घंटों|घंटे|घंटा|मिनटों|मिनट|रुपयों|रुपये|रुपए|रुपया|पैसे|प्रतिशत|फ़ीसदी|फीसदी';

const NUMBERS = [
  word(`eleven|twelve|(?:thir|four|fif|six|seven|eigh|nine)teen|(?:${TENS})(?:[\\s-](?:one|two|three|four|five|six|seven|eight|nine))?|hundred|thousand|lakh|lac|crore|million|billion|dozen|half|twice|double|triple`),
  // Small numbers count as values only before a unit, because "one of the pages" is ordinary speech.
  word(`(?:${FEW})(?:[\\s-]+(?!of\\b)[a-z]+)?[\\s-]+(?:${UNIT})`), word(`(?:rs\\.?|inr|rupees?)\\s+(?:${FEW})`),
  word(HINDI), word(`(?:${HINDI_FEW})(?:\\s+(?!(?:में|से|का|की|के)\\s)[\\p{L}\\p{M}]+)?\\s+(?:${HINDI_UNIT})`),
  // A day as an ordinal: "the fifth of March", "the eleventh".
  word(`(?:first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth)\\s+(?:of|day)|(?:eleven|twelf|(?:thir|four|fif|six|seven|eigh|nine)teen|twentie|thirtie)th|(?:twenty|thirty)[\\s-](?:first|second|third|fourth|fifth|sixth|seventh|eighth|ninth)`),
];
const DAYS = [
  word('mondays?|tuesdays?|wednesdays?|thursdays?|fridays?|saturdays?|sundays?|tomorrow|yesterday|midnight|january|february|april|june|july|august|september|october|november|december'),
  // "May" and "march" are also ordinary words, so only as a month after such a word.
  word('(?:of|in|by|until|till|before|after|on|since|from|next|last|this)\\s+(?:march|may)'),
  word('सोमवार|मंगलवार|बुधवार|गुरुवार|बृहस्पतिवार|शुक्रवार|शनिवार|रविवार|कल|परसों|जनवरी|फ़रवरी|फरवरी|मार्च|अप्रैल|मई|जून|जुलाई|अगस्त|सितंबर|सितम्बर|अक्टूबर|अक्तूबर|नवंबर|नवम्बर|दिसंबर|दिसम्बर'),
];
// Any name with a dot in it, not only well-known endings. "B.Tech" and "e.g." have one letter before a dot and are no addresses.
const ADDRESS = /https?:|www\.|(?<![\p{L}\p{N}])[\p{L}\p{N}-]{2,}\.[\p{L}]{2,}|(?<![\p{L}\p{N}])[a-z0-9-]+\.[a-z]{2,}(?:\/|(?<=\.(?:com|org|net|gov|edu|in|io|uk))(?![\p{L}\p{N}]))/u;
const MARKS = /[\p{N}\p{Sc}@<>%{}\\`[\]]/u;

/**
 * Null if the words carry no value of their own. `label`: the name of a value that code shows beside it, such as "June rent",
 * may hold a month or a day of the week.
 */
export function checkWords(text: string, facts: ReadonlyMap<string, Fact>, { label = false } = {}): string | null {
  let unknown = false;
  const prose = text.normalize('NFC').replace(SLOT, (_slot, id: string) => {
    unknown ||= !facts.has(id);
    return ' ';
  });
  if (unknown) return 'unknown-slot';
  return MARKS.test(prose) || ADDRESS.test(prose) || [...NUMBERS, ...(label ? [] : DAYS)].some((pattern) => pattern.test(prose)) ? 'unverified-value' : null;
}

/** Nobody is ever asked for one of these, whatever a paper made the model write. */
const SECRET = word('pass\\s?(?:word|code|phrase)|pin|otps?|cvv|upi|(?:card|account|aadhaar|aadhar|pan)\\s+(?:number|no|details)|verification\\s+code|one[\\s-]time|net\\s?banking|login|पासवर्ड|पिन|ओटीपी|सीवीवी|यूपीआई|खाता\\s+(?:नंबर|संख्या)|कार्ड\\s+(?:नंबर|संख्या)|आधार\\s+(?:नंबर|संख्या)');
export const asksForSecret = (text: string): boolean => SECRET.test(text.normalize('NFC'));
