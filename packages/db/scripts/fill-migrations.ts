import 'dotenv/config'
import crypto from 'node:crypto'
import * as dotenv from 'dotenv'
import * as fs from 'node:fs'
import * as path from 'node:path'
import postgres from 'postgres'

dotenv.config({ path: '../../.env' })

const dbUrl = process.env.DATABASE_URL!
const sql = postgres(dbUrl)

async function main() {
  try {
    const journalStr = fs.readFileSync('drizzle/meta/_journal.json', 'utf8')
    const journal = JSON.parse(journalStr)

    // We want to insert migrations 0 to 14. 15 is the new one that failed (or hasn't been fully applied)
    // Wait, is 15 fully applied? 0015_goofy_ulik adds "category" to "product_groupings".
    // 0015_brisk_fast_menu_category also adds "category".
    // Let's check if the column "category" exists in "product_groupings".
    const cols = await sql`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'product_groupings' AND column_name = 'category'
    `
    const hasCategory = cols.length > 0
    console.log('product_groupings has category:', hasCategory)

    const maxIdx = hasCategory ? 15 : 14
    console.log(`Inserting migrations up to index ${maxIdx}...`)

    for (const entry of journal.entries) {
      if (entry.idx > maxIdx) continue

      // Find the file that starts with this tag
      const dir = fs.readdirSync('drizzle')
      const filename = dir.find((f) => f.startsWith(entry.tag) && f.endsWith('.sql'))
      if (!filename) {
        console.error('Could not find file for tag', entry.tag)
        continue
      }

      const content = fs.readFileSync(path.join('drizzle', filename), 'utf8')
      const hash = crypto.createHash('sha256').update(content).digest('hex')

      await sql`
        INSERT INTO drizzle.__drizzle_migrations (hash, created_at)
        VALUES (${hash}, ${entry.when})
      `
      console.log(`Inserted migration ${filename}`)
    }
    console.log('Done inserting missing migrations.')
  } catch (err) {
    console.error('Error', err)
  } finally {
    await sql.end()
  }
}

main()
