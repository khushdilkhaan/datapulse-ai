const mysql = require("mysql2/promise");
require("dotenv").config();

async function setup() {
  // Connect without specifying a database first
  const conn = await mysql.createConnection({
    host:     process.env.DB_HOST     || "localhost",
    port:     process.env.DB_PORT     || 3306,
    user:     process.env.DB_USER     || "root",
    password: process.env.DB_PASSWORD || "",
    multipleStatements: true,
  });

  console.log("🔧 Setting up DataPulse database...");

  const dbName = process.env.DB_NAME || "datapulse";

  // Use query() not execute() for DDL statements
  await conn.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\``);
  await conn.query(`USE \`${dbName}\``);

  await conn.query(`
    CREATE TABLE IF NOT EXISTS sessions (
      id          VARCHAR(36)  PRIMARY KEY,
      filename    VARCHAR(255) NOT NULL,
      row_count   INT          DEFAULT 0,
      col_count   INT          DEFAULT 0,
      columns     JSON,
      created_at  TIMESTAMP    DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await conn.query(`
    CREATE TABLE IF NOT EXISTS analyses (
      id          INT          AUTO_INCREMENT PRIMARY KEY,
      session_id  VARCHAR(36)  NOT NULL,
      question    TEXT,
      answer      LONGTEXT,
      created_at  TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (session_id) REFERENCES sessions(id) ON DELETE CASCADE
    )
  `);

  await conn.query(`
    CREATE TABLE IF NOT EXISTS chat_messages (
      id          INT          AUTO_INCREMENT PRIMARY KEY,
      session_id  VARCHAR(36)  NOT NULL,
      role        ENUM('user','assistant') NOT NULL,
      content     LONGTEXT     NOT NULL,
      created_at  TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (session_id) REFERENCES sessions(id) ON DELETE CASCADE
    )
  `);

  console.log("✅ Database and tables created successfully");
  console.log("   - sessions");
  console.log("   - analyses");
  console.log("   - chat_messages");

  await conn.end();
  process.exit(0);
}

setup().catch(err => {
  console.error("Setup failed:", err.message);
  process.exit(1);
});