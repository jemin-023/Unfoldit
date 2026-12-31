import type { AgentPaper } from './paper.ts';
import type { AgentDraft, AnswerPart, Fact, WebSource } from './types.ts';

const SLOT = /\{([a-z][a-z0-9.]*)\}/gi;
const NUMBER_WORD = /\b(?:eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand|lakh|crore|million|billion)\b|\b(?:zero|one|two|three|four|five|six|seven|eight|nine|ten)\s+(?:days?|weeks?|months?|years?|hours?|minutes?|percent|rupees?|dollars?)\b|(?:ग्यारह|बारह|तेरह|चौदह|पंद्रह|पन्द्रह|सोलह|सत्रह|अठारह|उन्नीस|बीस|तीस|चालीस|पचास|साठ|सत्तर|अस्सी|नब्बे|सौ|हज़ार|हजार|लाख|करोड़)(?![\p{L}\p{M}])|(?:एक|दो|तीन|चार|पाँच|पांच|छह|सात|आठ|नौ|दस)\s+(?:दिन|सप्ताह|माह|महीने|वर्ष|साल|रुपये|रुपए|प्रतिशत)(?![\p{L}\p{M}])/iu;

export function checkWords(text: string, facts: ReadonlyMap<string, Fact>): string | null {
  let unknown = false;
  const prose = text.replace(SLOT, (_slot, id: string) => {
    unknown ||= !facts.has(id);
    return '';
  });
  if (unknown) return 'unknown-slot';
  if (/[\p{N}\p{Sc}@<>%{}\\`\[\]]/u.test(prose) || /\b(?:https?:|www\.)|\b[\p{L}\p{N}-]+\.(?:com|org|net|gov|edu|in|io|uk)\b/iu.test(prose)
    || NUMBER_WORD.test(prose)) return 'unverified-value';
  return null;
}

const hindiUnits = new Map([
  ['days', 'दिन'], ['weeks', 'सप्ताह'], ['months', 'महीने'],
  ['years', 'साल'], ['hours', 'घंटे'], ['minutes', 'मिनट'],
]);

export function sayFact(fact: Fact, language: 'en' | 'hi'): string {
  const value = fact.value;
  if (value?.type === 'date') {
    const formatted = new Intl.DateTimeFormat(language === 'hi' ? 'hi-IN' : 'en-IN', {
      year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC',
    }).format(new Date(value.value + 'T00:00:00Z'));
    if (fact.doubts.includes('as-understood')) return formatted + (language === 'hi' ? ' (जैसा समझा गया)' : ' (as we understood it)');
    return fact.doubts.includes('assumed-year') ? formatted + (language === 'hi' ? ' (अनुमानित वर्ष)' : ' (assumed year)') : formatted;
  }
  if (value?.type === 'number') {
    const [whole, fraction] = value.value.split('.');
    const grouped = whole!.replace(/\B(?=(?:\d{2})*\d{3}$)/g, ',');
    const money = new Map([['rupees', '₹'], ['dollars', '$'], ['pounds', '£'], ['euros', '€']]);
    const sign = value.unit && money.get(value.unit);
    const digits = grouped + (fraction ? '.' + (sign ? fraction.padEnd(2, '0') : fraction) : sign ? '.00' : '');
    const unit = value.unit && language === 'hi' ? hindiUnits.get(value.unit) ?? value.unit : value.unit;
    return sign ? sign + digits : digits + (unit === 'percent' ? '%' : unit ? ' ' + unit : '');
  }
  return '“' + fact.raw + '”';
}

export type CandidateAnswer = AnswerPart & { evidence: string };

/** Bind a literal scalar only when its exact spelling and checked citation identify one fact. */
function bindLiterals(text: string, proof: readonly string[], facts: ReadonlyMap<string, Fact>, language: 'en' | 'hi') {
  const ids = new Set(proof);
  const spellings = new Map<string, string | null>();
  for (const fact of facts.values()) {
    if (fact.standing !== 'checked' || !(ids.has(fact.id) || fact.at.some((alias) => ids.has(alias)))) continue;
    const value = fact.value;
    if (value?.type !== 'number' && value?.type !== 'date') continue;
    const forms = [fact.raw, sayFact(fact, language)];
    if (value.type === 'number') {
      if (value.unit === 'rupees') forms.push('₹' + value.value, 'INR ' + value.value,
        value.value + ' रुपये', value.value + ' रुपए', value.value + ' rupees');
      else if (value.unit === null) forms.push(value.value);
    }
    for (const form of forms) {
      if (!form || form.length > 120 || !/\p{Nd}/u.test(form)) continue;
      const key = form.toLowerCase();
      spellings.set(key, spellings.has(key) && spellings.get(key) !== fact.id ? null : fact.id);
    }
  }
  const spell = [...spellings.keys()].filter((form) => spellings.get(form) !== null).sort((a, b) => b.length - a.length);
  if (!spell.length) return { text, proof };
  const escaped = spell.map((form) => form.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const pattern = new RegExp('\\{[a-z][a-z0-9.]*\\}|(?<![\\p{L}\\p{N}\\p{Sc}+−-])(?:' + escaped.join('|')
    + ')(?![\\p{L}\\p{N}]|[.,]\\d)', 'giu');
  const slotted = text.replace(pattern, (literal) => {
    if (literal.startsWith('{')) return literal;
    const id = spellings.get(literal.toLowerCase());
    if (!id) return literal;
    ids.add(id);
    return '{' + id + '}';
  });
  return { text: slotted, proof: [...ids] };
}

/** A sentence is only as good as the weakest page it rests on. */
function signOf(sources: readonly WebSource[], calculated: boolean): AnswerPart['sign'] {
  if (sources.some(({ trust }) => trust === 'other')) return 'website';
  if (sources.some(({ trust }) => trust === 'institution')) return 'institution';
  return sources.length ? 'official' : calculated ? 'worked-out' : 'paper';
}

/** A draft of the Writer. Values stand only in slots of checked facts, and code writes them out. */
export function checkDraft(proposal: unknown, facts: ReadonlyMap<string, Fact>, language: 'en' | 'hi'):
  { ok: true; draft: AgentDraft } | { ok: false; why: string } {
  const { subject, text } = (proposal ?? {}) as { subject?: unknown; text?: unknown };
  if (typeof subject !== 'string' || typeof text !== 'string' || !subject.trim() || !text.trim()
      || subject.length > 160 || text.length > 3_000) return { ok: false, why: 'shape' };
  const why = checkWords(subject, facts) ?? checkWords(text, facts);
  if (why) return { ok: false, why };
  for (const match of (subject + ' ' + text).matchAll(SLOT)) {
    if (facts.get(match[1]!)?.standing !== 'checked') return { ok: false, why: 'unverified-proof' };
  }
  const fill = (words: string) => words.replace(SLOT, (_slot, id: string) => sayFact(facts.get(id)!, language)).trim();
  return { ok: true, draft: { subject: fill(subject).replace(/\s+/g, ' '), text: fill(text) } };
}

export function checkAnswer(proposal: unknown, facts: ReadonlyMap<string, Fact>, paper: AgentPaper, language: 'en' | 'hi'):
  { ok: true; parts: CandidateAnswer[]; open: string[] } | { ok: false; why: string } {
  if (!proposal || typeof proposal !== 'object') return { ok: false, why: 'shape' };
  const { parts, open } = proposal as { parts?: unknown; open?: unknown };
  if (!Array.isArray(parts) || parts.length > 6 || !Array.isArray(open) || open.length > 6) return { ok: false, why: 'shape' };
  const lines = new Map(paper.rows.flatMap((row) => row.cells.filter((cell) => cell.mark === '').map((cell) => [cell.alias, cell.text])));
  const checked: CandidateAnswer[] = [];
  for (const part of parts) {
    if (!part || typeof part.text !== 'string' || !part.text.trim() || part.text.length > 500
        || !Array.isArray(part.proof) || part.proof.length === 0 || part.proof.length > 12
        || !part.proof.every((id: unknown) => typeof id === 'string')) return { ok: false, why: 'shape' };
    const bound = bindLiterals(part.text, part.proof, facts, language);
    if (checkWords(bound.text, facts)) return { ok: false, why: 'unverified-value' };
    for (const match of bound.text.matchAll(SLOT)) {
      if (!bound.proof.includes(match[1]!) || facts.get(match[1]!)?.standing !== 'checked') return { ok: false, why: 'unverified-proof' };
    }
    const evidence: string[] = [];
    const sources: WebSource[] = [];
    let calculated = false;
    const proof = new Set<string>();
    for (const id of bound.proof) {
      if (typeof id !== 'string') return { ok: false, why: 'shape' };
      const fact = facts.get(id);
      if (fact?.standing === 'checked' && fact.value !== null) {
        const source = fact.at.map((alias) => lines.get(alias)).filter((line) => line !== undefined);
        if (fact.from === 'paper' && source.length === 0) return { ok: false, why: 'unverified-proof' };
        evidence.push(...source, ...(fact.steps ?? []));
        if (fact.from === 'web' && fact.source) {
          evidence.push(`${fact.source.host} says: ${fact.raw}`);
          sources.push(fact.source);
        } else if (fact.from === 'user') evidence.push(`The person said: ${fact.raw} (${sayFact(fact, language)})`);
        else if (fact.from === 'clock') evidence.push(`Today is ${sayFact(fact, language)}`);
        fact.at.forEach((alias) => proof.add(alias));
        calculated ||= fact.from !== 'paper';
      } else if (lines.has(id)) {
        evidence.push(lines.get(id)!);
        proof.add(id);
      } else return { ok: false, why: 'unverified-proof' };
    }
    const text = bound.text.replace(SLOT, (_slot: string, id: string) => sayFact(facts.get(id)!, language));
    checked.push({
      text, proof: [...proof], sign: signOf(sources, calculated), evidence: [...new Set(evidence)].join('\n'),
      ...(sources.length ? { sources } : {}),
    });
  }
  const safeOpen = open.filter((text: unknown): text is string =>
    typeof text === 'string' && text.length <= 400 && !checkWords(text, facts) && !text.includes('{'));
  return { ok: true, parts: checked, open: safeOpen };
}
