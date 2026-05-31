/**
 * src/controllers/dashboard.controller.js
 * Role-specific dashboard data and live crowd monitoring.
 */

const prisma = require('../config/db');

// ─── Helper: today boundary ───────────────────────────────────────────────────

const getTodayBoundary = () => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  return { today, tomorrow };
};

// ─── Helper: parse HH:MM time ─────────────────────────────────────────────────

const parseTime = (timeStr) => {
  const [hours, minutes] = timeStr.split(':').map(Number);
  return { hours, minutes };
};

// ─── getAdminDashboard ────────────────────────────────────────────────────────

const getAdminDashboard = async (req, res) => {
  try {
    const [
      totalFests,
      totalParticipants,
      totalVolunteers,
      pendingRegistrations,
      approvedRegistrations,
      totalFoodRedemptions,
      fests,
    ] = await Promise.all([
      prisma.fest.count(),
      prisma.user.count({ where: { role: 'PARTICIPANT' } }),
      prisma.volunteer.count(),
      prisma.registration.count({ where: { status: 'PENDING' } }),
      prisma.registration.count({ where: { status: 'APPROVED' } }),
      prisma.foodRedemption.count(),
      prisma.fest.findMany({
        select: {
          id: true,
          name: true,
          status: true,
          _count: {
            select: {
              registrations: { where: { status: 'APPROVED' } },
              volunteers: { where: { status: 'APPROVED' } },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    const festsSummary = fests.map((f) => ({
      festName: f.name,
      festId: f.id,
      status: f.status,
      participantCount: f._count.registrations,
      volunteerCount: f._count.volunteers,
    }));

    return res.status(200).json({
      totalFests,
      totalParticipants,
      totalVolunteers,
      pendingRegistrations,
      approvedRegistrations,
      totalFoodRedemptions,
      festsSummary,
    });
  } catch (err) {
    throw err;
  }
};

// ─── getEventManagerDashboard ─────────────────────────────────────────────────

const getEventManagerDashboard = async (req, res) => {
  try {
    const festManager = await prisma.festManager.findFirst({
      where: { userId: req.user.id, role: 'EVENT_MANAGER' },
      include: { fest: true },
    });

    if (!festManager) {
      return res.status(404).json({ error: 'Not Found', message: 'No fest assignment found for this Event Manager' });
    }

    const festId = festManager.festId;

    const [totalSubEvents, totalRegistrations, totalVolunteers, pendingVolunteers, subEvents] = await Promise.all([
      prisma.subEvent.count({ where: { festId } }),
      prisma.registration.count({ where: { festId, status: 'APPROVED' } }),
      prisma.volunteer.count({ where: { festId, status: 'APPROVED' } }),
      prisma.volunteer.count({ where: { festId, status: 'PENDING' } }),
      prisma.subEvent.findMany({
        where: { festId },
        orderBy: { date: 'asc' },
        include: {
          _count: { select: { registrationSubEvents: true } },
        },
      }),
    ]);

    const subEventsSummary = subEvents.map((se) => ({
      id: se.id,
      title: se.title,
      date: se.date,
      venue: se.venue,
      status: se.status,
      registrationCount: se._count.registrationSubEvents,
    }));

    return res.status(200).json({
      festName: festManager.fest.name,
      festId,
      totalSubEvents,
      totalRegistrations,
      totalVolunteers,
      pendingVolunteers,
      subEventsSummary,
    });
  } catch (err) {
    throw err;
  }
};

// ─── getRegistrationManagerDashboard ─────────────────────────────────────────

const getRegistrationManagerDashboard = async (req, res) => {
  try {
    const festManager = await prisma.festManager.findFirst({
      where: { userId: req.user.id, role: 'REGISTRATION_MANAGER' },
      include: { fest: true },
    });

    if (!festManager) {
      return res.status(404).json({ error: 'Not Found', message: 'No fest assignment found for this Registration Manager' });
    }

    const festId = festManager.festId;
    const { today, tomorrow } = getTodayBoundary();

    const [approvedCount, rejectedCount, todayRegistrationCount, pendingRegistrations] = await Promise.all([
      prisma.registration.count({ where: { festId, status: 'APPROVED' } }),
      prisma.registration.count({ where: { festId, status: 'REJECTED' } }),
      prisma.registration.count({
        where: { festId, registeredAt: { gte: today, lt: tomorrow } },
      }),
      prisma.registration.findMany({
        where: { festId, status: 'PENDING' },
        orderBy: { registeredAt: 'asc' },
        include: {
          participant: { select: { id: true, name: true, email: true, phone: true } },
          payment: { select: { utrNumber: true, amount: true, submittedAt: true, status: true } },
          registrationSubEvents: {
            include: { subEvent: { select: { id: true, title: true, fee: true } } },
          },
        },
      }),
    ]);

    return res.status(200).json({
      festName: festManager.fest.name,
      festId,
      pendingRegistrations,
      pendingCount: pendingRegistrations.length,
      approvedCount,
      rejectedCount,
      todayRegistrations: todayRegistrationCount,
    });

  } catch (err) {
    throw err;
  }
};

// ─── getFoodManagerDashboard ──────────────────────────────────────────────────

const getFoodManagerDashboard = async (req, res) => {
  try {
    const festManager = await prisma.festManager.findFirst({
      where: { userId: req.user.id, role: 'FOOD_MANAGER' },
      include: { fest: true },
    });

    if (!festManager) {
      return res.status(404).json({ error: 'Not Found', message: 'No fest assignment found for this Food Manager' });
    }

    const festId = festManager.festId;
    const { today, tomorrow } = getTodayBoundary();
    const now = new Date();

    const [totalRedemptionsToday, todaySessions, stallActivity] = await Promise.all([
      // Total redemptions today
      prisma.foodRedemption.count({
        where: {
          registration: { festId },
          redeemedAt: { gte: today, lt: tomorrow },
        },
      }),
      // Today's meal sessions with redemption counts
      prisma.mealSession.findMany({
        where: {
          festId,
          date: { gte: today, lt: tomorrow },
        },
        include: {
          _count: {
            select: {
              foodRedemptions: {
                where: { redeemedAt: { gte: today, lt: tomorrow } },
              },
            },
          },
        },
        orderBy: { startTime: 'asc' },
      }),
      // Stall activity
      prisma.foodStall.findMany({
        where: { festId },
        include: {
          _count: {
            select: {
              foodRedemptions: {
                where: { redeemedAt: { gte: today, lt: tomorrow } },
              },
            },
          },
        },
      }),
    ]);

    const redemptionsBySession = todaySessions.map((s) => ({
      sessionId: s.id,
      sessionName: s.name,
      startTime: s.startTime,
      endTime: s.endTime,
      count: s._count.foodRedemptions,
    }));

    const stallActivityData = stallActivity.map((stall) => ({
      stallId: stall.id,
      stallName: stall.name,
      redemptionCount: stall._count.foodRedemptions,
    }));

    // Find active meal session right now
    const activeMealSession = todaySessions.find((session) => {
      const { hours: startH, minutes: startM } = parseTime(session.startTime);
      const { hours: endH, minutes: endM } = parseTime(session.endTime);

      const sessionDate = new Date(session.date);
      const start = new Date(sessionDate);
      start.setHours(startH, startM, 0, 0);
      const end = new Date(sessionDate);
      end.setHours(endH, endM, 0, 0);

      return now >= start && now <= end;
    });

    return res.status(200).json({
      festName: festManager.fest.name,
      festId,
      totalRedemptionsToday,
      redemptionsBySession,
      stallActivity: stallActivityData,
      activeMealSession: activeMealSession
        ? {
            id: activeMealSession.id,
            name: activeMealSession.name,
            startTime: activeMealSession.startTime,
            endTime: activeMealSession.endTime,
          }
        : null,
    });
  } catch (err) {
    throw err;
  }
};

// ─── getLiveCrowd ─────────────────────────────────────────────────────────────

const getLiveCrowd = async (req, res) => {
  const { festId } = req.params;
  const { today, tomorrow } = getTodayBoundary();

  try {
    const festZones = await prisma.festZone.findMany({
      where: { festId: parseInt(festId) },
      include: { zone: true },
    });

    if (festZones.length === 0) {
      return res.status(200).json({ crowd: [] });
    }

    // For each zone, compute ENTRY - EXIT for today from scan_logs
    const crowdData = await Promise.all(
      festZones.map(async (fz) => {
        const [entryCount, exitCount] = await Promise.all([
          prisma.scanLog.count({
            where: {
              festZoneId: fz.id,
              scanType: 'ENTRY',
              createdAt: { gte: today, lt: tomorrow },
            },
          }),
          prisma.scanLog.count({
            where: {
              festZoneId: fz.id,
              scanType: 'EXIT',
              createdAt: { gte: today, lt: tomorrow },
            },
          }),
        ]);

        const currentCount = Math.max(0, entryCount - exitCount);
        const capacity = fz.zone.capacity;
        const percentage = capacity > 0 ? Math.min(100, Math.round((currentCount / capacity) * 100)) : 0;

        let alertLevel;
        if (percentage >= 95) {
          alertLevel = 'RED';
        } else if (percentage >= 80) {
          alertLevel = 'YELLOW';
        } else {
          alertLevel = 'GREEN';
        }

        return {
          festZoneId: fz.id,
          zoneId: fz.zone.id,
          zoneName: fz.zone.name,
          capacity,
          currentCount,
          percentage,
          alertLevel,
          isShared: fz.isShared,
        };
      })
    );

    return res.status(200).json({ crowd: crowdData, updatedAt: new Date().toISOString() });
  } catch (err) {
    throw err;
  }
};

module.exports = {
  getAdminDashboard,
  getEventManagerDashboard,
  getRegistrationManagerDashboard,
  getFoodManagerDashboard,
  getLiveCrowd,
};
