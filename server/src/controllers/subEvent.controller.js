/**
 * src/controllers/subEvent.controller.js
 * Manages sub-events within a fest.
 */

const { validationResult } = require('express-validator');
const prisma = require('../config/db');

// ─── Helper: verify event manager is assigned to fest ────────────────────────

const verifyEventManagerForFest = async (userId, festId) => {
  const assignment = await prisma.festManager.findFirst({
    where: { userId, festId: parseInt(festId), role: 'EVENT_MANAGER' },
  });
  return !!assignment;
};

// ─── getSubEvents ─────────────────────────────────────────────────────────────

const getSubEvents = async (req, res) => {
  const { festId } = req.params;

  try {
    const fest = await prisma.fest.findUnique({ where: { id: parseInt(festId) } });
    if (!fest) {
      return res.status(404).json({ error: 'Not Found', message: 'Fest not found' });
    }

    // Event managers must be assigned to this fest
    if (req.user.role === 'EVENT_MANAGER') {
      const isAssigned = await verifyEventManagerForFest(req.user.id, festId);
      if (!isAssigned) {
        return res.status(403).json({ error: 'Forbidden', message: 'You are not assigned to this fest' });
      }
    }

    const subEvents = await prisma.subEvent.findMany({
      where: { festId: parseInt(festId) },
      orderBy: { date: 'asc' },
      include: {
        _count: { select: { registrationSubEvents: true } },
        createdBy: { select: { id: true, name: true } },
      },
    });

    return res.status(200).json({ subEvents });
  } catch (err) {
    throw err;
  }
};

// ─── createSubEvent ───────────────────────────────────────────────────────────

const createSubEvent = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({ error: 'Validation failed', details: errors.array() });
  }

  const { festId } = req.params;
  const { title, description, venue, date, startTime, endTime, fee, maxParticipants } = req.body;

  try {
    // Verify event manager is assigned to this fest
    const isAssigned = await verifyEventManagerForFest(req.user.id, festId);
    if (!isAssigned) {
      return res.status(403).json({ error: 'Forbidden', message: 'You are not the Event Manager for this fest' });
    }

    const fest = await prisma.fest.findUnique({ where: { id: parseInt(festId) } });
    if (!fest) {
      return res.status(404).json({ error: 'Not Found', message: 'Fest not found' });
    }

    const subEvent = await prisma.subEvent.create({
      data: {
        festId: parseInt(festId),
        title,
        description: description || null,
        venue: venue || null,
        date: new Date(date),
        startTime,
        endTime,
        fee: fee ? parseFloat(fee) : 0,
        maxParticipants: maxParticipants ? parseInt(maxParticipants) : null,
        status: 'ACTIVE',
        createdById: req.user.id,
      },
    });

    return res.status(201).json({ message: 'Sub-event created successfully', subEvent });
  } catch (err) {
    throw err;
  }
};

// ─── updateSubEvent ───────────────────────────────────────────────────────────

const updateSubEvent = async (req, res) => {
  const { id } = req.params;
  const { title, description, venue, date, startTime, endTime, fee, maxParticipants, status } = req.body;

  try {
    const subEvent = await prisma.subEvent.findUnique({
      where: { id: parseInt(id) },
    });
    if (!subEvent) {
      return res.status(404).json({ error: 'Not Found', message: 'Sub-event not found' });
    }

    // Verify manager owns this sub-event's fest
    const isAssigned = await verifyEventManagerForFest(req.user.id, subEvent.festId);
    if (!isAssigned) {
      return res.status(403).json({ error: 'Forbidden', message: 'You are not the Event Manager for this fest' });
    }

    const updated = await prisma.subEvent.update({
      where: { id: parseInt(id) },
      data: {
        ...(title && { title }),
        ...(description !== undefined && { description }),
        ...(venue !== undefined && { venue }),
        ...(date && { date: new Date(date) }),
        ...(startTime && { startTime }),
        ...(endTime && { endTime }),
        ...(fee !== undefined && { fee: parseFloat(fee) }),
        ...(maxParticipants !== undefined && { maxParticipants: maxParticipants ? parseInt(maxParticipants) : null }),
        ...(status && { status }),
      },
    });

    return res.status(200).json({ message: 'Sub-event updated successfully', subEvent: updated });
  } catch (err) {
    throw err;
  }
};

// ─── deleteSubEvent ───────────────────────────────────────────────────────────

const deleteSubEvent = async (req, res) => {
  const { id } = req.params;

  try {
    const subEvent = await prisma.subEvent.findUnique({
      where: { id: parseInt(id) },
    });
    if (!subEvent) {
      return res.status(404).json({ error: 'Not Found', message: 'Sub-event not found' });
    }

    // Verify manager owns this sub-event's fest
    const isAssigned = await verifyEventManagerForFest(req.user.id, subEvent.festId);
    if (!isAssigned) {
      return res.status(403).json({ error: 'Forbidden', message: 'You are not the Event Manager for this fest' });
    }

    // Check no registrations exist for this sub-event
    const registrationCount = await prisma.registrationSubEvent.count({
      where: { subEventId: parseInt(id) },
    });
    if (registrationCount > 0) {
      return res.status(400).json({
        error: 'Bad Request',
        message: `Cannot delete sub-event. ${registrationCount} registration(s) exist for this event.`,
      });
    }

    await prisma.subEvent.delete({ where: { id: parseInt(id) } });

    return res.status(200).json({ message: 'Sub-event deleted successfully' });
  } catch (err) {
    throw err;
  }
};

module.exports = { getSubEvents, createSubEvent, updateSubEvent, deleteSubEvent };
