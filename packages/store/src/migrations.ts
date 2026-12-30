/** Numbered steps. Each one is a single transaction, so an interrupted step leaves the version before it, still working. */
import { StoreError, type Db } from './db.ts';
import { TOKENIZER } from './search.ts';

export type Step = readonly string[];

export async function migrate(db: Db, steps: readonly Step[]): Promise<void> {
  const version = async (d: Db) => Number((await d.all<{ user_version: number }>('PRAGMA user_version'))[0]?.user_version ?? 0);
  // A database from a newer app may hold things this one would damage.
  if ((await version(db)) > steps.length) throw new StoreError('newer-database');
  for (let v = await version(db); v < steps.length; v++) {
    await db.transaction(async (tx) => {
      for (const sql of steps[v]!) await tx.exec(sql);
      await tx.exec(`PRAGMA user_version = ${v + 1}`);
    });
  }
}

const STATES = "('known','absent','unread','unavailable','disputed','inapplicable')";

/**
 * Phase 5: a paper that was photographed or shared is a case with `form = 'document'`, one `document` row per page version.
 * Only ADD COLUMN and new tables. A rebuilt table would lose its child rows to the cascade, and a new `kind` would need a rebuild.
 * It is a step of its own, so that it can move behind other phases' steps without a change.
 */
export const DOCUMENT_STEP: Step = [
  "ALTER TABLE case_ ADD COLUMN form TEXT NOT NULL DEFAULT 'text' CHECK (form IN ('text','document'))",
  // A file belongs to exactly one thing: a draft that is still being made, or a saved case.
  `CREATE TABLE stored_file (
    id TEXT PRIMARY KEY, case_id TEXT REFERENCES case_(id) ON DELETE CASCADE, staging_id TEXT REFERENCES staging(id) ON DELETE CASCADE,
    kind TEXT NOT NULL CHECK (kind IN ('original','page')), mime TEXT NOT NULL, bytes INTEGER, sha256 TEXT, page_id TEXT,
    state TEXT NOT NULL CHECK (state IN ('writing','ready')), created_at TEXT NOT NULL,
    CHECK ((case_id IS NULL) <> (staging_id IS NULL)), CHECK (state = 'writing' OR (bytes IS NOT NULL AND sha256 IS NOT NULL))) STRICT`,
  'CREATE INDEX stored_file_case ON stored_file(case_id)',
  'CREATE INDEX stored_file_staging ON stored_file(staging_id)',
  // Files that must be wiped from the disk. A row is added by the trigger whenever a file row goes, by any path, so no path can forget one.
  'CREATE TABLE file_removal (id TEXT PRIMARY KEY, asked_at TEXT NOT NULL) STRICT',
  "CREATE TRIGGER stored_file_removed AFTER DELETE ON stored_file BEGIN INSERT OR IGNORE INTO file_removal (id, asked_at) VALUES (old.id, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')); END",
  // A page version. `page_id` lasts as long as the page, `id` is new for each version. Position belongs to the version.
  'ALTER TABLE document ADD COLUMN page_id TEXT',
  'ALTER TABLE document ADD COLUMN reading INTEGER',
  'ALTER TABLE document ADD COLUMN transform TEXT',
  'ALTER TABLE document ADD COLUMN file_id TEXT REFERENCES stored_file(id) ON DELETE SET NULL',
  // Which page of that file, so that a kept PDF can be drawn again.
  'ALTER TABLE document ADD COLUMN file_page INTEGER NOT NULL DEFAULT 1 CHECK (file_page >= 1)',
  'ALTER TABLE document ADD COLUMN detail TEXT',
  // A version that only moved holds no lines of its own. Its words and claims are those of the version it names, the first one that held them.
  // No ON DELETE action: the version that is shown must never be deleted along with the one that holds the words. A whole case still goes at once.
  'ALTER TABLE document ADD COLUMN content_of TEXT REFERENCES document(id)',
  'CREATE INDEX document_page ON document(case_id, page_id)',
  'ALTER TABLE document_line ADD COLUMN line_id TEXT',
  "ALTER TABLE document_line ADD COLUMN source TEXT NOT NULL DEFAULT 'page' CHECK (source IN ('page','user'))",
  'ALTER TABLE document_line ADD COLUMN detail TEXT',
  // What was found on a page, with every part in its own state. `*_body` holds the value and its evidence, and only a known field has one.
  `CREATE TABLE read_claim (
    id TEXT NOT NULL, document_id TEXT NOT NULL REFERENCES document(id) ON DELETE CASCADE, occurrence INTEGER NOT NULL, kind TEXT NOT NULL, raw TEXT NOT NULL,
    value_state TEXT NOT NULL CHECK (value_state IN ${STATES}), value_body TEXT, label_state TEXT NOT NULL CHECK (label_state IN ${STATES}), label_body TEXT,
    group_state TEXT NOT NULL CHECK (group_state IN ${STATES}), group_body TEXT, period_state TEXT NOT NULL CHECK (period_state IN ${STATES}), period_body TEXT,
    doubts TEXT NOT NULL, source TEXT NOT NULL, lines TEXT NOT NULL, block TEXT NOT NULL, box TEXT NOT NULL,
    PRIMARY KEY (document_id, id),
    CHECK ((value_state = 'known') = (value_body IS NOT NULL)), CHECK ((label_state = 'known') = (label_body IS NOT NULL)),
    CHECK ((group_state = 'known') = (group_body IS NOT NULL)), CHECK ((period_state = 'known') = (period_body IS NOT NULL))) STRICT`,
  // Pages of a draft, one at a time. A page names its file and its page in it, and 40 pages may come from one PDF; no cascade, so a file never takes a page with it. `generation` of the draft goes up whenever work that is still running would give a wrong answer.
  'ALTER TABLE staging ADD COLUMN generation INTEGER NOT NULL DEFAULT 1',
  `CREATE TABLE staged_page (
    staging_id TEXT NOT NULL REFERENCES staging(id) ON DELETE CASCADE, page_id TEXT NOT NULL, position INTEGER NOT NULL, reading INTEGER NOT NULL, transform TEXT NOT NULL,
    file_id TEXT REFERENCES stored_file(id), file_page INTEGER NOT NULL DEFAULT 1 CHECK (file_page >= 1),
    state TEXT NOT NULL CHECK (state IN ('waiting','read','problem')), raw TEXT, failed INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (staging_id, page_id)) STRICT`,
];

/** Phase 7: which public source a saved paper is watched against. It is the user's choice, so it is private and goes with the case. A stopped one stays, so that a "not this one" is not asked again. */
export const WATCH_STEP: Step = [
  `CREATE TABLE watch (
    case_id TEXT NOT NULL REFERENCES case_(id) ON DELETE CASCADE, source_id TEXT NOT NULL, coverage TEXT NOT NULL CHECK (coverage IN ('exact','approximate')),
    chosen_at TEXT NOT NULL, stopped_at TEXT, PRIMARY KEY (case_id, source_id)) STRICT`,
];

/** Phase 6, renumbered: it comes after the pages of Phase 5 and the watches of Phase 7, which are on phones already. `document.file_id` names a picture of a page, so an Office file has its own column. */
export const OFFICE_STEP: Step = [
  // Phase 6. The original file, exactly as it was given. It is never changed; a changed copy is only ever written outside.
  `CREATE TABLE file (
    id TEXT PRIMARY KEY, case_id TEXT NOT NULL REFERENCES case_(id) ON DELETE CASCADE, name TEXT NOT NULL, format TEXT NOT NULL CHECK (format IN ('docx','xlsx','pptx')),
    bytes BLOB NOT NULL, sha256 TEXT NOT NULL, created_at TEXT NOT NULL, CHECK (length(bytes) BETWEEN 1 AND 10485760)) STRICT`,
  "CREATE TRIGGER file_is_fixed BEFORE UPDATE ON file BEGIN SELECT RAISE(ABORT, 'an original never changes'); END",
  'ALTER TABLE document ADD COLUMN office_file_id TEXT REFERENCES file(id)', 'ALTER TABLE document ADD COLUMN unread TEXT',
  // A comparison of two texts. The kind of the case stays 'text', so an older table needs no rebuilding.
  "ALTER TABLE case_ ADD COLUMN pair TEXT CHECK (pair IN ('promise','invoice','checklist'))",
  // Sources that the user added, for one case each. A newer version is added beside the older one.
  'CREATE TABLE supplied_source (id TEXT PRIMARY KEY, case_id TEXT NOT NULL REFERENCES case_(id) ON DELETE CASCADE, title TEXT NOT NULL, removed INTEGER) STRICT',
  `CREATE TABLE supplied_version (
    source_id TEXT NOT NULL REFERENCES supplied_source(id) ON DELETE CASCADE, number INTEGER NOT NULL CHECK (number >= 1), revision INTEGER NOT NULL,
    file_id TEXT REFERENCES file(id), text TEXT NOT NULL, added_on TEXT NOT NULL, PRIMARY KEY (source_id, number)) STRICT`,
];

/** Phase 8: what a watch should tell about, what the user skipped while it was paused, what they have not seen yet, and how far all cases were looked at. */
/** The user read that updates of this list, up to this number, were missed. */
export const GAP_STEP: Step = [
  `CREATE TABLE gap_read (
    case_id TEXT NOT NULL, source_id TEXT NOT NULL, bundle TEXT NOT NULL, to_seq INTEGER NOT NULL, at TEXT NOT NULL,
    PRIMARY KEY (case_id, source_id, bundle), FOREIGN KEY (case_id, source_id) REFERENCES watch(case_id, source_id) ON DELETE CASCADE) STRICT`,
];
export const ALERT_STEP: Step = [
  'ALTER TABLE watch ADD COLUMN corrections INTEGER NOT NULL DEFAULT 1 CHECK (corrections IN (0,1))', 'ALTER TABLE watch ADD COLUMN releases INTEGER NOT NULL DEFAULT 0 CHECK (releases IN (0,1))', 'ALTER TABLE watch ADD COLUMN paused_at TEXT',
  'CREATE TABLE skipped_event (case_id TEXT NOT NULL REFERENCES case_(id) ON DELETE CASCADE, event_id TEXT NOT NULL, at TEXT NOT NULL, PRIMARY KEY (case_id, event_id)) STRICT',
  'CREATE TABLE alert (case_id TEXT NOT NULL REFERENCES case_(id) ON DELETE CASCADE, event_id TEXT NOT NULL, revision INTEGER NOT NULL, made_at TEXT NOT NULL, seen_at TEXT, PRIMARY KEY (case_id, event_id)) STRICT',
  'CREATE TABLE evaluated (bundle TEXT PRIMARY KEY, seq INTEGER NOT NULL, at TEXT NOT NULL) STRICT',
];

/** Phase 9: the plan of a case. Dates that a source gives are in `spec`; the user's own day is beside it. */
export const PLAN_STEP: Step = [
  `CREATE TABLE plan_step (
    case_id TEXT NOT NULL REFERENCES case_(id) ON DELETE CASCADE, id TEXT NOT NULL, position INTEGER NOT NULL, spec TEXT NOT NULL,
    state TEXT NOT NULL CHECK (state IN ('open','done','stopped','wrong-date','source-gone')), target TEXT, moved_from TEXT, done_by TEXT, updated_at TEXT NOT NULL,
    PRIMARY KEY (case_id, id)) STRICT`,
  'CREATE TABLE plan_fact (case_id TEXT NOT NULL REFERENCES case_(id) ON DELETE CASCADE, name TEXT NOT NULL, date TEXT NOT NULL, PRIMARY KEY (case_id, name)) STRICT',
  'CREATE TABLE plan_goal (case_id TEXT PRIMARY KEY REFERENCES case_(id) ON DELETE CASCADE, achieved_at TEXT NOT NULL) STRICT',
];

/** Phase 9: drafts given to the user's own apps, and the replies the user added. */
export const HANDOFF_STEP: Step = [
  `CREATE TABLE handoff (
    id TEXT PRIMARY KEY, approval_id TEXT NOT NULL UNIQUE REFERENCES approval(id) ON DELETE CASCADE, case_id TEXT NOT NULL REFERENCES case_(id) ON DELETE CASCADE,
    subject TEXT NOT NULL, action TEXT NOT NULL CHECK (action IN ('ask-office','follow-up')), channel TEXT NOT NULL CHECK (channel IN ('email','dialler')),
    reference TEXT NOT NULL, evidence TEXT NOT NULL, created_at TEXT NOT NULL, user_said TEXT CHECK (user_said IN ('sent','not-sent')), said_at TEXT) STRICT`,
  // Until the user has said what happened, the same question cannot be handed over again.
  'CREATE UNIQUE INDEX one_unanswered ON handoff(case_id, subject) WHERE user_said IS NULL',
  `CREATE TABLE reply (
    id TEXT PRIMARY KEY, case_id TEXT NOT NULL REFERENCES case_(id) ON DELETE CASCADE, handoff_id TEXT NOT NULL REFERENCES handoff(id) ON DELETE CASCADE,
    text TEXT NOT NULL, label TEXT NOT NULL CHECK (label IN ('answered','partial','evasive','unrelated','returned','rejected')), added_at TEXT NOT NULL) STRICT`,
];

/** Phase 10: what a backup held, what a restored case still lacks, and which deletions the server was told. */
export const BACKUP_STEP: Step = [
  // The text of a case that came from an index-only backup. `sha256` is that of the whole text, or empty when it cannot be given again.
  `CREATE TABLE missing_text (
    id TEXT PRIMARY KEY, case_id TEXT NOT NULL REFERENCES case_(id) ON DELETE CASCADE, place TEXT NOT NULL CHECK (place IN ('document','source')), sha256 TEXT NOT NULL) STRICT`,
  // The backup is from `cutoff`. Whether something was sent after it is asked once.
  'CREATE TABLE restored_note (case_id TEXT PRIMARY KEY REFERENCES case_(id) ON DELETE CASCADE, cutoff TEXT NOT NULL, said_at TEXT) STRICT',
  // The content of each case when this phone and the backup last agreed, here and there. It shows who changed a case since: this phone, another one, or both.
  'CREATE TABLE backup_base (case_id TEXT PRIMARY KEY REFERENCES case_(id) ON DELETE CASCADE, here TEXT NOT NULL, there TEXT NOT NULL) STRICT',
  'ALTER TABLE deletion ADD COLUMN told_at TEXT',
];

/** Everything of the user's. */
export const VAULT_STEPS: readonly Step[] = [[
  'CREATE TABLE setting (name TEXT PRIMARY KEY, value TEXT NOT NULL) STRICT',
  `CREATE TABLE case_ (
    id TEXT PRIMARY KEY, kind TEXT NOT NULL CHECK (kind IN ('du','ons','text')), goal TEXT NOT NULL CHECK (goal IN ('explain','check')),
    title TEXT NOT NULL, revision INTEGER NOT NULL, attention INTEGER NOT NULL CHECK (attention IN (0,1)), pinned INTEGER NOT NULL DEFAULT 0 CHECK (pinned IN (0,1)),
    created_at TEXT NOT NULL, updated_at TEXT NOT NULL) STRICT`,
  `CREATE TABLE case_revision (
    case_id TEXT NOT NULL REFERENCES case_(id) ON DELETE CASCADE, revision INTEGER NOT NULL CHECK (revision >= 1),
    change TEXT NOT NULL, created_at TEXT NOT NULL, PRIMARY KEY (case_id, revision)) STRICT`,
  // A document belongs to the revisions from `since` until the one before `until`.
  `CREATE TABLE document (
    id TEXT PRIMARY KEY, case_id TEXT NOT NULL REFERENCES case_(id) ON DELETE CASCADE, position INTEGER NOT NULL,
    kind TEXT NOT NULL CHECK (kind IN ('notice','text')), source_id TEXT, source_digest TEXT, title TEXT NOT NULL,
    since INTEGER NOT NULL, until INTEGER,
    FOREIGN KEY (case_id, since) REFERENCES case_revision(case_id, revision)) STRICT`,
  'CREATE INDEX document_case ON document(case_id)',
  // An unread line has no text at all. That is a state, not an empty line.
  `CREATE TABLE document_line (
    document_id TEXT NOT NULL REFERENCES document(id) ON DELETE CASCADE, line INTEGER NOT NULL,
    state TEXT NOT NULL CHECK (state IN ('read','unread')), text TEXT, box TEXT,
    PRIMARY KEY (document_id, line), CHECK ((state = 'read') = (text IS NOT NULL))) STRICT`,
  `CREATE TABLE fact (
    case_id TEXT NOT NULL, revision INTEGER NOT NULL, name TEXT NOT NULL,
    state TEXT NOT NULL CHECK (state IN ${STATES}), type TEXT CHECK (type IN ('number','date','boolean','text')), value TEXT,
    standing TEXT NOT NULL CHECK (standing IN ('actual','hypothetical')), source TEXT NOT NULL,
    PRIMARY KEY (case_id, revision, name), CHECK ((state = 'known') = (value IS NOT NULL)), CHECK ((value IS NULL) = (type IS NULL)),
    FOREIGN KEY (case_id, revision) REFERENCES case_revision(case_id, revision) ON DELETE CASCADE) STRICT`,
  // What was shown, kept as it was shown.
  `CREATE TABLE evaluation (
    case_id TEXT NOT NULL, revision INTEGER NOT NULL, checked_on TEXT NOT NULL, rules_version TEXT NOT NULL, source_versions TEXT NOT NULL,
    status TEXT NOT NULL, result TEXT NOT NULL, PRIMARY KEY (case_id, revision),
    FOREIGN KEY (case_id, revision) REFERENCES case_revision(case_id, revision) ON DELETE CASCADE) STRICT`,
  // One place in one document. The place is part of the identity, so the same words elsewhere are another use.
  `CREATE TABLE statement_use (
    id TEXT PRIMARY KEY, document_id TEXT NOT NULL REFERENCES document(id) ON DELETE CASCADE,
    start INTEGER NOT NULL, end INTEGER NOT NULL CHECK (end > start), operation TEXT NOT NULL, words TEXT NOT NULL, statement TEXT NOT NULL,
    UNIQUE (document_id, start, end, operation)) STRICT`,
  // The link as it stands now.
  `CREATE TABLE use_link (
    use_id TEXT PRIMARY KEY REFERENCES statement_use(id) ON DELETE CASCADE,
    status TEXT NOT NULL CHECK (status IN ('automatic','confirmed','rejected','not-sure','no-link')), link TEXT NOT NULL) STRICT`,
  // Every decision ever made. Rows are only added.
  `CREATE TABLE link_decision (
    seq INTEGER PRIMARY KEY AUTOINCREMENT, use_id TEXT NOT NULL REFERENCES statement_use(id) ON DELETE CASCADE,
    revision INTEGER NOT NULL, choice TEXT NOT NULL CHECK (choice IN ('confirm','reject','reset')),
    claim_id TEXT, evidence_version_id TEXT, created_at TEXT NOT NULL,
    CHECK ((choice = 'reset') = (claim_id IS NULL)), CHECK ((claim_id IS NULL) = (evidence_version_id IS NULL))) STRICT`,
  'CREATE INDEX link_decision_use ON link_decision(use_id, seq)',
  `CREATE TABLE question_asked (
    seq INTEGER PRIMARY KEY AUTOINCREMENT, case_id TEXT NOT NULL REFERENCES case_(id) ON DELETE CASCADE,
    revision INTEGER NOT NULL, fact TEXT NOT NULL, reply TEXT NOT NULL CHECK (reply IN ('answered','dont-know')), created_at TEXT NOT NULL) STRICT`,
  'CREATE TABLE staging (id TEXT PRIMARY KEY, payload TEXT NOT NULL, created_at INTEGER NOT NULL, expires_at INTEGER NOT NULL) STRICT',
  'CREATE TABLE deletion (id TEXT PRIMARY KEY, deleted_at TEXT NOT NULL) STRICT',
  // Ready for later phases. No screen uses these yet.
  `CREATE TABLE edit_decision (
    seq INTEGER PRIMARY KEY AUTOINCREMENT, use_id TEXT NOT NULL REFERENCES statement_use(id) ON DELETE CASCADE,
    evidence_version_id TEXT NOT NULL, new_text TEXT NOT NULL, choice TEXT NOT NULL CHECK (choice IN ('accept','decline')), created_at TEXT NOT NULL) STRICT`,
  `CREATE TABLE applied_event (
    event_id TEXT NOT NULL, case_id TEXT NOT NULL REFERENCES case_(id) ON DELETE CASCADE, applied_at TEXT NOT NULL, PRIMARY KEY (event_id, case_id)) STRICT`,
  `CREATE TABLE receipt (
    id TEXT PRIMARY KEY, case_id TEXT NOT NULL REFERENCES case_(id) ON DELETE CASCADE, revision INTEGER NOT NULL,
    state TEXT NOT NULL CHECK (state IN ('attempted','acknowledged','accepted','rejected','returned','unknown')), detail TEXT NOT NULL, created_at TEXT NOT NULL,
    FOREIGN KEY (case_id, revision) REFERENCES case_revision(case_id, revision)) STRICT`,
  'CREATE TABLE backup_checkpoint (id TEXT PRIMARY KEY, manifest_digest TEXT NOT NULL, created_at TEXT NOT NULL, confirmed_at TEXT) STRICT',
  `CREATE VIRTUAL TABLE search_index USING fts5(words, case_id UNINDEXED, tokenize = "${TOKENIZER}")`,
  // Without this, deleted words stay readable inside the index until it is next merged.
  "INSERT INTO search_index (search_index, rank) VALUES ('secure-delete', 1)",
], [
  // Phase 3. A demo set replays the made-up updates from its own position.
  'CREATE TABLE scenario (id TEXT PRIMARY KEY, bundle TEXT NOT NULL, position INTEGER NOT NULL CHECK (position >= 0), created_at TEXT NOT NULL) STRICT',
  'ALTER TABLE case_ ADD COLUMN scenario_id TEXT REFERENCES scenario(id)',
  // Texts saved in Phase 2 were compared with the corrected figure from the start. Everything newer learns it from an update.
  "ALTER TABLE case_ ADD COLUMN basis TEXT NOT NULL DEFAULT 'feed' CHECK (basis IN ('feed','corrected'))",
  "UPDATE case_ SET basis = 'corrected' WHERE kind = 'text'",
  // One figure of the user's text, whatever place it has in each version. `words` is how it read before the user changed it by hand.
  'CREATE TABLE passage (id TEXT PRIMARY KEY, case_id TEXT NOT NULL REFERENCES case_(id) ON DELETE CASCADE, words TEXT NOT NULL) STRICT',
  `CREATE TABLE passage_place (
    use_id TEXT PRIMARY KEY REFERENCES statement_use(id) ON DELETE CASCADE, passage_id TEXT NOT NULL REFERENCES passage(id) ON DELETE CASCADE,
    document_id TEXT NOT NULL REFERENCES document(id) ON DELETE CASCADE, UNIQUE (passage_id, document_id)) STRICT`,
  'INSERT INTO passage (id, case_id, words) SELECT u.id, d.case_id, u.words FROM statement_use u JOIN document d ON d.id = u.document_id',
  'INSERT INTO passage_place SELECT id, id, document_id FROM statement_use',
  // An older row has no feed and no digest. It stays, and never counts as one of the new updates.
  'ALTER TABLE applied_event ADD COLUMN bundle TEXT', 'ALTER TABLE applied_event ADD COLUMN seq INTEGER', 'ALTER TABLE applied_event ADD COLUMN digest TEXT',
  "ALTER TABLE applied_event ADD COLUMN outcome TEXT CHECK (outcome IN ('reviewed','irrelevant'))", 'ALTER TABLE applied_event ADD COLUMN revision INTEGER',
  'ALTER TABLE applied_event ADD COLUMN event TEXT', 'ALTER TABLE applied_event ADD COLUMN release TEXT',
  `CREATE TABLE passage_review (
    passage_id TEXT NOT NULL REFERENCES passage(id) ON DELETE CASCADE, event_id TEXT NOT NULL, evidence TEXT NOT NULL,
    state TEXT NOT NULL CHECK (state IN ('open','accepted','declined','none')), revision INTEGER NOT NULL, PRIMARY KEY (passage_id, event_id)) STRICT`,
  'ALTER TABLE edit_decision ADD COLUMN passage_id TEXT REFERENCES passage(id) ON DELETE CASCADE', 'ALTER TABLE edit_decision ADD COLUMN revision INTEGER', 'ALTER TABLE edit_decision ADD COLUMN old_text TEXT',
  "ALTER TABLE edit_decision ADD COLUMN part TEXT CHECK (part IN ('figure','side'))", 'ALTER TABLE edit_decision ADD COLUMN claim_id TEXT', 'ALTER TABLE edit_decision ADD COLUMN from_version TEXT', 'ALTER TABLE edit_decision ADD COLUMN undone_revision INTEGER',
  // The question to the office. Every change of it counts one up, and an approval is for one count only.
  `CREATE TABLE office_draft (
    case_id TEXT PRIMARY KEY REFERENCES case_(id) ON DELETE CASCADE, generation INTEGER NOT NULL, consent INTEGER NOT NULL, content TEXT NOT NULL, updated_at TEXT NOT NULL) STRICT`,
  `CREATE TABLE approval (
    id TEXT PRIMARY KEY, case_id TEXT NOT NULL REFERENCES case_(id) ON DELETE CASCADE, content TEXT NOT NULL, approved_at TEXT NOT NULL, expires_at TEXT NOT NULL) STRICT`,
  "CREATE TRIGGER approval_is_fixed BEFORE UPDATE ON approval BEGIN SELECT RAISE(ABORT, 'an approval never changes'); END",
  'CREATE TABLE approval_end (approval_id TEXT PRIMARY KEY REFERENCES approval(id) ON DELETE CASCADE, reason TEXT NOT NULL, ended_at TEXT NOT NULL) STRICT',
  `CREATE TABLE attempt (
    id TEXT PRIMARY KEY, approval_id TEXT NOT NULL UNIQUE REFERENCES approval(id) ON DELETE CASCADE, case_id TEXT NOT NULL REFERENCES case_(id) ON DELETE CASCADE, subject TEXT NOT NULL,
    reference TEXT NOT NULL UNIQUE, office TEXT NOT NULL CHECK (office IN ('unknown','arrived')), user_said TEXT CHECK (user_said IN ('arrived','not-arrived')), created_at TEXT NOT NULL, said_at TEXT) STRICT`,
  // As long as nobody knows what happened to one send, there cannot be a second one for the same question.
  "CREATE UNIQUE INDEX one_unresolved ON attempt(case_id, subject) WHERE office = 'unknown' AND user_said IS NULL",
  'ALTER TABLE receipt ADD COLUMN attempt_id TEXT REFERENCES attempt(id) ON DELETE CASCADE',
], DOCUMENT_STEP, WATCH_STEP, OFFICE_STEP, ALERT_STEP, GAP_STEP, PLAN_STEP, HANDOFF_STEP, BACKUP_STEP];

/** Public source releases only. There is no column here that could hold a case, a choice or a watch. */
export const PUBLIC_STEPS: readonly Step[] = [[
  `CREATE TABLE release (
    source_id TEXT NOT NULL, version TEXT NOT NULL, title TEXT NOT NULL, issuer TEXT NOT NULL, issued TEXT NOT NULL, observed TEXT NOT NULL,
    digest TEXT NOT NULL, status TEXT NOT NULL CHECK (status IN ('current','replaced','withdrawn','synthetic')), body TEXT NOT NULL,
    PRIMARY KEY (source_id, version)) STRICT`,
], [
  `CREATE TABLE feed_event (
    bundle TEXT NOT NULL, seq INTEGER NOT NULL CHECK (seq >= 1), event_id TEXT NOT NULL, digest TEXT NOT NULL, event TEXT NOT NULL, release TEXT NOT NULL, received_at TEXT NOT NULL,
    PRIMARY KEY (bundle, seq), UNIQUE (bundle, event_id)) STRICT`,
  // `checked_at` is the last check that worked. A failed one is noted beside it and takes nothing away.
  'CREATE TABLE feed_cursor (bundle TEXT PRIMARY KEY, seq INTEGER NOT NULL, checked_at TEXT, failed_at TEXT, problem TEXT) STRICT',
], [
  // Phase 7. The last signed list, the public directory that came with it, and the keys that were withdrawn. A withdrawn key never comes back.
  'CREATE TABLE feed_manifest (bundle TEXT PRIMARY KEY, seq INTEGER NOT NULL, made TEXT NOT NULL, expires TEXT NOT NULL, directory_digest TEXT NOT NULL, directory TEXT NOT NULL, kept_at TEXT NOT NULL) STRICT',
  'CREATE TABLE withdrawn_key (key TEXT PRIMARY KEY, since TEXT NOT NULL) STRICT',
], [
  // Phase 8. Numbers that were no longer offered when this phone asked. `chain` is the digest up to the last of them, so the list can go on from there.
  'CREATE TABLE feed_gap (bundle TEXT NOT NULL, from_seq INTEGER NOT NULL, to_seq INTEGER NOT NULL CHECK (to_seq >= from_seq), chain TEXT NOT NULL, noted_at TEXT NOT NULL, PRIMARY KEY (bundle, from_seq)) STRICT',
]];
