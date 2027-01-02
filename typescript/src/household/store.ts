/** The on-phone database. It holds every household's records, readable. */
import {
  CapacitorSQLite,
  SQLiteConnection,
  type SQLiteDBConnection,
} from '@capacitor-community/sqlite'
import { Capacitor } from '@capacitor/core'
import {
  editRecord,
  newId,
  newRecord,
  type Fields,
  type HouseholdRecord,
  type RecordType,
  type StoredRecord,
} from './records.ts'

const DATABASE = 'households'

// To change the tables, add a version. Never edit one that has been released.
const VERSIONS = [
  {
    toVersion: 1,
    statements: [
      `CREATE TABLE households (
        id TEXT PRIMARY KEY NOT NULL,
        role TEXT NOT NULL,
        member_id TEXT NOT NULL,
        last_seq INTEGER NOT NULL DEFAULT 0
      );`,
      // seq and base come from the server. saved_at is set while there are
      // changes the server doesn't have.
      `CREATE TABLE records (
        household_id TEXT NOT NULL,
        record_id TEXT NOT NULL,
        seq INTEGER,
        json TEXT NOT NULL,
        base TEXT,
        saved_at TEXT,
        PRIMARY KEY (household_id, record_id)
      );`,
    ],
  },
]

const sqlite = new SQLiteConnection(CapacitorSQLite)
const inBrowser = Capacitor.getPlatform() === 'web'

let opening: Promise<SQLiteDBConnection> | undefined

function database(): Promise<SQLiteDBConnection> {
  opening ??= open().catch((error) => {
    opening = undefined // so that the next call tries again
    throw error
  })
  return opening
}

async function open(): Promise<SQLiteDBConnection> {
  if (inBrowser && import.meta.env.DEV) await startBrowserDatabase()
  await sqlite.addUpgradeStatement(DATABASE, VERSIONS)
  // After the app's page reloads, the phone may still have the old connection.
  const consistent = (await sqlite.checkConnectionsConsistency()).result
  const exists = (await sqlite.isConnection(DATABASE, false)).result
  const connection =
    consistent && exists
      ? await sqlite.retrieveConnection(DATABASE, false)
      : await sqlite.createConnection(
          DATABASE,
          false,
          'no-encryption',
          VERSIONS[VERSIONS.length - 1].toVersion,
          false,
        )
  await connection.open()
  return connection
}

/**
 * The plugin's stand-in for browsers, for development and tests only. It isn't
 * in a built app, and needs a file that only the dev server has.
 */
async function startBrowserDatabase() {
  const { defineCustomElements } = await import('jeep-sqlite/loader')
  defineCustomElements(window)
  let element = document.querySelector('jeep-sqlite')
  if (!element) {
    element = document.createElement('jeep-sqlite')
    element.wasmPath = '/node_modules/sql.js/dist'
    document.body.append(element)
  }
  await customElements.whenDefined('jeep-sqlite')
  await element.componentOnReady()
  // It opens its storage in the background, and fails if used before then.
  for (let tries = 0; !(await element.isStoreOpen()); tries++) {
    if (tries === 100) {
      element.remove() // so that the next try starts again
      throw new Error('The browser database did not open')
    }
    await new Promise((resolve) => setTimeout(resolve, 20))
  }
  await sqlite.initWebStore()
}

async function read<Row>(sql: string, values: unknown[] = []): Promise<Row[]> {
  return ((await (await database()).query(sql, values)).values ?? []) as Row[]
}

/** Either every statement is saved, or none is. */
async function write(statements: { statement: string; values: unknown[] }[]) {
  await (await database()).executeSet(statements)
  // The browser's database is only in memory until this.
  if (inBrowser) await sqlite.saveToStore(DATABASE)
}

export type HouseholdRow = {
  id: string
  role: 'primary' | 'member'
  /** Which member record is the person using this phone. */
  member_id: string
}

export function getHouseholds(): Promise<HouseholdRow[]> {
  return read('SELECT id, role, member_id FROM households')
}

export function addHousehold(
  { id, role, member_id }: HouseholdRow,
  records: StoredRecord[],
): Promise<void> {
  return write([
    {
      statement: 'INSERT INTO households (id, role, member_id) VALUES (?, ?, ?)',
      values: [id, role, member_id],
    },
    ...records.map((stored) => saving(id, stored)),
  ])
}

/** Every record of one type, except deleted ones. */
export async function getRecords(
  householdId: string,
  type: RecordType,
): Promise<StoredRecord[]> {
  const rows = await read<{ record_id: string; json: string }>(
    `SELECT record_id, json FROM records
     WHERE household_id = ? AND json_extract(json, '$.type') = ?`,
    [householdId, type],
  )
  return rows
    .map(({ record_id, json }) => ({
      id: record_id,
      record: JSON.parse(json) as HouseholdRecord,
    }))
    .filter(({ record }) => !record.deleted)
}

/** Change the record with this ID, or add one if there is no ID. */
export async function saveFields(
  householdId: string,
  type: RecordType,
  fields: Fields,
  id?: string,
): Promise<StoredRecord> {
  const [household] = await read<HouseholdRow>(
    'SELECT member_id FROM households WHERE id = ?',
    [householdId],
  )
  if (!household) throw new Error('This household is not on this phone')

  let stored: StoredRecord
  if (id) {
    const [row] = await read<{ json: string }>(
      'SELECT json FROM records WHERE household_id = ? AND record_id = ?',
      [householdId, id],
    )
    if (!row) throw new Error('This record is not on this phone')
    const record = editRecord(JSON.parse(row.json), fields, household.member_id)
    stored = { id, record }
  } else {
    stored = { id: newId(), record: newRecord(type, fields, household.member_id) }
  }
  await write([saving(householdId, stored)])
  return stored
}

function saving(householdId: string, { id, record }: StoredRecord) {
  return {
    statement: `INSERT INTO records (household_id, record_id, json, saved_at)
      VALUES (?, ?, ?, ?)
      ON CONFLICT (household_id, record_id)
      DO UPDATE SET json = excluded.json, saved_at = excluded.saved_at`,
    values: [householdId, id, JSON.stringify(record), record.edited_at],
  }
}
