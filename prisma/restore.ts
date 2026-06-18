import 'dotenv/config'
import { PrismaClient } from '@prisma/client'
import * as fs from 'fs'
import * as path from 'path'

const db = new PrismaClient()

async function main() {
  const backupPath = path.join(__dirname, 'backup.json')
  if (!fs.existsSync(backupPath)) {
    console.error('❌ backup.json not found in prisma directory!')
    process.exit(1)
  }

  console.log('Reading backup.json...')
  const backupData = JSON.parse(fs.readFileSync(backupPath, 'utf8'))

  // Parse ISO date helper
  const parseDate = (val: any) => {
    if (!val) return null
    if (typeof val === 'string' && !isNaN(Date.parse(val))) {
      return new Date(val)
    }
    return val
  }

  console.log('🧹 Clearing existing database records...')
  // Delete in order of dependencies (child tables first)
  await db.teamMember.deleteMany()
  await db.milestone.deleteMany()
  await db.document.deleteMany()
  await db.task.deleteMany()
  await db.projectHour.deleteMany()
  await db.agencyTransaction.deleteMany()
  await db.insuranceTransaction.deleteMany()
  await db.insuranceContact.deleteMany()
  await db.personalTransaction.deleteMany()
  await db.dailyRoutine.deleteMany()
  await db.settings.deleteMany()
  await db.project.deleteMany()

  console.log('✅ Database cleared.')

  // Helper to safely import a table
  const importTable = async (tableName: string, dbDelegate: any, dateFields: string[]) => {
    const records = backupData[tableName] || []
    if (records.length === 0) {
      console.log(`Skipping ${tableName}: 0 records to import`)
      return
    }

    console.log(`Importing ${records.length} records into ${tableName}...`)
    for (const record of records) {
      // Process date fields
      const processedRecord = { ...record }
      for (const field of dateFields) {
        if (processedRecord[field] !== undefined) {
          processedRecord[field] = parseDate(processedRecord[field])
        }
      }

      await dbDelegate.create({
        data: processedRecord,
      })
    }
    console.log(`✅ Finished importing ${tableName}`)
  }

  // Import each table in correct dependency order
  // Settings
  await importTable('Settings', db.settings, ['updatedAt'])

  // Project
  await importTable('Project', db.project, ['startDate', 'deadline', 'createdAt', 'updatedAt'])

  // TeamMember
  await importTable('TeamMember', db.teamMember, ['createdAt'])

  // Milestone
  await importTable('Milestone', db.milestone, ['dueDate', 'createdAt'])

  // Document
  await importTable('Document', db.document, ['createdAt', 'updatedAt'])

  // Task
  await importTable('Task', db.task, ['dueDate', 'createdAt', 'updatedAt'])

  // ProjectHour
  await importTable('ProjectHour', db.projectHour, ['date', 'createdAt'])

  // PersonalTransaction
  await importTable('PersonalTransaction', db.personalTransaction, ['date', 'createdAt'])

  // AgencyTransaction
  await importTable('AgencyTransaction', db.agencyTransaction, ['date', 'createdAt'])

  // InsuranceContact
  await importTable('InsuranceContact', db.insuranceContact, ['followUpDate', 'closedAt', 'createdAt', 'updatedAt'])

  // InsuranceTransaction
  await importTable('InsuranceTransaction', db.insuranceTransaction, ['date', 'createdAt'])

  // DailyRoutine
  await importTable('DailyRoutine', db.dailyRoutine, ['date', 'wakeUpTime', 'sleepTime', 'createdAt', 'updatedAt'])

  console.log('🎉 Database restoration from backup.json completed successfully!')
}

main()
  .catch((e) => {
    console.error('❌ Error during restore:', e)
    process.exit(1)
  })
  .finally(async () => {
    await db.$disconnect()
  })
