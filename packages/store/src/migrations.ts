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
]];

/** Public source releases only. There is no column here that could hold a case, a choice or a watch. */
export const PUBLIC_STEPS: readonly Step[] = [[
  `CREATE TABLE release (
    source_id TEXT NOT NULL, version TEXT NOT NULL, title TEXT NOT NULL, issuer TEXT NOT NULL, issued TEXT NOT NULL, observed TEXT NOT NULL,
    digest TEXT NOT NULL, status TEXT NOT NULL CHECK (status IN ('current','replaced','withdrawn','synthetic')), body TEXT NOT NULL,
    PRIMARY KEY (source_id, version)) STRICT`,
]];
