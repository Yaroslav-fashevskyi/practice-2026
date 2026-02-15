import { promises as fs } from "node:fs"
import { dirname, resolve } from "node:path"
import { createDefaultDb } from "./defaults"
import type { StatusDb } from "./types"

const dbPath = resolve(process.cwd(), "data", "status-db.json")
let cachedDb: StatusDb | null = null
let writeQueue: Promise<void> = Promise.resolve()

async function readDbFromDisk(): Promise<StatusDb> {
  try {
    const raw = await fs.readFile(dbPath, "utf8")
    return JSON.parse(raw) as StatusDb
  } catch (error) {
    const db = createDefaultDb()
    await writeDbToDisk(db)
    return db
  }
}

async function writeDbToDisk(db: StatusDb) {
  await fs.mkdir(dirname(dbPath), { recursive: true })
  await fs.writeFile(dbPath, JSON.stringify(db, null, 2), "utf8")
}

export async function getDb(): Promise<StatusDb> {
  if (!cachedDb) {
    cachedDb = await readDbFromDisk()
  }
  return cachedDb
}

export async function updateDb(mutator: (db: StatusDb) => void | StatusDb): Promise<StatusDb> {
  const current = await getDb()
  const next = structuredClone(current)
  const result = mutator(next)
  const updated = result ?? next
  cachedDb = updated
  writeQueue = writeQueue.then(() => writeDbToDisk(updated))
  await writeQueue
  return updated
}
