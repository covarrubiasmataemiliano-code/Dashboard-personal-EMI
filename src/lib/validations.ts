import { z } from 'zod'

export const ProjectSchema = z.object({
  name: z.string().min(1),
  clientName: z.string().optional(),
  description: z.string().optional(),
  status: z.enum(['active', 'pre-production', 'in-production', 'completed', 'paused']).default('active'),
  progress: z.number().int().min(0).max(100).default(0),
  startDate: z.string().optional(),
  deadline: z.string().optional(),
  budget: z.number().optional(),
  amountPaid: z.number().default(0),
  operatingCosts: z.number().optional().default(0),
  notes: z.string().optional(),
})

export const MilestoneSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  completed: z.boolean().default(false),
  dueDate: z.string().optional(),
  order: z.number().int().default(0),
})

export const TaskSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  priority: z.enum(['low', 'medium', 'high', 'urgent']).default('medium'),
  dueDate: z.string().optional(),
  projectId: z.string().optional(),
  label: z.string().optional(),
  order: z.number().int().default(0),
})

export const TaskUpdateSchema = z.object({
  title: z.string().min(1).optional(),
  description: z.string().optional(),
  completed: z.boolean().optional(),
  priority: z.enum(['low', 'medium', 'high', 'urgent']).optional(),
  dueDate: z.string().optional(),
  projectId: z.string().optional().nullable(),
  label: z.string().optional(),
  order: z.number().int().optional(),
})

export const PersonalTransactionSchema = z.object({
  type: z.enum(['income', 'expense']),
  amount: z.number().positive(),
  description: z.string().min(1),
  category: z.string().min(1),
  date: z.string().optional(),
  notes: z.string().optional(),
})

export const AgencyTransactionSchema = z.object({
  type: z.enum(['income', 'expense']),
  amount: z.number().positive(),
  description: z.string().min(1),
  category: z.string().min(1),
  date: z.string().optional(),
  projectId: z.string().optional(),
  isPending: z.boolean().default(false),
  notes: z.string().optional(),
})

export const ProjectHourSchema = z.object({
  date: z.string().optional(),
  hours: z.number().positive(),
  description: z.string().optional(),
})

export const InsuranceContactSchema = z.object({
  name: z.string().min(1),
  phone: z.string().optional(),
  email: z.string().email().optional().or(z.literal('')),
  status: z.enum(['lead', 'contacted', 'quoted', 'closed']).default('lead'),
  potentialCommission: z.number().optional(),
  notes: z.string().optional(),
  followUpDate: z.string().optional(),
  productType: z.enum(['vida', 'gmm', 'retiro', 'educacion', 'ahorro']).default('vida'),
  premium: z.number().optional().nullable(),
  meetingsCount: z.number().int().min(0).default(0),
})

export const InsuranceUpdateSchema = InsuranceContactSchema.partial()

export const DailyRoutineSchema = z.object({
  date: z.string(),
  focusSessions: z.number().int().min(0).default(0),
  focusMinutes: z.number().int().min(0).default(0),
  sleepHours: z.number().min(0).max(24).optional().nullable(),
  sleepQuality: z.number().int().min(1).max(5).optional().nullable(),
  energyLevel: z.number().int().min(1).max(5).optional().nullable(),
  mood: z.number().int().min(1).max(5).optional().nullable(),
  exercised: z.boolean().default(false),
  readOrLearned: z.boolean().default(false),
  reviewedFinances: z.boolean().default(false),
  dayNote: z.string().optional().nullable(),
  mainWin: z.string().optional().nullable(),
  wakeUpTime: z.string().optional().nullable(),
  sleepTime: z.string().optional().nullable(),
  waterLiters: z.number().min(0).default(0),
  ateClean: z.boolean().default(false),
  noSocialMedia: z.boolean().default(false),
  intention: z.string().optional().nullable(),
})
