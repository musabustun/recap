import Database from 'better-sqlite3';
import bcrypt from 'bcrypt';
import path from 'path';
import { ADMIN_CONFIG } from './constants';
import type { Scene, CreateSceneInput, UpdateSceneInput } from '@/types';

// Database path
const DB_PATH = path.join(process.cwd(), 'data', 'recap.db');

// Initialize database
function initializeDatabase(): Database.Database {
  const db = new Database(DB_PATH);
  
  // Create tables
  db.exec(`
    CREATE TABLE IF NOT EXISTS scenes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      date TEXT NOT NULL,
      media_type TEXT NOT NULL CHECK(media_type IN ('photo', 'video', 'live_photo')),
      media_url TEXT NOT NULL,
      caption TEXT,
      animation_style TEXT DEFAULT 'fade' CHECK(animation_style IN ('fade', 'slide', 'zoom', 'reveal')),
      statistics TEXT,
      display_order INTEGER NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `);

  // Initialize admin password if not exists
  const existingPassword = db.prepare('SELECT value FROM settings WHERE key = ?').get('admin_password');
  if (!existingPassword) {
    const hashedPassword = bcrypt.hashSync(ADMIN_CONFIG.defaultPassword, 10);
    db.prepare('INSERT INTO settings (key, value) VALUES (?, ?)').run('admin_password', hashedPassword);
  }

  return db;
}

// Get database instance
let dbInstance: Database.Database | null = null;

export function getDb(): Database.Database {
  if (!dbInstance) {
    dbInstance = initializeDatabase();
  }
  return dbInstance;
}

// Scene operations
export function getAllScenes(): Scene[] {
  const db = getDb();
  return db.prepare('SELECT * FROM scenes ORDER BY display_order ASC').all() as Scene[];
}

export function getSceneById(id: number): Scene | undefined {
  const db = getDb();
  return db.prepare('SELECT * FROM scenes WHERE id = ?').get(id) as Scene | undefined;
}

export function createScene(input: CreateSceneInput): Scene {
  const db = getDb();
  
  // Get max display order
  const maxOrder = db.prepare('SELECT MAX(display_order) as max FROM scenes').get() as { max: number | null };
  const newOrder = (maxOrder?.max ?? 0) + 1;

  const result = db.prepare(`
    INSERT INTO scenes (title, date, media_type, media_url, caption, animation_style, statistics, display_order)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    input.title,
    input.date,
    input.media_type,
    input.media_url,
    input.caption || null,
    input.animation_style || 'fade',
    input.statistics ? JSON.stringify(input.statistics) : null,
    newOrder
  );

  return getSceneById(Number(result.lastInsertRowid))!;
}

export function updateScene(input: UpdateSceneInput): Scene | undefined {
  const db = getDb();
  const existing = getSceneById(input.id);
  if (!existing) return undefined;

  const updates: string[] = [];
  const values: (string | number | null)[] = [];

  if (input.title !== undefined) {
    updates.push('title = ?');
    values.push(input.title);
  }
  if (input.date !== undefined) {
    updates.push('date = ?');
    values.push(input.date);
  }
  if (input.media_type !== undefined) {
    updates.push('media_type = ?');
    values.push(input.media_type);
  }
  if (input.media_url !== undefined) {
    updates.push('media_url = ?');
    values.push(input.media_url);
  }
  if (input.caption !== undefined) {
    updates.push('caption = ?');
    values.push(input.caption || null);
  }
  if (input.animation_style !== undefined) {
    updates.push('animation_style = ?');
    values.push(input.animation_style);
  }
  if (input.statistics !== undefined) {
    updates.push('statistics = ?');
    values.push(input.statistics ? JSON.stringify(input.statistics) : null);
  }

  if (updates.length === 0) return existing;

  values.push(input.id);
  db.prepare(`UPDATE scenes SET ${updates.join(', ')} WHERE id = ?`).run(...values);

  return getSceneById(input.id);
}

export function deleteScene(id: number): boolean {
  const db = getDb();
  const result = db.prepare('DELETE FROM scenes WHERE id = ?').run(id);
  return result.changes > 0;
}

export function reorderScenes(orderedIds: number[]): void {
  const db = getDb();
  const stmt = db.prepare('UPDATE scenes SET display_order = ? WHERE id = ?');
  
  const updateMany = db.transaction((ids: number[]) => {
    ids.forEach((id, index) => {
      stmt.run(index + 1, id);
    });
  });

  updateMany(orderedIds);
}

// Auth operations
export function verifyAdminPassword(password: string): boolean {
  const db = getDb();
  const row = db.prepare('SELECT value FROM settings WHERE key = ?').get('admin_password') as { value: string } | undefined;
  if (!row) return false;
  return bcrypt.compareSync(password, row.value);
}

export function updateAdminPassword(newPassword: string): void {
  const db = getDb();
  const hashedPassword = bcrypt.hashSync(newPassword, 10);
  db.prepare('UPDATE settings SET value = ? WHERE key = ?').run(hashedPassword, 'admin_password');
}
