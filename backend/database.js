const Database = require('better-sqlite3')
const path = require('path')

// This creates the file on your disk if it doesn't exist
const db = new Database(path.join(__dirname, 'sfprep.db'))

// Create questions table
db.exec(`
  CREATE TABLE IF NOT EXISTS questions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    difficulty TEXT NOT NULL,
    category TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`)

// Create users table
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`)

// Seed some questions if the table is empty
const questionCount = db.prepare('SELECT COUNT(*) as count FROM questions').get()

if (questionCount.count === 0) {
  const insert = db.prepare(`
    INSERT INTO questions (title, difficulty, category) VALUES (?, ?, ?)
  `)

  insert.run('What is a Governor Limit in Salesforce?', 'easy', 'Apex')
  insert.run('Explain the difference between a trigger and a workflow rule.', 'medium', 'Automation')
  insert.run('What is the order of execution in Salesforce?', 'hard', 'Apex')
  insert.run('What is a SOQL query and how does it differ from SQL?', 'easy', 'Database')

  console.log('Database seeded with questions')
}

module.exports = db