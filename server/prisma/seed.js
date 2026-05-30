/**
 * prisma/seed.js
 * Seeds the database with initial data for the Crowd Management System.
 * Run with: node prisma/seed.js  (or npm run db:seed)
 */

require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // ─────────────────────────────────────────────────────────────────
  // 1. ADMIN USER
  // ─────────────────────────────────────────────────────────────────
  const adminPassword = await bcrypt.hash('Admin@123', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@crowdmgmt.com' },
    update: {},
    create: {
      name: 'Admin User',
      email: 'admin@crowdmgmt.com',
      password: adminPassword,
      role: 'ADMIN',
      phone: '9999999999',
    },
  });
  console.log(`✅ Admin user created: ${admin.email} (id: ${admin.id})`);

  // ─────────────────────────────────────────────────────────────────
  // 2. CAMPUS ZONES (9 zones)
  // ─────────────────────────────────────────────────────────────────
  const zoneData = [
    { name: 'Auditorium',        capacity: 500,  status: 'ACTIVE' },
    { name: 'Main Gate',         capacity: 2000, status: 'ACTIVE' },
    { name: 'Back Gate',         capacity: 1000, status: 'ACTIVE' },
    { name: 'Block A',           capacity: 200,  status: 'ACTIVE' },
    { name: 'Block B',           capacity: 200,  status: 'ACTIVE' },
    { name: 'Seminar Hall A',    capacity: 150,  status: 'ACTIVE' },
    { name: 'Seminar Hall B',    capacity: 150,  status: 'ACTIVE' },
    { name: 'Food Court',        capacity: 400,  status: 'ACTIVE' },
    { name: 'Registration Desk', capacity: 100,  status: 'ACTIVE' },
  ];

  const zones = {};
  for (const z of zoneData) {
    const zone = await prisma.campusZone.upsert({
      where: { id: (await prisma.campusZone.findFirst({ where: { name: z.name } }))?.id ?? 0 },
      update: {},
      create: { ...z, createdById: admin.id },
    });
    zones[z.name] = zone;
    console.log(`✅ Zone created: ${zone.name} (id: ${zone.id})`);
  }

  // ─────────────────────────────────────────────────────────────────
  // 3. SAMPLE FEST: Ignite 2026
  // ─────────────────────────────────────────────────────────────────
  const ignite = await prisma.fest.upsert({
    where: { slug: 'ignite-2026' },
    update: {},
    create: {
      name: 'Ignite 2026',
      slug: 'ignite-2026',
      description: 'Annual MCA Department Cultural and Technical Fest',
      department: 'MCA Department',
      startDate: new Date('2026-08-15T00:00:00.000Z'),
      endDate: new Date('2026-08-17T00:00:00.000Z'),
      status: 'PUBLISHED',
      createdById: admin.id,
    },
  });
  console.log(`✅ Fest created: ${ignite.name} (id: ${ignite.id})`);

  // ─────────────────────────────────────────────────────────────────
  // 4. MANAGER ACCOUNTS FOR IGNITE 2026
  // ─────────────────────────────────────────────────────────────────
  const managerPassword = await bcrypt.hash('Manager@123', 10);

  const eventManager = await prisma.user.upsert({
    where: { email: 'em@ignite.com' },
    update: {},
    create: {
      name: 'Event Manager Ignite',
      email: 'em@ignite.com',
      password: managerPassword,
      role: 'EVENT_MANAGER',
    },
  });
  console.log(`✅ Event Manager created: ${eventManager.email} (id: ${eventManager.id})`);

  const registrationManager = await prisma.user.upsert({
    where: { email: 'rm@ignite.com' },
    update: {},
    create: {
      name: 'Registration Manager Ignite',
      email: 'rm@ignite.com',
      password: managerPassword,
      role: 'REGISTRATION_MANAGER',
    },
  });
  console.log(`✅ Registration Manager created: ${registrationManager.email} (id: ${registrationManager.id})`);

  const foodManager = await prisma.user.upsert({
    where: { email: 'fm@ignite.com' },
    update: {},
    create: {
      name: 'Food Manager Ignite',
      email: 'fm@ignite.com',
      password: managerPassword,
      role: 'FOOD_MANAGER',
    },
  });
  console.log(`✅ Food Manager created: ${foodManager.email} (id: ${foodManager.id})`);

  // Link all three managers to Ignite 2026
  const managerLinks = [
    { userId: eventManager.id, role: 'EVENT_MANAGER' },
    { userId: registrationManager.id, role: 'REGISTRATION_MANAGER' },
    { userId: foodManager.id, role: 'FOOD_MANAGER' },
  ];

  for (const ml of managerLinks) {
    await prisma.festManager.upsert({
      where: { festId_userId: { festId: ignite.id, userId: ml.userId } },
      update: {},
      create: { festId: ignite.id, userId: ml.userId, role: ml.role },
    });
    console.log(`✅ Manager linked to fest: userId=${ml.userId}, role=${ml.role}`);
  }

  // ─────────────────────────────────────────────────────────────────
  // 5. SUB-EVENTS FOR IGNITE 2026
  // ─────────────────────────────────────────────────────────────────
  const subEventsData = [
    {
      title: 'Cultural Night',
      venue: 'Auditorium',
      date: new Date('2026-08-15T00:00:00.000Z'),
      startTime: '18:00',
      endTime: '21:00',
      fee: 100.00,
      maxParticipants: 300,
      status: 'ACTIVE',
    },
    {
      title: 'Technical Quiz',
      venue: 'Seminar Hall A',
      date: new Date('2026-08-16T00:00:00.000Z'),
      startTime: '10:00',
      endTime: '13:00',
      fee: 150.00,
      maxParticipants: 100,
      status: 'ACTIVE',
    },
    {
      title: 'Paper Presentation',
      venue: 'Seminar Hall B',
      date: new Date('2026-08-17T00:00:00.000Z'),
      startTime: '10:00',
      endTime: '14:00',
      fee: 200.00,
      maxParticipants: 80,
      status: 'ACTIVE',
    },
  ];

  const subEvents = [];
  for (const se of subEventsData) {
    const existing = await prisma.subEvent.findFirst({
      where: { festId: ignite.id, title: se.title },
    });
    const subEvent = existing
      ? existing
      : await prisma.subEvent.create({
          data: { ...se, festId: ignite.id, createdById: eventManager.id },
        });
    subEvents.push(subEvent);
    console.log(`✅ Sub-event created: ${subEvent.title} (id: ${subEvent.id})`);
  }

  // ─────────────────────────────────────────────────────────────────
  // 6. ASSIGN ZONES TO IGNITE 2026 IN FEST_ZONES
  // ─────────────────────────────────────────────────────────────────
  const festZoneAssignments = [
    { zoneName: 'Auditorium',        isShared: false },
    { zoneName: 'Main Gate',         isShared: false },
    { zoneName: 'Seminar Hall A',    isShared: false },
    { zoneName: 'Seminar Hall B',    isShared: false },
    { zoneName: 'Food Court',        isShared: true  },
    { zoneName: 'Registration Desk', isShared: false },
  ];

  const festZones = {};
  for (const fza of festZoneAssignments) {
    const zone = zones[fza.zoneName];
    const existing = await prisma.festZone.findUnique({
      where: { festId_zoneId: { festId: ignite.id, zoneId: zone.id } },
    });
    const festZone = existing
      ? existing
      : await prisma.festZone.create({
          data: { festId: ignite.id, zoneId: zone.id, isShared: fza.isShared },
        });
    festZones[fza.zoneName] = festZone;
    console.log(`✅ FestZone assigned: ${fza.zoneName} → Ignite 2026 (id: ${festZone.id})`);
  }

  // ─────────────────────────────────────────────────────────────────
  // 7. FOOD PACKAGES FOR IGNITE 2026
  // ─────────────────────────────────────────────────────────────────
  const foodPackagesData = [
    { name: 'Full Day Pass', price: 200.00, description: 'Includes breakfast, lunch and dinner' },
    { name: 'Lunch Only',    price: 80.00,  description: 'Includes lunch only' },
  ];

  const foodPackages = {};
  for (const fp of foodPackagesData) {
    const existing = await prisma.foodPackage.findFirst({
      where: { festId: ignite.id, name: fp.name },
    });
    const foodPackage = existing
      ? existing
      : await prisma.foodPackage.create({
          data: { ...fp, festId: ignite.id, createdById: foodManager.id },
        });
    foodPackages[fp.name] = foodPackage;
    console.log(`✅ Food package created: ${foodPackage.name} (id: ${foodPackage.id})`);
  }

  // ─────────────────────────────────────────────────────────────────
  // 8. FOOD STALL FOR IGNITE 2026
  // ─────────────────────────────────────────────────────────────────
  const foodCourtZone = zones['Food Court'];
  let igniteCounter = await prisma.foodStall.findFirst({
    where: { festId: ignite.id, name: 'Ignite Counter' },
  });
  if (!igniteCounter) {
    igniteCounter = await prisma.foodStall.create({
      data: {
        name: 'Ignite Counter',
        festId: ignite.id,
        zoneId: foodCourtZone.id,
        createdById: foodManager.id,
      },
    });
  }
  console.log(`✅ Food stall created: ${igniteCounter.name} (id: ${igniteCounter.id})`);

  // ─────────────────────────────────────────────────────────────────
  // 9. MEAL SESSIONS FOR IGNITE 2026
  // ─────────────────────────────────────────────────────────────────
  const mealSessionsData = [
    { name: 'Breakfast', date: new Date('2026-08-15T00:00:00.000Z'), startTime: '08:00', endTime: '10:00' },
    { name: 'Lunch',     date: new Date('2026-08-15T00:00:00.000Z'), startTime: '12:00', endTime: '15:00' },
    { name: 'Dinner',    date: new Date('2026-08-15T00:00:00.000Z'), startTime: '19:00', endTime: '21:00' },
  ];

  for (const ms of mealSessionsData) {
    const existing = await prisma.mealSession.findFirst({
      where: { festId: ignite.id, name: ms.name, date: ms.date },
    });
    const mealSession = existing
      ? existing
      : await prisma.mealSession.create({
          data: {
            ...ms,
            festId: ignite.id,
            foodStallId: igniteCounter.id,
            createdById: foodManager.id,
          },
        });
    console.log(`✅ Meal session created: ${mealSession.name} (id: ${mealSession.id})`);
  }

  // ─────────────────────────────────────────────────────────────────
  // 10. SAMPLE PARTICIPANT
  // ─────────────────────────────────────────────────────────────────
  const participantPassword = await bcrypt.hash('Test@123', 10);
  const participant = await prisma.user.upsert({
    where: { email: 'participant@test.com' },
    update: {},
    create: {
      name: 'Test Participant',
      email: 'participant@test.com',
      password: participantPassword,
      role: 'PARTICIPANT',
      phone: '8888888888',
    },
  });
  console.log(`✅ Participant created: ${participant.email} (id: ${participant.id})`);

  console.log('\n🎉 Seeding complete!\n');
  console.log('─────────────────────────────────────────────');
  console.log('📋 Seed Summary:');
  console.log(`   Admin:              admin@crowdmgmt.com  / Admin@123`);
  console.log(`   Event Manager:      em@ignite.com        / Manager@123`);
  console.log(`   Reg. Manager:       rm@ignite.com        / Manager@123`);
  console.log(`   Food Manager:       fm@ignite.com        / Manager@123`);
  console.log(`   Participant:        participant@test.com  / Test@123`);
  console.log('─────────────────────────────────────────────');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
