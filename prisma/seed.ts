import 'dotenv/config'
import { PrismaClient } from '@prisma/client'

const db = new PrismaClient()

async function main() {
  console.log('Sembrando datos iniciales de Stratum Company IA...')

  // Limpiar base de datos para evitar duplicados en re-seeds
  await db.task.deleteMany()
  await db.agencyTransaction.deleteMany()
  await db.milestone.deleteMany()
  await db.teamMember.deleteMany()
  await db.document.deleteMany()
  await db.projectHour.deleteMany()
  await db.project.deleteMany()

  // Settings
  await db.settings.upsert({
    where: { id: 'settings' },
    update: {},
    create: {
      id: 'settings',
      personalInitialBalance: 18854,
    },
  })

  // Proyecto 1: PXM Inversiones
  const pxm = await db.project.create({
    data: {
      name: 'PXM Inversiones',
      clientName: 'PXM Inversiones',
      description: 'Sitio web corporativo + ARIA (asistente IA integrado)',
      status: 'in-production',
      progress: 100,
      budget: 12000,
      amountPaid: 12000,
      notes: 'Completado. En mantenimiento y mejoras activas.',
      milestones: {
        create: [
          { title: 'Diseño y maquetado', completed: true, order: 1 },
          { title: 'Desarrollo frontend', completed: true, order: 2 },
          { title: 'Integración ARIA', completed: true, order: 3 },
          { title: 'Deploy y entrega', completed: true, order: 4 },
        ],
      },
    },
  })

  // Proyecto 2: 3R Proyectos
  const tresR = await db.project.create({
    data: {
      name: '3R Proyectos',
      clientName: '3R Proyectos',
      description: 'Sitio web + ARIA. En pre-producción. Pendiente reunión de alineación y liquidación ARIA.',
      status: 'pre-production',
      progress: 70,
      budget: 14689,
      amountPaid: 10689,
      notes: 'Falta: reunión de alineación con cliente + liquidación ARIA ($4,000 pendiente)',
      milestones: {
        create: [
          { title: 'Sitio web - Diseño', completed: true, order: 1 },
          { title: 'Sitio web - Desarrollo', completed: true, order: 2 },
          { title: 'Sitio web - Entrega', completed: true, order: 3 },
          { title: 'ARIA - Configuración', completed: false, order: 4 },
          { title: 'Reunión de alineación', completed: false, order: 5 },
          { title: 'Liquidación y cierre', completed: false, order: 6 },
        ],
      },
    },
  })

  // Proyecto 3: Acerotech
  const acerotech = await db.project.create({
    data: {
      name: 'Acerotech',
      clientName: 'Acerotech',
      description: 'Sitio web + ARIA. ARIA en producción, sitio web en entrega final.',
      status: 'in-production',
      progress: 85,
      budget: 25400,
      amountPaid: 17400,
      notes: 'ARIA en producción. Sitio web en entrega. Pendiente liquidación sitio web ($8,000).',
      milestones: {
        create: [
          { title: 'ARIA - Desarrollo y deploy', completed: true, order: 1 },
          { title: 'Sitio web - Diseño', completed: true, order: 2 },
          { title: 'Sitio web - Desarrollo', completed: true, order: 3 },
          { title: 'Sitio web - Entrega y liquidación', completed: false, order: 4 },
        ],
      },
    },
  })

  // Proyecto 4: Acerotech Esposa
  await db.project.create({
    data: {
      name: 'Acerotech Esposa',
      clientName: 'Acerotech (Esposa)',
      description: 'Sitio web + ARIA como regalo. Bonificación por consultoría de finanzas.',
      status: 'completed',
      progress: 100,
      budget: 0,
      amountPaid: 0,
      notes: 'Proyecto completado. Bonificación por consultoría de finanzas personales.',
      milestones: {
        create: [
          { title: 'Sitio web - Entrega', completed: true, order: 1 },
          { title: 'ARIA - Configuración', completed: true, order: 2 },
        ],
      },
    },
  })

  // Transacciones de Agencia
  await db.agencyTransaction.createMany({
    data: [
      {
        type: 'income',
        amount: 12000,
        description: 'PXM Inversiones - Sitio web + ARIA (pago completo)',
        category: 'proyecto',
        projectId: pxm.id,
        isPending: false,
      },
      {
        type: 'income',
        amount: 6689,
        description: '3R Proyectos - Sitio web (cobrado)',
        category: 'proyecto',
        projectId: tresR.id,
        isPending: false,
      },
      {
        type: 'income',
        amount: 4000,
        description: '3R Proyectos - ARIA (primer pago)',
        category: 'proyecto',
        projectId: tresR.id,
        isPending: false,
      },
      {
        type: 'income',
        amount: 4000,
        description: '3R Proyectos - ARIA (liquidación pendiente)',
        category: 'proyecto',
        projectId: tresR.id,
        isPending: true,
      },
      {
        type: 'income',
        amount: 17400,
        description: 'Acerotech - ARIA completo (con IVA)',
        category: 'proyecto',
        projectId: acerotech.id,
        isPending: false,
      },
      {
        type: 'income',
        amount: 8000,
        description: 'Acerotech - Sitio web (pendiente de liquidación)',
        category: 'proyecto',
        projectId: acerotech.id,
        isPending: true,
      },
    ],
  })

  // Tareas de ejemplo
  await db.task.createMany({
    data: [
      {
        title: 'Cobrar liquidación Acerotech ($8,000)',
        priority: 'urgent',
        projectId: acerotech.id,
        label: 'finanzas',
        order: 1,
      },
      {
        title: 'Reunión de alineación con 3R Proyectos',
        priority: 'high',
        projectId: tresR.id,
        label: 'cliente',
        order: 2,
      },
      {
        title: 'Cobrar liquidación ARIA 3R ($4,000)',
        priority: 'high',
        projectId: tresR.id,
        label: 'finanzas',
        order: 3,
      },
      {
        title: 'Preparar examen de cédula Seguros Monterrey',
        priority: 'medium',
        label: 'seguros',
        order: 4,
      },
    ],
  })

  console.log('✅ Datos sembrados exitosamente')
  console.log('   - 4 proyectos Stratum Company IA')
  console.log('   - 6 transacciones de agencia ($52,089 total)')
  console.log('   - 4 tareas prioritarias')
  console.log('   - Saldo inicial personal: $18,854 MXN')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await db.$disconnect()
  })
