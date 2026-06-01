/**
 * src/controllers/volunteer.controller.js
 * Manages volunteer approval, rejection, and zone assignments.
 */

const prisma = require('../config/db');

// ─── Helper: verify event manager is assigned to fest ────────────────────────

const verifyEventManagerForFest = async (userId, festId) => {
  const assignment = await prisma.festManager.findFirst({
    where: { userId, festId: parseInt(festId), role: 'EVENT_MANAGER' },
  });
  return !!assignment;
};

// ─── scanType allowed per domain ──────────────────────────────────────────────

const DOMAIN_SCAN_TYPES = {
  SECURITY: ['ENTRY', 'EXIT'],
  FOOD: ['FOOD'],
  REGISTRATION_DESK: ['ATTENDANCE'],
  STAGE: ['ATTENDANCE', 'ENTRY'],
  TECHNICAL: ['ATTENDANCE', 'ENTRY'],
  PHOTOGRAPHY: ['ATTENDANCE', 'ENTRY'],
  HELP_DESK: ['ATTENDANCE', 'ENTRY'],
};

// ─── getFestVolunteers ────────────────────────────────────────────────────────

const getFestVolunteers = async (req, res) => {
  const { festId } = req.params;

  try {
    const isAssigned = await verifyEventManagerForFest(req.user.id, festId);
    if (!isAssigned) {
      return res.status(403).json({ error: 'Forbidden', message: 'You are not the Event Manager for this fest' });
    }

    const volunteers = await prisma.volunteer.findMany({
      where: { festId: parseInt(festId) },
      orderBy: { appliedAt: 'desc' },
      include: {
        user: { select: { id: true, name: true, email: true, phone: true } },
        approvedBy: { select: { id: true, name: true } },
        assignment: {
          include: {
            festZone: {
              include: { zone: { select: { id: true, name: true } } },
            },
          },
        },
      },
    });

    return res.status(200).json({ volunteers });
  } catch (err) {
    throw err;
  }
};

// ─── approveVolunteer ─────────────────────────────────────────────────────────

const approveVolunteer = async (req, res) => {
  const { id } = req.params;

  try {
    const volunteer = await prisma.volunteer.findUnique({ where: { id: parseInt(id) } });
    if (!volunteer) {
      return res.status(404).json({ error: 'Not Found', message: 'Volunteer not found' });
    }

    const isAssigned = await verifyEventManagerForFest(req.user.id, volunteer.festId);
    if (!isAssigned) {
      return res.status(403).json({ error: 'Forbidden', message: 'You are not the Event Manager for this fest' });
    }

    if (volunteer.status === 'APPROVED') {
      return res.status(400).json({ error: 'Bad Request', message: 'Volunteer is already approved' });
    }

    const updated = await prisma.volunteer.update({
      where: { id: parseInt(id) },
      data: {
        status: 'APPROVED',
        approvedById: req.user.id,
        approvedAt: new Date(),
      },
      include: {
        user: { select: { id: true, name: true, email: true } },
      },
    });

    return res.status(200).json({ message: 'Volunteer approved', volunteer: updated });
  } catch (err) {
    throw err;
  }
};

// ─── rejectVolunteer ──────────────────────────────────────────────────────────

const rejectVolunteer = async (req, res) => {
  const { id } = req.params;

  try {
    const volunteer = await prisma.volunteer.findUnique({ where: { id: parseInt(id) } });
    if (!volunteer) {
      return res.status(404).json({ error: 'Not Found', message: 'Volunteer not found' });
    }

    const isAssigned = await verifyEventManagerForFest(req.user.id, volunteer.festId);
    if (!isAssigned) {
      return res.status(403).json({ error: 'Forbidden', message: 'You are not the Event Manager for this fest' });
    }

    if (volunteer.status === 'REJECTED') {
      return res.status(400).json({ error: 'Bad Request', message: 'Volunteer is already rejected' });
    }

    const updated = await prisma.volunteer.update({
      where: { id: parseInt(id) },
      data: { status: 'REJECTED' },
      include: {
        user: { select: { id: true, name: true, email: true } },
      },
    });

    return res.status(200).json({ message: 'Volunteer rejected', volunteer: updated });
  } catch (err) {
    throw err;
  }
};

// ─── assignVolunteer ──────────────────────────────────────────────────────────

const assignVolunteer = async (req, res) => {
  const { id } = req.params;
  const { festZoneId, scanType } = req.body;

  if (!festZoneId || !scanType) {
    return res.status(400).json({ error: 'Bad Request', message: 'festZoneId and scanType are required' });
  }

  try {
    const volunteer = await prisma.volunteer.findUnique({
      where: { id: parseInt(id) },
      include: { assignment: true },
    });

    if (!volunteer) {
      return res.status(404).json({ error: 'Not Found', message: 'Volunteer not found' });
    }

    // Event manager must manage this volunteer's fest
    const isAssigned = await verifyEventManagerForFest(req.user.id, volunteer.festId);
    if (!isAssigned) {
      return res.status(403).json({ error: 'Forbidden', message: 'You are not the Event Manager for this fest' });
    }

    if (volunteer.status !== 'APPROVED') {
      return res.status(400).json({ error: 'Bad Request', message: 'Volunteer must be approved before assignment' });
    }

    // Validate festZone belongs to same fest
    const festZone = await prisma.festZone.findFirst({
      where: { id: parseInt(festZoneId), festId: volunteer.festId },
      include: { zone: true },
    });
    if (!festZone) {
      return res.status(404).json({ error: 'Not Found', message: 'FestZone not found or does not belong to this fest' });
    }

    // Validate scanType matches domain
    const allowedScanTypes = DOMAIN_SCAN_TYPES[volunteer.domain] || ['ATTENDANCE', 'ENTRY'];
    if (!allowedScanTypes.includes(scanType)) {
      return res.status(400).json({
        error: 'Bad Request',
        message: `Domain "${volunteer.domain}" only allows scan types: ${allowedScanTypes.join(', ')}. Got: ${scanType}`,
      });
    }

    // Upsert volunteer assignment
    let assignment;
    if (volunteer.assignment) {
      assignment = await prisma.volunteerAssignment.update({
        where: { id: volunteer.assignment.id },
        data: {
          festZoneId: parseInt(festZoneId),
          scanType,
          assignedById: req.user.id,
          assignedAt: new Date(),
        },
        include: {
          festZone: { include: { zone: true } },
        },
      });
    } else {
      assignment = await prisma.volunteerAssignment.create({
        data: {
          volunteerId: parseInt(id),
          festZoneId: parseInt(festZoneId),
          scanType,
          assignedById: req.user.id,
        },
        include: {
          festZone: { include: { zone: true } },
        },
      });
    }

    return res.status(200).json({
      message: 'Volunteer assigned successfully',
      assignment,
    });
  } catch (err) {
    throw err;
  }
};

// ─── getMyAssignment ──────────────────────────────────────────────────────────

const getMyAssignment = async (req, res) => {
  try {
    const volunteer = await prisma.volunteer.findFirst({
      where: { userId: req.user.id, status: 'APPROVED' },
      include: {
        fest: { select: { id: true, name: true, slug: true, startDate: true, endDate: true } },
        assignment: {
          include: {
            festZone: {
              include: {
                zone: { select: { id: true, name: true, capacity: true } },
              },
            },
          },
        },
      },
    });

    if (!volunteer) {
      return res.status(404).json({ error: 'Not Found', message: 'No approved volunteer profile found' });
    }

    if (!volunteer.assignment) {
      return res.status(200).json({
        message: 'You are approved but not yet assigned to a zone',
        volunteer: {
          id: volunteer.id,
          domain: volunteer.domain,
          status: volunteer.status,
          fest: volunteer.fest,
        },
        assignment: null,
      });
    }

    // If FOOD type, get stall info for the zone
    let stallInfo = null;
    if (volunteer.assignment.scanType === 'FOOD') {
      stallInfo = await prisma.foodStall.findFirst({
        where: { festId: volunteer.festId, zoneId: volunteer.assignment.festZone.zoneId },
        include: {
          mealSessions: {
            orderBy: { startTime: 'asc' },
          },
        },
      });
    }

    return res.status(200).json({
      volunteer: {
        id: volunteer.id,
        domain: volunteer.domain,
        status: volunteer.status,
        fest: volunteer.fest,
      },
      assignment: {
        id: volunteer.assignment.id,
        scanType: volunteer.assignment.scanType,
        assignedAt: volunteer.assignment.assignedAt,
        zone: volunteer.assignment.festZone.zone,
        festZoneId: volunteer.assignment.festZoneId,
      },
      stallInfo,
    });
  } catch (err) {
    throw err;
  }
};

// ─── deleteVolunteer ──────────────────────────────────────────────────────

const deleteVolunteer = async (req, res, next) => {
  const { id } = req.params;
  try {
    const volunteer = await prisma.volunteer.findUnique({
      where: { id: parseInt(id) },
      include: {
        fest: { select: { id: true } },
        assignment: true,
      },
    });

    if (!volunteer) {
      return res.status(404).json({ error: 'Not Found', message: 'Volunteer not found' });
    }

    // Only allow EVENT_MANAGER to delete volunteers from their own fest
    const festManager = await prisma.festManager.findFirst({
      where: { userId: req.user.id, festId: volunteer.festId, role: 'EVENT_MANAGER' },
    });
    if (!festManager) {
      return res.status(403).json({ error: 'Forbidden', message: 'You are not the Event Manager for this fest' });
    }

    // Delete assignment first if exists
    if (volunteer.assignment) {
      await prisma.volunteerAssignment.delete({ where: { volunteerId: volunteer.id } });
    }

    await prisma.volunteer.delete({ where: { id: volunteer.id } });

    return res.status(200).json({ message: 'Volunteer removed successfully' });
  } catch (err) {
    next(err);
  }
};


const getScanHistory = async (req, res, next) => {
  try {
    const volunteer = await prisma.volunteer.findFirst({
      where: { userId: req.user.id },
    });
    if (!volunteer) {
      return res.status(404).json({ error: 'Not Found', message: 'Volunteer profile not found' });
    }

    const logs = await prisma.scanLog.findMany({
      where: { scannedById: req.user.id },
      orderBy: { createdAt: 'desc' },
      take: 100,
      include: {
        participant: { select: { id: true, name: true, email: true } },
        registration: {
          include: {
            fest: { select: { id: true, name: true } },
          },
        },
        festZone: {
          include: { zone: { select: { id: true, name: true } } },
        },
      },
    });

    const formatted = logs.map((log) => ({
      id: log.id,
      scanType: log.scanType,
      timestamp: log.createdAt,
      participant: log.participant
        ? { id: log.participant.id, name: log.participant.name, email: log.participant.email }
        : null,
      fest: log.registration?.fest?.name || null,
      zone: log.festZone?.zone?.name || null,
    }));

    return res.status(200).json({ scanHistory: formatted });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getFestVolunteers,
  approveVolunteer,
  rejectVolunteer,
  assignVolunteer,
  getMyAssignment,
  getScanHistory,
  deleteVolunteer,
};
