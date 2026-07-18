import { readFile, writeFile, access, mkdir, copyFile } from "fs/promises";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import { Mutex, withMutex } from "../utils/mutex.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_DIR = join(__dirname, "..", "data");
const DB_PATH = join(DATA_DIR, "genders.json");

const writeMutex = new Mutex();

/**
 * Ensure data directory and file exist
 */
async function ensureDataFile() {
  try {
    await access(DATA_DIR);
  } catch {
    await mkdir(DATA_DIR, { recursive: true });
  }

  try {
    await access(DB_PATH);
  } catch {
    await writeFile(DB_PATH, JSON.stringify([], null, 2), "utf-8");
  }
}

/**
 * Read all gender records from JSON database
 * @returns {Promise<Array<{name: string, gender: string, confidence: number, createdAt: string}>>}
 */
export async function readDatabase() {
  await ensureDataFile();

  try {
    const data = await readFile(DB_PATH, "utf-8");
    const parsed = JSON.parse(data);

    if (!Array.isArray(parsed)) {
      throw new Error("Database is not an array");
    }

    return parsed;
  } catch (error) {
    console.error("Database read error:", error.message);

    // Backup corrupted file and create new one
    try {
      const backupPath = `${DB_PATH}.backup.${Date.now()}`;
      await copyFile(DB_PATH, backupPath);
      console.log(`Corrupted database backed up to ${backupPath}`);
    } catch {
      // Ignore backup errors
    }

    await writeFile(DB_PATH, JSON.stringify([], null, 2), "utf-8");
    return [];
  }
}

/**
 * Find gender record by name (case-insensitive)
 * @param {string} name - Normalized lowercase name
 * @returns {Promise<{name: string, gender: string, confidence: number, createdAt: string}|undefined>}
 */
export async function findByName(name) {
  const records = await readDatabase();
  return records.find((r) => r.name === name);
}

/**
 * Append a new record to the database (thread-safe)
 * @param {{name: string, gender: string, confidence: number}} record
 */
export async function appendRecord(record) {
  await withMutex(writeMutex, async () => {
    const records = await readDatabase();

    // Check if already exists (double-check after acquiring lock)
    const exists = records.find((r) => r.name === record.name);
    if (exists) {
      return;
    }

    const newRecord = {
      ...record,
      createdAt: new Date().toISOString(),
    };

    records.push(newRecord);
    await writeFile(DB_PATH, JSON.stringify(records, null, 2), "utf-8");
  });
}

/**
 * Get total count of records
 * @returns {Promise<number>}
 */
export async function getRecordCount() {
  const records = await readDatabase();
  return records.length;
}
