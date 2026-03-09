import 'dotenv/config'
import * as dotenv from 'dotenv'
import postgres from 'postgres'

dotenv.config({ path: '../../.env' })

import * as crypto from 'crypto'
import { getTableName, sql } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/postgres-js'
import * as fs from 'fs'

const dbUrl = process.env.DATABASE_URL!
const clientSql = postgres(dbUrl)
const db = drizzle(clientSql)

async function main() {
  try {
    const journalStr = fs.readFileSync('drizzle/meta/_journal.json', 'utf8')
    const journal = JSON.parse(journalStr)

    console.log('Checking structure of __drizzle_migrations...')
    const tableInfo = await clientSql`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_schema = 'drizzle' AND table_name = '__drizzle_migrations'
    `
    console.log(tableInfo)

    // Drizzle uses crypto.createHash('sha256').update(sqlContent).digest('hex') or similar?
    // Let's see what drizzle expects. Actually, Drizzle stores the hash of the migration.
    // Drizzle hash is calculated as md5(file content) or sha256. Older drizzle-kit used sha256.
    // Drizzle's migration runner stores crypto.createHash("sha256").update(query).digest("hex") in hash column.
  } catch (err) {
    console.error('Error', err)
  } finally {
    await clientSql.end()
  }
}

main()
