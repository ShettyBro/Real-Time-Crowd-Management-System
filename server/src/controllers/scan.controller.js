/**
 * src/controllers/scan.controller.js
 * The core QR scanning controller. Handles ENTRY, EXIT, ATTENDANCE, and FOOD scan types.
 * This is the most critical module in the system.
 */

const prisma = require('../config/db');

// ─── Shared helper: today boundaries (IST-safe) ────────────────────────────────
const getTodayBoundary = () => {
  const now = new Date();
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  return { today, tomorrow };
};

// ─── Helper: Parse HH:MM string into hours and minutes ────────────────────────

const parseTime = (timeStr) => {
  const [hours, minutes] = timeStr.split(':').map(Number);
  return { hours, minutes };
};

// ─── Helper: Check if current time is within a session window ─────────────────

const isSessionActive = (session, now) => {
  const { hours: startH, minutes: startM } = parseTime(session.startTime);
  const { hours: endH, minutes: endM } = parseTime(session.endTime);

  const sessionDate = new Date(session.date);
  const sessionStart = new Date(sessionDate);
  sessionStart.setHours(startH, startM, 0, 0);
  const sessionEnd = new Date(sessionDate);
  sessionEnd.setHours(endH, endM, 0, 0);

  return now >= sessionStart && now <= sessionEnd;
};

// ─── scan ─────────────────────────────────────────────────────────────────────

const scan = async (req, res) => {
  const { qrData } = req.body;

  if (!qrData) {
    return res.status(400).json({ error: 'Bad Request', message: 'qrData is required' });
  }

  // ── Step 1: Parse QR data ──────────────────────────────────────────────────────
  // Supports two formats:
  //   1. DB format (current): "QR-{participantId}-{registrationId}-{hex}"  e.g. "QR-27-8-01eec052"
  //   2. Legacy JSON format:  "{\"participantId\":27,\"registrationId\":8}"
  let participantId, registrationId, rawQrCode;

  const qrStr = typeof qrData === 'string' ? qrData.trim() : '';

  if (qrStr.startsWith('QR-')) {
    // ── DB format: QR-{pId}-{rId}-{hex} ──────────────────────────────────────
    const parts = qrStr.split('-');
    // parts: ['QR', '{pId}', '{rId}', '{hex}']
    if (parts.length < 4 || isNaN(parts[1]) || isNaN(parts[2])) {
      return res.status(400).json({ error: 'Bad Request', message: 'Invalid QR Code format' });
    }
    participantId = parseInt(parts[1]);
    registrationId = parseInt(parts[2]);
    rawQrCode = qrStr; // we’ll verify this against the DB value
  } else {
    // ── Legacy JSON format ────────────────────────────────────────────────────
    try {
      const parsedQR = typeof qrData === 'object' ? qrData : JSON.parse(qrStr);
      participantId = parseInt(parsedQR.participantId);
      registrationId = parseInt(parsedQR.registrationId);
      rawQrCode = null; // no integrity check for legacy JSON
    } catch {
      return res.status(400).json({ error: 'Bad Request', message: 'Invalid QR Code — cannot parse data' });
    }
  }

  if (!participantId || !registrationId || isNaN(participantId) || isNaN(registrationId)) {
    return res.status(400).json({ error: 'Bad Request', message: 'Invalid QR Code — missing required fields' });
  }

  try {
    // ── Step 2: Get volunteer's assignment ──────────────────────────────────
    const volunteer = await prisma.volunteer.findFirst({
      where: { userId: req.user.id, status: 'APPROVED' },
    });
    if (!volunteer) {
      return res.status(403).json({ error: 'Forbidden', message: 'Volunteer not approved' });
    }

    const volunteerAssignment = await prisma.volunteerAssignment.findUnique({
      where: { volunteerId: volunteer.id },
      include: {
        festZone: {
          include: {
            zone: true,
            fest: true,
          },
        },
      },
    });
    if (!volunteerAssignment) {
      return res.status(403).json({
        error: 'Forbidden',
        message: 'No assignment found. Contact Event Manager.',
      });
    }

    const { festZone, scanType } = volunteerAssignment;
    const campusZone = festZone.zone;
    const assignedFest = festZone.fest;

    // ── Step 3: Find and validate registration ──────────────────────────────
    const registration = await prisma.registration.findUnique({
      where: { id: parseInt(registrationId) },
      include: {
        participant: { select: { id: true, name: true, email: true } },
        fest: { select: { id: true, name: true } },
        registrationSubEvents: {
          include: {
            subEvent: { select: { id: true, title: true, date: true } },
          },
        },
      },
    });

    if (!registration) {
      return res.status(400).json({ error: 'Bad Request', message: 'Invalid QR — registration not found' });
    }

    if (registration.participantId !== parseInt(participantId)) {
      return res.status(400).json({ error: 'Bad Request', message: 'Invalid QR — participant mismatch' });
    }

    // ── QR Code integrity check (DB format only) ─────────────────────────────
    // Verify the full QR string matches the one stored in the DB
    if (rawQrCode && registration.qrCode && rawQrCode !== registration.qrCode) {
      return res.status(400).json({ error: 'Bad Request', message: 'Invalid QR — QR code does not match registration' });
    }

    if (registration.status !== 'APPROVED') {
      return res.status(400).json({
        error: 'Bad Request',
        message: `Registration not approved. Status: ${registration.status}`,
      });
    }

    // ── Step 4: Verify same fest ────────────────────────────────────────────
    if (registration.festId !== assignedFest.id) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'QR does not belong to this fest',
      });
    }

    const { today, tomorrow } = getTodayBoundary();
    const participantName = registration.participant.name;
    const zoneName = campusZone.name;

    // ── Step 5: Handle scan type ────────────────────────────────────────────

    // ──── ENTRY ──────────────────────────────────────────────────────────────
    if (scanType === 'ENTRY') {
      // Count today's entries and exits for this registration in this zone
      const todayEntries = await prisma.scanLog.count({
        where: {
          registrationId: parseInt(registrationId),
          festZoneId: festZone.id,
          scanType: 'ENTRY',
          createdAt: { gte: today, lt: tomorrow },
        },
      });
      const todayExits = await prisma.scanLog.count({
        where: {
          registrationId: parseInt(registrationId),
          festZoneId: festZone.id,
          scanType: 'EXIT',
          createdAt: { gte: today, lt: tomorrow },
        },
      });

      if (todayEntries > todayExits) {
        return res.status(200).json({
          success: false,
          scanStatus: 'ALREADY_DONE',
          message: 'Already inside venue',
          detail: 'This participant has already entered and not yet exited. They must exit before re-entry.',
          participantName,
          zoneName,
          scanType: 'ENTRY',
        });
      }

      await prisma.scanLog.create({
        data: {
          participantId: parseInt(participantId),
          registrationId: parseInt(registrationId),
          festZoneId: festZone.id,
          scanType: 'ENTRY',
          scannedById: req.user.id,
        },
      });

      return res.status(200).json({
        success: true,
        message: 'Entry recorded successfully',
        participantName,
        zoneName,
        scanType: 'ENTRY',
        timestamp: new Date().toISOString(),
      });
    }

    // ──── EXIT ───────────────────────────────────────────────────────────────
    if (scanType === 'EXIT') {
      // Check there is an ENTRY scan for this fest (any zone) today
      const anyEntryToday = await prisma.scanLog.findFirst({
        where: {
          registrationId: parseInt(registrationId),
          scanType: 'ENTRY',
          festZone: { festId: assignedFest.id },
          createdAt: { gte: today, lt: tomorrow },
        },
      });

      if (!anyEntryToday) {
        return res.status(200).json({
          success: false,
          scanStatus: 'ALREADY_DONE',
          message: 'No entry record found',
          detail: 'This participant has no entry record for today. They must enter before exiting.',
          participantName,
          zoneName,
          scanType: 'EXIT',
        });
      }

      await prisma.scanLog.create({
        data: {
          participantId: parseInt(participantId),
          registrationId: parseInt(registrationId),
          festZoneId: festZone.id,
          scanType: 'EXIT',
          scannedById: req.user.id,
        },
      });

      return res.status(200).json({
        success: true,
        message: 'Exit recorded successfully',
        participantName,
        zoneName,
        scanType: 'EXIT',
        timestamp: new Date().toISOString(),
      });
    }

    // ──── ATTENDANCE ──────────────────────────────────────────────────────────
    if (scanType === 'ATTENDANCE') {
      // Check if attendance already marked in this zone for this registration
      const existingAttendance = await prisma.scanLog.findFirst({
        where: {
          registrationId: parseInt(registrationId),
          festZoneId: festZone.id,
          scanType: 'ATTENDANCE',
        },
      });

      if (existingAttendance) {
        return res.status(200).json({
          success: false,
          scanStatus: 'ALREADY_DONE',
          message: 'Attendance already marked',
          detail: 'This participant has already been marked present in this zone.',
          participantName,
          zoneName,
          scanType: 'ATTENDANCE',
        });
      }

      // Create attendance scan log
      await prisma.scanLog.create({
        data: {
          participantId: parseInt(participantId),
          registrationId: parseInt(registrationId),
          festZoneId: festZone.id,
          scanType: 'ATTENDANCE',
          scannedById: req.user.id,
        },
      });

      // Generate certificates for sub-events happening today that the participant registered for
      const todayDate = new Date();
      todayDate.setHours(0, 0, 0, 0);
      const tomorrowDate = new Date(todayDate);
      tomorrowDate.setDate(tomorrowDate.getDate() + 1);

      const todaySubEvents = registration.registrationSubEvents
        .filter((rse) => {
          const seDate = new Date(rse.subEvent.date);
          seDate.setHours(0, 0, 0, 0);
          return seDate.getTime() === todayDate.getTime();
        })
        .map((rse) => rse.subEvent);

      const createdCertificates = [];
      for (const subEvent of todaySubEvents) {
        const existingCert = await prisma.certificate.findFirst({
          where: { registrationId: parseInt(registrationId), subEventId: subEvent.id },
        });

        if (!existingCert) {
          const certId = `CERT-${assignedFest.id}-${subEvent.id}-${parseInt(registrationId)}-${Date.now()}`;
          const cert = await prisma.certificate.create({
            data: {
              registrationId: parseInt(registrationId),
              subEventId: subEvent.id,
              certificateId: certId,
            },
          });
          createdCertificates.push({ certId, subEventTitle: subEvent.title });
        }
      }

      return res.status(200).json({
        success: true,
        message: 'Attendance marked successfully',
        participantName,
        zoneName,
        scanType: 'ATTENDANCE',
        certificatesGenerated: createdCertificates.length,
        certificates: createdCertificates,
        timestamp: new Date().toISOString(),
      });
    }

    // ──── FOOD ────────────────────────────────────────────────────────────────
    if (scanType === 'FOOD') {
      // Check food package
      if (!registration.foodPackageId) {
        return res.status(400).json({
          error: 'Bad Request',
          message: 'No food package purchased with this registration',
        });
      }

      // Find active meal session right now
      const now = new Date();
      const allSessions = await prisma.mealSession.findMany({
        where: {
          festId: assignedFest.id,
          date: { gte: today, lt: tomorrow },
        },
        include: {
          foodStall: { select: { id: true, name: true, zoneId: true } },
        },
      });

      const activeSession = allSessions.find((session) => isSessionActive(session, now));

      if (!activeSession) {
        return res.status(400).json({
          error: 'Bad Request',
          message: 'No active meal session right now. Please try during a scheduled meal time.',
        });
      }

      // Check food already redeemed for this session (DB-level unique constraint + code check)
      const existingRedemption = await prisma.foodRedemption.findUnique({
        where: {
          registrationId_mealSessionId: {
            registrationId: parseInt(registrationId),
            mealSessionId: activeSession.id,
          },
        },
      });

      if (existingRedemption) {
        return res.status(200).json({
          success: false,
          scanStatus: 'ALREADY_DONE',
          message: `Meal already redeemed`,
          detail: `This participant already collected their "${activeSession.name}" meal for this session.`,
          participantName,
          zoneName,
          scanType: 'FOOD',
          mealName: activeSession.name,
        });
      }

      // Create food redemption and scan log in a transaction
      await prisma.$transaction(async (tx) => {
        await tx.foodRedemption.create({
          data: {
            registrationId: parseInt(registrationId),
            mealSessionId: activeSession.id,
            foodStallId: activeSession.foodStall.id,
            redeemedById: req.user.id,
          },
        });

        await tx.scanLog.create({
          data: {
            participantId: parseInt(participantId),
            registrationId: parseInt(registrationId),
            festZoneId: festZone.id,
            scanType: 'FOOD',
            scannedById: req.user.id,
          },
        });
      });

      return res.status(200).json({
        success: true,
        message: 'Food redeemed successfully',
        participantName,
        mealName: activeSession.name,
        stallName: activeSession.foodStall.name,
        zoneName,
        scanType: 'FOOD',
        timestamp: new Date().toISOString(),
      });
    }

    // Fallback (should never reach here)
    return res.status(400).json({ error: 'Bad Request', message: `Unknown scan type: ${scanType}` });
  } catch (err) {
    throw err;
  }
};

// ─── getAssignment ────────────────────────────────────────────────────────────

const getAssignment = async (req, res, next) => {
  try {
    const volunteer = await prisma.volunteer.findFirst({
      where: { userId: req.user.id },
      include: {
        user: { select: { id: true, name: true, email: true } },
        fest: { select: { id: true, name: true, slug: true } },
      },
    });

    if (!volunteer) {
      return res.status(404).json({ error: 'Not Found', message: 'No volunteer profile found' });
    }

    // Return pending status clearly so dashboard can show correct message
    if (volunteer.status === 'PENDING') {
      return res.status(200).json({
        status: 'PENDING',
        message: 'Your application is pending approval by the Event Manager.',
        volunteer: {
          id: volunteer.id,
          name: volunteer.user.name,
          domain: volunteer.domain,
          festName: volunteer.fest?.name,
        },
        assignment: null,
      });
    }

    if (volunteer.status === 'REJECTED') {
      return res.status(200).json({
        status: 'REJECTED',
        message: 'Your volunteer application was rejected.',
        volunteer: {
          id: volunteer.id,
          name: volunteer.user.name,
          domain: volunteer.domain,
          festName: volunteer.fest?.name,
        },
        assignment: null,
      });
    }

    const assignment = await prisma.volunteerAssignment.findUnique({
      where: { volunteerId: volunteer.id },
      include: {
        festZone: {
          include: {
            zone: { select: { id: true, name: true, capacity: true } },
          },
        },
      },
    });

    if (!assignment) {
      return res.status(200).json({
        status: 'APPROVED_NOT_ASSIGNED',
        message: 'You are approved but not yet assigned to a zone. Contact your Event Manager.',
        volunteer: {
          id: volunteer.id,
          name: volunteer.user.name,
          domain: volunteer.domain,
          festName: volunteer.fest?.name,
          festId: volunteer.festId,
        },
        assignment: null,
      });
    }

    return res.status(200).json({
      status: 'ASSIGNED',
      volunteer: {
        id: volunteer.id,
        name: volunteer.user.name,
        domain: volunteer.domain,
        festName: volunteer.fest?.name,
        festId: volunteer.festId,
      },
      assignment: {
        id: assignment.id,
        scanType: assignment.scanType,
        assignedAt: assignment.assignedAt,
        festZoneId: assignment.festZoneId,
        zone: assignment.festZone.zone,
      },
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { scan, getAssignment };
