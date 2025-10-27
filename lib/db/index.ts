import { drizzle } from 'drizzle-orm/better-sqlite3';
import Database from 'better-sqlite3';
import * as schema from './schema';
import { existsSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';

const dbPath = join(process.cwd(), 'data', 'codejitsu.db');
const dbDir = dirname(dbPath);

if (!existsSync(dbDir)) {
  mkdirSync(dbDir, { recursive: true });
}

// Creating the database connection
const sqlite = new Database(dbPath);
sqlite.pragma('journal_mode = WAL'); // Better performance for concurrent reads

// Create drizzle instance
export const db = drizzle(sqlite, { schema });

// Initialize database tables
export function initializeDatabase() {
  const createTables = `
    -- Problems table
    CREATE TABLE IF NOT EXISTS problems (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      difficulty TEXT NOT NULL CHECK (difficulty IN ('easy', 'medium', 'hard')),
      tags TEXT NOT NULL,
      constraints TEXT,
      examples TEXT,
      starter_code TEXT,
      test_cases TEXT,
      created_at INTEGER DEFAULT (unixepoch()),
      updated_at INTEGER DEFAULT (unixepoch())
    );

    -- Solutions table
    CREATE TABLE IF NOT EXISTS solutions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      problem_id INTEGER NOT NULL REFERENCES problems(id),
      language TEXT NOT NULL,
      code TEXT NOT NULL,
      status TEXT NOT NULL CHECK (status IN ('accepted', 'wrong_answer', 'time_limit_exceeded', 'runtime_error', 'compile_error')),
      runtime INTEGER,
      memory REAL,
      tests_passed INTEGER DEFAULT 0,
      total_tests INTEGER DEFAULT 0,
      created_at INTEGER DEFAULT (unixepoch()),
      is_saved INTEGER DEFAULT 0
    );

    -- Test cases table
    CREATE TABLE IF NOT EXISTS test_cases (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      problem_id INTEGER NOT NULL REFERENCES problems(id),
      input TEXT NOT NULL,
      expected_output TEXT NOT NULL,
      explanation TEXT,
      is_hidden INTEGER DEFAULT 0,
      is_ai_generated INTEGER DEFAULT 0,
      created_at INTEGER DEFAULT (unixepoch())
    );

    -- Progress entries table
    CREATE TABLE IF NOT EXISTS progress_entries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      problem_id INTEGER NOT NULL REFERENCES problems(id),
      solution_id INTEGER REFERENCES solutions(id),
      solved_at INTEGER DEFAULT (unixepoch()),
      time_spent INTEGER,
      attempts INTEGER DEFAULT 1,
      difficulty TEXT NOT NULL CHECK (difficulty IN ('easy', 'medium', 'hard'))
    );

    -- Revision notes table
    CREATE TABLE IF NOT EXISTS revision_notes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      problem_id INTEGER NOT NULL REFERENCES problems(id),
      solution_id INTEGER REFERENCES solutions(id),
      note_type TEXT NOT NULL CHECK (note_type IN ('explanation', 'mindmap', 'custom')),
      content TEXT NOT NULL,
      created_at INTEGER DEFAULT (unixepoch()),
      last_reviewed_at INTEGER,
      review_count INTEGER DEFAULT 0
    );

    -- AI interactions table
    CREATE TABLE IF NOT EXISTS ai_interactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      problem_id INTEGER REFERENCES problems(id),
      solution_id INTEGER REFERENCES solutions(id),
      interaction_type TEXT NOT NULL CHECK (interaction_type IN ('explanation', 'mindmap', 'test_generation', 'hint')),
      prompt TEXT NOT NULL,
      response TEXT NOT NULL,
      model_used TEXT,
      created_at INTEGER DEFAULT (unixepoch())
    );

    -- Create indexes for better query performance
    CREATE INDEX IF NOT EXISTS idx_solutions_problem_id ON solutions(problem_id);
    CREATE INDEX IF NOT EXISTS idx_test_cases_problem_id ON test_cases(problem_id);
    CREATE INDEX IF NOT EXISTS idx_progress_entries_problem_id ON progress_entries(problem_id);
    CREATE INDEX IF NOT EXISTS idx_revision_notes_problem_id ON revision_notes(problem_id);
    CREATE INDEX IF NOT EXISTS idx_ai_interactions_problem_id ON ai_interactions(problem_id);
  `;

  sqlite.exec(createTables);
}

// Initialize database on module load
initializeDatabase();

export default db;