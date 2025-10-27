import { sqliteTable, text, integer, real } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';

// Problems table
export const problems = sqliteTable('problems', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  title: text('title').notNull(),
  description: text('description').notNull(),
  difficulty: text('difficulty', { enum: ['easy', 'medium', 'hard'] }).notNull(),
  tags: text('tags').notNull(), // JSON array of tags
  constraints: text('constraints'), // Problem constraints
  examples: text('examples'), // JSON array of examples
  starterCode: text('starter_code'), // JSON object with language as key
  testCases: text('test_cases'), // JSON array of test cases
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`),
});

// Solutions table
export const solutions = sqliteTable('solutions', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  problemId: integer('problem_id').references(() => problems.id).notNull(),
  language: text('language').notNull(),
  code: text('code').notNull(),
  status: text('status', { enum: ['accepted', 'wrong_answer', 'time_limit_exceeded', 'runtime_error', 'compile_error'] }).notNull(),
  runtime: integer('runtime'), // in milliseconds
  memory: real('memory'), // in MB
  testsPassed: integer('tests_passed').default(0),
  totalTests: integer('total_tests').default(0),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`),
  isSaved: integer('is_saved', { mode: 'boolean' }).default(false),
});

// Test cases table (for custom and AI-generated test cases)
export const testCases = sqliteTable('test_cases', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  problemId: integer('problem_id').references(() => problems.id).notNull(),
  input: text('input').notNull(),
  expectedOutput: text('expected_output').notNull(),
  explanation: text('explanation'),
  isHidden: integer('is_hidden', { mode: 'boolean' }).default(false),
  isAiGenerated: integer('is_ai_generated', { mode: 'boolean' }).default(false),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`),
});

// Progress tracking table
export const progressEntries = sqliteTable('progress_entries', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  problemId: integer('problem_id').references(() => problems.id).notNull(),
  solutionId: integer('solution_id').references(() => solutions.id),
  solvedAt: integer('solved_at', { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`),
  timeSpent: integer('time_spent'), // in seconds
  attempts: integer('attempts').default(1),
  difficulty: text('difficulty', { enum: ['easy', 'medium', 'hard'] }).notNull(),
});

// Revision notes table
export const revisionNotes = sqliteTable('revision_notes', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  problemId: integer('problem_id').references(() => problems.id).notNull(),
  solutionId: integer('solution_id').references(() => solutions.id),
  noteType: text('note_type', { enum: ['explanation', 'mindmap', 'custom'] }).notNull(),
  content: text('content').notNull(),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`),
  lastReviewedAt: integer('last_reviewed_at', { mode: 'timestamp' }),
  reviewCount: integer('review_count').default(0),
});

// AI interactions table (for tracking AI usage)
export const aiInteractions = sqliteTable('ai_interactions', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  problemId: integer('problem_id').references(() => problems.id),
  solutionId: integer('solution_id').references(() => solutions.id),
  interactionType: text('interaction_type', { enum: ['explanation', 'mindmap', 'test_generation', 'hint'] }).notNull(),
  prompt: text('prompt').notNull(),
  response: text('response').notNull(),
  modelUsed: text('model_used'),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`),
});

// Export types
export type Problem = typeof problems.$inferSelect;
export type NewProblem = typeof problems.$inferInsert;
export type Solution = typeof solutions.$inferSelect;
export type NewSolution = typeof solutions.$inferInsert;
export type TestCase = typeof testCases.$inferSelect;
export type NewTestCase = typeof testCases.$inferInsert;
export type ProgressEntry = typeof progressEntries.$inferSelect;
export type NewProgressEntry = typeof progressEntries.$inferInsert;
export type RevisionNote = typeof revisionNotes.$inferSelect;
export type NewRevisionNote = typeof revisionNotes.$inferInsert;
export type AIInteraction = typeof aiInteractions.$inferSelect;
export type NewAIInteraction = typeof aiInteractions.$inferInsert;