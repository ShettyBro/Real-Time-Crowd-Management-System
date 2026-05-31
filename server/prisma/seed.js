/**
 * prisma/seed.js
 * Full test data seed — creates 2 fests, all manager types, participants,
 * volunteers (approved + pending), registrations (approved + pending),
 * food packages, stalls, meal sessions, sub-events, zones, and QR codes.
 *
 * Run: node prisma/seed.js
 */

const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

// ── Password helper ────────────────────────────────────────────────────────────
const hash = (pw) => bcrypt.hashSync(pw, 10);

// ── QR string helper (matches generateQRString in qrGenerator.js) ─────────────
const qrStr = (participantId, registrationId) =>
  `QR-${participantId}-${registrationId}-${Math.random().toString(36).slice(2, 10)}`;

async function main() {
  console.log('🌱  Starting seed — clearing existing data...\n');

  // ── Clear all tables (order matters for FK constraints) ──────────────────────
  await prisma.certificate.deleteMany();
  await prisma.foodRedemption.deleteMany();
  await prisma.scanLog.deleteMany();
  await prisma.volunteerAssignment.deleteMany();
  await prisma.volunteer.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.registrationSubEvent.deleteMany();
  await prisma.registration.deleteMany();
  await prisma.mealSession.deleteMany();
  await prisma.foodStall.deleteMany();
  await prisma.foodPackage.deleteMany();
  await prisma.subEvent.deleteMany();
  await prisma.festZone.deleteMany();
  await prisma.festManager.deleteMany();
  await prisma.fest.deleteMany();
  await prisma.campusZone.deleteMany();
  await prisma.user.deleteMany();

  console.log('✅  Cleared. Creating users...\n');

  // ────────────────────────────────────────────────────────────────────────────
  // 1. USERS
  // ────────────────────────────────────────────────────────────────────────────

  // Admin
  const admin = await prisma.user.create({
    data: {
      name: 'Super Admin',
      email: 'admin@crowdmgmt.com',
      password: hash('Admin@123'),
      phone: '9000000001',
      role: 'ADMIN',
    },
  });

  // ── Ignite 2026 managers ──────────────────────────────────────────────────
  const emIgnite = await prisma.user.create({
    data: { name: 'Arjun Mehta', email: 'em.ignite@college.edu', password: hash('Manager@123'), phone: '9111111101', role: 'EVENT_MANAGER' },
  });
  const rmIgnite = await prisma.user.create({
    data: { name: 'Sneha Kapoor', email: 'rm.ignite@college.edu', password: hash('Manager@123'), phone: '9111111102', role: 'REGISTRATION_MANAGER' },
  });
  const fmIgnite = await prisma.user.create({
    data: { name: 'Rahul Das', email: 'fm.ignite@college.edu', password: hash('Manager@123'), phone: '9111111103', role: 'FOOD_MANAGER' },
  });

  // ── TechFest 2026 managers ────────────────────────────────────────────────
  const emTech = await prisma.user.create({
    data: { name: 'Priya Nair', email: 'em.techfest@college.edu', password: hash('Manager@123'), phone: '9222222201', role: 'EVENT_MANAGER' },
  });
  const rmTech = await prisma.user.create({
    data: { name: 'Vikram Singh', email: 'rm.techfest@college.edu', password: hash('Manager@123'), phone: '9222222202', role: 'REGISTRATION_MANAGER' },
  });
  const fmTech = await prisma.user.create({
    data: { name: 'Anjali Rao', email: 'fm.techfest@college.edu', password: hash('Manager@123'), phone: '9222222203', role: 'FOOD_MANAGER' },
  });

  // ── Participants ──────────────────────────────────────────────────────────
  const p1 = await prisma.user.create({ data: { name: 'Aditya Kumar',   email: 'aditya@student.edu',  password: hash('Test@123'), phone: '9500000001', role: 'PARTICIPANT' } });
  const p2 = await prisma.user.create({ data: { name: 'Meera Joshi',    email: 'meera@student.edu',   password: hash('Test@123'), phone: '9500000002', role: 'PARTICIPANT' } });
  const p3 = await prisma.user.create({ data: { name: 'Ravi Shankar',   email: 'ravi@student.edu',    password: hash('Test@123'), phone: '9500000003', role: 'PARTICIPANT' } });
  const p4 = await prisma.user.create({ data: { name: 'Divya Reddy',    email: 'divya@student.edu',   password: hash('Test@123'), phone: '9500000004', role: 'PARTICIPANT' } });
  const p5 = await prisma.user.create({ data: { name: 'Karan Shah',     email: 'karan@student.edu',   password: hash('Test@123'), phone: '9500000005', role: 'PARTICIPANT' } });
  const p6 = await prisma.user.create({ data: { name: 'Pooja Iyer',     email: 'pooja@student.edu',   password: hash('Test@123'), phone: '9500000006', role: 'PARTICIPANT' } });

  // ── Volunteers (user accounts first) ─────────────────────────────────────
  const v1u = await prisma.user.create({ data: { name: 'Sam Thomas',    email: 'sam@volunteer.edu',   password: hash('Vol@1234'), phone: '9600000001', role: 'VOLUNTEER' } });
  const v2u = await prisma.user.create({ data: { name: 'Nisha Patel',   email: 'nisha@volunteer.edu', password: hash('Vol@1234'), phone: '9600000002', role: 'VOLUNTEER' } });
  const v3u = await prisma.user.create({ data: { name: 'Dev Bose',      email: 'dev@volunteer.edu',   password: hash('Vol@1234'), phone: '9600000003', role: 'VOLUNTEER' } });
  const v4u = await prisma.user.create({ data: { name: 'Tara Menon',    email: 'tara@volunteer.edu',  password: hash('Vol@1234'), phone: '9600000004', role: 'VOLUNTEER' } });

  console.log('✅  Users created. Creating campus zones...\n');

  // ────────────────────────────────────────────────────────────────────────────
  // 2. CAMPUS ZONES
  // ────────────────────────────────────────────────────────────────────────────
  const zoneAuditorium  = await prisma.campusZone.create({ data: { name: 'Auditorium',      capacity: 500, createdById: admin.id } });
  const zoneSeminarA    = await prisma.campusZone.create({ data: { name: 'Seminar Hall A',  capacity: 150, createdById: admin.id } });
  const zoneSeminarB    = await prisma.campusZone.create({ data: { name: 'Seminar Hall B',  capacity: 100, createdById: admin.id } });
  const zoneFoodCourt   = await prisma.campusZone.create({ data: { name: 'Food Court',      capacity: 300, createdById: admin.id } });
  const zoneMainGate    = await prisma.campusZone.create({ data: { name: 'Main Gate',       capacity: 1000, createdById: admin.id } });
  const zoneLab         = await prisma.campusZone.create({ data: { name: 'Computer Lab',   capacity: 60,  createdById: admin.id } });

  console.log('✅  Zones created. Creating fests...\n');

  // ────────────────────────────────────────────────────────────────────────────
  // 3. FESTS
  // ────────────────────────────────────────────────────────────────────────────
  const ignite = await prisma.fest.create({
    data: {
      name: 'Ignite 2026',
      slug: 'ignite-2026',
      description: 'Annual cultural and technical fest of MCA Department',
      department: 'MCA Department',
      startDate: new Date('2026-08-15'),
      endDate: new Date('2026-08-17'),
      status: 'PUBLISHED',
      createdById: admin.id,
    },
  });

  const techfest = await prisma.fest.create({
    data: {
      name: 'TechFest 2026',
      slug: 'techfest-2026',
      description: 'Annual technical symposium by CSE Department',
      department: 'CSE Department',
      startDate: new Date('2026-09-10'),
      endDate: new Date('2026-09-12'),
      status: 'PUBLISHED',
      createdById: admin.id,
    },
  });

  // ── Assign zones to fests ─────────────────────────────────────────────────
  const fzAud   = await prisma.festZone.create({ data: { festId: ignite.id,   zoneId: zoneAuditorium.id, isShared: false } });
  const fzSemA  = await prisma.festZone.create({ data: { festId: ignite.id,   zoneId: zoneSeminarA.id,  isShared: false } });
  const fzSemB  = await prisma.festZone.create({ data: { festId: ignite.id,   zoneId: zoneSeminarB.id,  isShared: false } });
  const fzFood  = await prisma.festZone.create({ data: { festId: ignite.id,   zoneId: zoneFoodCourt.id, isShared: true  } });
  const fzGate  = await prisma.festZone.create({ data: { festId: ignite.id,   zoneId: zoneMainGate.id,  isShared: false } });

  const fzLab   = await prisma.festZone.create({ data: { festId: techfest.id, zoneId: zoneLab.id,        isShared: false } });
  const fzFood2 = await prisma.festZone.create({ data: { festId: techfest.id, zoneId: zoneFoodCourt.id,  isShared: true  } });
  const fzGate2 = await prisma.festZone.create({ data: { festId: techfest.id, zoneId: zoneMainGate.id,   isShared: true  } });

  // ── Assign managers ───────────────────────────────────────────────────────
  await prisma.festManager.createMany({
    data: [
      { festId: ignite.id,   userId: emIgnite.id, role: 'EVENT_MANAGER' },
      { festId: ignite.id,   userId: rmIgnite.id, role: 'REGISTRATION_MANAGER' },
      { festId: ignite.id,   userId: fmIgnite.id, role: 'FOOD_MANAGER' },
      { festId: techfest.id, userId: emTech.id,   role: 'EVENT_MANAGER' },
      { festId: techfest.id, userId: rmTech.id,   role: 'REGISTRATION_MANAGER' },
      { festId: techfest.id, userId: fmTech.id,   role: 'FOOD_MANAGER' },
    ],
  });

  console.log('✅  Fests, zones & managers created. Creating sub-events...\n');

  // ────────────────────────────────────────────────────────────────────────────
  // 4. SUB-EVENTS
  // ────────────────────────────────────────────────────────────────────────────
  const seCultural = await prisma.subEvent.create({ data: {
    festId: ignite.id, title: 'Cultural Night', description: 'Dance, drama & music performances',
    venue: 'Auditorium', date: new Date('2026-08-15'), startTime: '18:00', endTime: '21:00',
    fee: 100, maxParticipants: 400, status: 'ACTIVE', createdById: emIgnite.id,
  }});
  const seQuiz = await prisma.subEvent.create({ data: {
    festId: ignite.id, title: 'Technical Quiz', description: 'MCQ-based technical quiz',
    venue: 'Seminar Hall A', date: new Date('2026-08-16'), startTime: '10:00', endTime: '13:00',
    fee: 150, maxParticipants: 100, status: 'ACTIVE', createdById: emIgnite.id,
  }});
  const sePaper = await prisma.subEvent.create({ data: {
    festId: ignite.id, title: 'Paper Presentation', description: 'Research paper presentations',
    venue: 'Seminar Hall B', date: new Date('2026-08-17'), startTime: '10:00', endTime: '14:00',
    fee: 200, maxParticipants: 80, status: 'ACTIVE', createdById: emIgnite.id,
  }});
  const seHackathon = await prisma.subEvent.create({ data: {
    festId: ignite.id, title: 'Hackathon', description: '24-hour coding challenge',
    venue: 'Computer Lab', date: new Date('2026-08-16'), startTime: '09:00', endTime: '21:00',
    fee: 250, maxParticipants: 60, status: 'ACTIVE', createdById: emIgnite.id,
  }});

  // TechFest sub-events
  const seCodeSprint = await prisma.subEvent.create({ data: {
    festId: techfest.id, title: 'Code Sprint', description: 'Competitive programming contest',
    venue: 'Computer Lab', date: new Date('2026-09-10'), startTime: '09:00', endTime: '13:00',
    fee: 100, maxParticipants: 50, status: 'ACTIVE', createdById: emTech.id,
  }});
  const seWebDev = await prisma.subEvent.create({ data: {
    festId: techfest.id, title: 'Web Dev Challenge', description: 'Build a web app in 4 hours',
    venue: 'Computer Lab', date: new Date('2026-09-11'), startTime: '10:00', endTime: '14:00',
    fee: 150, maxParticipants: 40, status: 'ACTIVE', createdById: emTech.id,
  }});
  const seIdeathon = await prisma.subEvent.create({ data: {
    festId: techfest.id, title: 'Ideathon', description: 'Present your startup idea',
    venue: 'Seminar Hall A', date: new Date('2026-09-12'), startTime: '11:00', endTime: '15:00',
    fee: 0, maxParticipants: 30, status: 'ACTIVE', createdById: emTech.id,
  }});

  console.log('✅  Sub-events created. Creating food packages & stalls...\n');

  // ────────────────────────────────────────────────────────────────────────────
  // 5. FOOD PACKAGES
  // ────────────────────────────────────────────────────────────────────────────
  const fpFullDay   = await prisma.foodPackage.create({ data: { festId: ignite.id,   name: 'Full Day Pass',  price: 200, description: 'Breakfast, lunch & dinner all 3 days', createdById: fmIgnite.id } });
  const fpLunchOnly = await prisma.foodPackage.create({ data: { festId: ignite.id,   name: 'Lunch Only',     price: 80,  description: 'Lunch on event days only',              createdById: fmIgnite.id } });
  const fpSnack     = await prisma.foodPackage.create({ data: { festId: ignite.id,   name: 'Snacks Pack',    price: 50,  description: 'Evening snacks & tea/coffee',           createdById: fmIgnite.id } });

  const fpTechFull  = await prisma.foodPackage.create({ data: { festId: techfest.id, name: 'Full Day Meals', price: 180, description: 'All meals for 3 days',                 createdById: fmTech.id   } });
  const fpTechLunch = await prisma.foodPackage.create({ data: { festId: techfest.id, name: 'Lunch Pack',     price: 70,  description: 'Lunch only',                           createdById: fmTech.id   } });

  // ── Food stalls ──────────────────────────────────────────────────────────
  const stallMain   = await prisma.foodStall.create({ data: { festId: ignite.id,   zoneId: zoneFoodCourt.id, name: 'Main Counter',      createdById: fmIgnite.id } });
  const stallSnack  = await prisma.foodStall.create({ data: { festId: ignite.id,   zoneId: zoneFoodCourt.id, name: 'Snacks & Beverages', createdById: fmIgnite.id } });
  const stallTech   = await prisma.foodStall.create({ data: { festId: techfest.id, zoneId: zoneFoodCourt.id, name: 'TechFest Canteen',   createdById: fmTech.id   } });

  // ── Meal sessions (today & tomorrow so FM dashboard shows data) ──────────
  const today = new Date();
  const tomorrow = new Date(today); tomorrow.setDate(tomorrow.getDate() + 1);
  const fmt = (d) => d.toISOString().split('T')[0];

  const msBreakfast = await prisma.mealSession.create({ data: {
    festId: ignite.id, foodStallId: stallMain.id, name: 'Breakfast',
    date: today, startTime: '08:00', endTime: '09:30', createdById: fmIgnite.id,
  }});
  const msLunch = await prisma.mealSession.create({ data: {
    festId: ignite.id, foodStallId: stallMain.id, name: 'Lunch',
    date: today, startTime: '12:30', endTime: '14:00', createdById: fmIgnite.id,
  }});
  const msDinner = await prisma.mealSession.create({ data: {
    festId: ignite.id, foodStallId: stallMain.id, name: 'Dinner',
    date: today, startTime: '19:00', endTime: '21:00', createdById: fmIgnite.id,
  }});
  const msSnacks = await prisma.mealSession.create({ data: {
    festId: ignite.id, foodStallId: stallSnack.id, name: 'Evening Snacks',
    date: today, startTime: '16:00', endTime: '17:00', createdById: fmIgnite.id,
  }});

  console.log('✅  Food setup done. Creating registrations...\n');

  // ────────────────────────────────────────────────────────────────────────────
  // 6. REGISTRATIONS (mix of APPROVED and PENDING)
  // ────────────────────────────────────────────────────────────────────────────

  // ── p1: Aditya — APPROVED (Cultural Night + Quiz + Full Day Food) ─────────
  const qr1 = qrStr(p1.id, 1);
  const reg1 = await prisma.registration.create({ data: {
    participantId: p1.id, festId: ignite.id, foodPackageId: fpFullDay.id,
    totalAmount: 100 + 150 + 200, qrCode: qr1,
    status: 'APPROVED', approvedById: rmIgnite.id, approvedAt: new Date(),
  }});
  await prisma.registrationSubEvent.createMany({ data: [
    { registrationId: reg1.id, subEventId: seCultural.id },
    { registrationId: reg1.id, subEventId: seQuiz.id },
  ]});
  await prisma.payment.create({ data: {
    registrationId: reg1.id, utrNumber: 'UTR100000000001', amount: 100 + 150 + 200,
    status: 'VERIFIED', verifiedById: rmIgnite.id, verifiedAt: new Date(),
  }});

  // ── p2: Meera — APPROVED (Paper Presentation + Hackathon + Lunch food) ────
  const qr2 = qrStr(p2.id, 2);
  const reg2 = await prisma.registration.create({ data: {
    participantId: p2.id, festId: ignite.id, foodPackageId: fpLunchOnly.id,
    totalAmount: 200 + 250 + 80, qrCode: qr2,
    status: 'APPROVED', approvedById: rmIgnite.id, approvedAt: new Date(),
  }});
  await prisma.registrationSubEvent.createMany({ data: [
    { registrationId: reg2.id, subEventId: sePaper.id },
    { registrationId: reg2.id, subEventId: seHackathon.id },
  ]});
  await prisma.payment.create({ data: {
    registrationId: reg2.id, utrNumber: 'UTR100000000002', amount: 200 + 250 + 80,
    status: 'VERIFIED', verifiedById: rmIgnite.id, verifiedAt: new Date(),
  }});

  // ── p3: Ravi — PENDING (Cultural Night + Paper Presentation) ─────────────
  const reg3 = await prisma.registration.create({ data: {
    participantId: p3.id, festId: ignite.id,
    totalAmount: 100 + 200, status: 'PENDING',
  }});
  await prisma.registrationSubEvent.createMany({ data: [
    { registrationId: reg3.id, subEventId: seCultural.id },
    { registrationId: reg3.id, subEventId: sePaper.id },
  ]});
  await prisma.payment.create({ data: {
    registrationId: reg3.id, utrNumber: 'UTR100000000003', amount: 100 + 200, status: 'PENDING',
  }});

  // ── p4: Divya — PENDING (Full package: all events + Full Day food) ────────
  const reg4 = await prisma.registration.create({ data: {
    participantId: p4.id, festId: ignite.id, foodPackageId: fpFullDay.id,
    totalAmount: 100 + 150 + 200 + 250 + 200, status: 'PENDING',
  }});
  await prisma.registrationSubEvent.createMany({ data: [
    { registrationId: reg4.id, subEventId: seCultural.id },
    { registrationId: reg4.id, subEventId: seQuiz.id },
    { registrationId: reg4.id, subEventId: sePaper.id },
    { registrationId: reg4.id, subEventId: seHackathon.id },
  ]});
  await prisma.payment.create({ data: {
    registrationId: reg4.id, utrNumber: 'UTR100000000004', amount: 100 + 150 + 200 + 250 + 200, status: 'PENDING',
  }});

  // ── p5: Karan — APPROVED for TechFest (Code Sprint + Web Dev + Full Meals) ─
  const qr5 = qrStr(p5.id, 5);
  const reg5 = await prisma.registration.create({ data: {
    participantId: p5.id, festId: techfest.id, foodPackageId: fpTechFull.id,
    totalAmount: 100 + 150 + 180, qrCode: qr5,
    status: 'APPROVED', approvedById: rmTech.id, approvedAt: new Date(),
  }});
  await prisma.registrationSubEvent.createMany({ data: [
    { registrationId: reg5.id, subEventId: seCodeSprint.id },
    { registrationId: reg5.id, subEventId: seWebDev.id },
  ]});
  await prisma.payment.create({ data: {
    registrationId: reg5.id, utrNumber: 'UTR200000000001', amount: 100 + 150 + 180,
    status: 'VERIFIED', verifiedById: rmTech.id, verifiedAt: new Date(),
  }});

  // ── p6: Pooja — PENDING for TechFest (Ideathon only — free) ─────────────
  const reg6 = await prisma.registration.create({ data: {
    participantId: p6.id, festId: techfest.id,
    totalAmount: 0, status: 'PENDING',
  }});
  await prisma.registrationSubEvent.createMany({ data: [
    { registrationId: reg6.id, subEventId: seIdeathon.id },
  ]});
  await prisma.payment.create({ data: {
    registrationId: reg6.id, utrNumber: 'NOTX-FREE-EVENT', amount: 0, status: 'PENDING',
  }});

  console.log('✅  Registrations created. Creating volunteers...\n');

  // ────────────────────────────────────────────────────────────────────────────
  // 7. VOLUNTEERS
  // ────────────────────────────────────────────────────────────────────────────

  // v1 — APPROVED, assigned to Main Gate (ENTRY scan)
  const vol1 = await prisma.volunteer.create({ data: {
    userId: v1u.id, festId: ignite.id, universityId: 'MCA2024001',
    domain: 'SECURITY', status: 'APPROVED',
    approvedById: emIgnite.id, approvedAt: new Date(),
  }});
  await prisma.volunteerAssignment.create({ data: {
    volunteerId: vol1.id, festZoneId: fzGate.id,
    scanType: 'ENTRY', assignedById: emIgnite.id,
  }});

  // v2 — APPROVED, assigned to Food Court (FOOD scan)
  const vol2 = await prisma.volunteer.create({ data: {
    userId: v2u.id, festId: ignite.id, universityId: 'MCA2024002',
    domain: 'FOOD', status: 'APPROVED',
    approvedById: emIgnite.id, approvedAt: new Date(),
  }});
  await prisma.volunteerAssignment.create({ data: {
    volunteerId: vol2.id, festZoneId: fzFood.id,
    scanType: 'ATTENDANCE', assignedById: emIgnite.id,
  }});

  // v3 — PENDING (not yet approved)
  await prisma.volunteer.create({ data: {
    userId: v3u.id, festId: ignite.id, universityId: 'MCA2024003',
    domain: 'REGISTRATION_DESK', status: 'PENDING',
  }});

  // v4 — APPROVED for TechFest, assigned to gate (EXIT scan)
  const vol4 = await prisma.volunteer.create({ data: {
    userId: v4u.id, festId: techfest.id, universityId: 'CSE2024001',
    domain: 'TECHNICAL', status: 'APPROVED',
    approvedById: emTech.id, approvedAt: new Date(),
  }});
  await prisma.volunteerAssignment.create({ data: {
    volunteerId: vol4.id, festZoneId: fzGate2.id,
    scanType: 'ENTRY', assignedById: emTech.id,
  }});

  console.log('✅  Volunteers created. Adding some scan logs for crowd data...\n');

  // ────────────────────────────────────────────────────────────────────────────
  // 8. SCAN LOGS (so crowd monitoring shows live data)
  // ────────────────────────────────────────────────────────────────────────────
  await prisma.scanLog.createMany({
    data: [
      // p1 entered main gate
      { participantId: p1.id, registrationId: reg1.id, festZoneId: fzGate.id,  scanType: 'ENTRY',      scannedById: v1u.id },
      { participantId: p1.id, registrationId: reg1.id, festZoneId: fzAud.id,   scanType: 'ATTENDANCE', scannedById: v1u.id },
      // p2 entered and exited auditorium
      { participantId: p2.id, registrationId: reg2.id, festZoneId: fzGate.id,  scanType: 'ENTRY',      scannedById: v1u.id },
      { participantId: p2.id, registrationId: reg2.id, festZoneId: fzSemA.id,  scanType: 'ATTENDANCE', scannedById: v1u.id },
    ],
  });

  // ────────────────────────────────────────────────────────────────────────────
  // SUMMARY
  // ────────────────────────────────────────────────────────────────────────────
  console.log('\n🎉  Seed complete!\n');
  console.log('═══════════════════════════════════════════════════════════════════');
  console.log('  ADMIN');
  console.log('  Email: admin@crowdmgmt.com   Password: Admin@123');
  console.log('───────────────────────────────────────────────────────────────────');
  console.log('  IGNITE 2026 MANAGERS');
  console.log('  Event Mgr:        em.ignite@college.edu   / Manager@123');
  console.log('  Registration Mgr: rm.ignite@college.edu   / Manager@123');
  console.log('  Food Mgr:         fm.ignite@college.edu   / Manager@123');
  console.log('───────────────────────────────────────────────────────────────────');
  console.log('  TECHFEST 2026 MANAGERS');
  console.log('  Event Mgr:        em.techfest@college.edu / Manager@123');
  console.log('  Registration Mgr: rm.techfest@college.edu / Manager@123');
  console.log('  Food Mgr:         fm.techfest@college.edu / Manager@123');
  console.log('───────────────────────────────────────────────────────────────────');
  console.log('  PARTICIPANTS (password: Test@123 for all)');
  console.log('  aditya@student.edu  — Ignite APPROVED  (Cultural Night + Quiz)');
  console.log('  meera@student.edu   — Ignite APPROVED  (Paper Pres + Hackathon)');
  console.log('  ravi@student.edu    — Ignite PENDING   (Cultural Night + Paper)');
  console.log('  divya@student.edu   — Ignite PENDING   (All events)');
  console.log('  karan@student.edu   — TechFest APPROVED (Code Sprint + Web Dev)');
  console.log('  pooja@student.edu   — TechFest PENDING  (Ideathon)');
  console.log('───────────────────────────────────────────────────────────────────');
  console.log('  VOLUNTEERS (password: Vol@1234 for all)');
  console.log('  sam@volunteer.edu   — Ignite  APPROVED  — Main Gate (ENTRY scan)');
  console.log('  nisha@volunteer.edu — Ignite  APPROVED  — Food Court (ATTENDANCE)');
  console.log('  dev@volunteer.edu   — Ignite  PENDING   — (no assignment yet)');
  console.log('  tara@volunteer.edu  — TechFest APPROVED — Main Gate (ENTRY scan)');
  console.log('═══════════════════════════════════════════════════════════════════');
  console.log('\n  QR Codes for approved participants:');
  console.log(`  Aditya (reg #${reg1.id}): ${qr1}`);
  console.log(`  Meera  (reg #${reg2.id}): ${qr2}`);
  console.log(`  Karan  (reg #${reg5.id}): ${qr5}`);
  console.log('\n  Login at: http://localhost:3000/login (or :3001)\n');
}

main()
  .catch((e) => { console.error('❌ Seed failed:', e); process.exit(1); })
  .finally(() => prisma.$disconnect());
