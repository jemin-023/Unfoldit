/** The smallest database interface the app needs, and one connection that does one thing at a time. */
export type Param = string | number | null | Uint8Array;
export type Row = Record<string, Param>;
/** What a database library has to offer. On the phone it is SQLCipher, in tests Node's own SQLite. */
export interface Raw {
  exec(sql: string): Promise<void>;
  run(sql: string, params: readonly Param[]): Promise<number>;
  all(sql: string, params: readonly Param[]): Promise<Row[]>;
  close(): Promise<void>;
}
export interface Db {
  exec(sql: string): Promise<void>;
  /** Gives the number of rows changed. */
  run(sql: string, ...params: Param[]): Promise<number>;
  all<T = Row>(sql: string, ...params: Param[]): Promise<T[]>;
  /** All of it, or none. Inside, use only the `tx` that is given. */
  transaction<T>(work: (tx: Db) => Promise<T>): Promise<T>;
}
export type StoreFailure = 'closed' | 'no-cipher' | 'newer-database' | 'full' | 'broken-link';
export class StoreError extends Error {
  readonly reason: StoreFailure;
  constructor(reason: StoreFailure) { super(reason); this.reason = reason; }
}

/** Database messages can repeat stored text, so only a short reason goes further. */
function named(e: unknown): Error {
  const text = String(e);
  if (/disk is full|SQLITE_FULL/i.test(text)) return new StoreError('full');
  if (/FOREIGN KEY constraint/i.test(text)) return new StoreError('broken-link');
  return e instanceof Error ? e : new Error('database error');
}

/** One connection, one queue. The library's own helper opens a second connection, and that one would have no key. */
export class Connection implements Db {
  readonly #raw: Raw;
  #last: Promise<unknown> = Promise.resolve();
  #closed: Promise<void> | null = null;
  constructor(raw: Raw) { this.#raw = raw; }

  get closed(): boolean { return this.#closed !== null; }

  #queue<T>(work: () => Promise<T>): Promise<T> {
    if (this.#closed) return Promise.reject(new StoreError('closed'));
    // Checked again when its turn comes: work still waiting when the vault locks is dropped, never run.
    const job = this.#last.then(() => { if (this.#closed) throw new StoreError('closed'); return work(); });
    this.#last = job.catch(() => undefined);
    return job.catch((e: unknown) => { throw named(e); });
  }
  exec(sql: string) { return this.#queue(() => this.#raw.exec(sql)); }
  run(sql: string, ...params: Param[]) { return this.#queue(() => this.#raw.run(sql, params)); }
  all<T = Row>(sql: string, ...params: Param[]) { return this.#queue(() => this.#raw.all(sql, params) as Promise<T[]>); }

  transaction<T>(work: (tx: Db) => Promise<T>): Promise<T> {
    return this.#queue(async () => {
      let open = true;
      const raw = this.#raw, alive = () => { if (!open) throw new StoreError('closed'); };
      // Goes straight to the connection, so a transaction never waits for a job that is queued behind it.
      const tx: Db = {
        exec: async (sql) => { alive(); await raw.exec(sql); },
        run: async (sql, ...p) => { alive(); return raw.run(sql, p); },
        all: async <R>(sql: string, ...p: Param[]) => { alive(); return (await raw.all(sql, p)) as R[]; },
        transaction: (inner) => { alive(); return inner(tx); },
      };
      await raw.exec('BEGIN IMMEDIATE');
      try {
        const result = await work(tx);
        await raw.exec('COMMIT');
        return result;
      } catch (e) {
        await raw.exec('ROLLBACK').catch(() => undefined); // a full disk may already have rolled it back
        throw e;
      } finally { open = false; }
    });
  }

  /** What is running finishes or rolls back whole. What is waiting is dropped. */
  close(): Promise<void> {
    this.#closed ??= this.#last.then(() => this.#raw.close());
    return this.#closed;
  }
}
