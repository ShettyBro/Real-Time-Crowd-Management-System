/**
 * src/controllers/zone.controller.js
 * Manages campus zones (physical areas on campus).
 */

const { validationResult } = require('express-validator');
const prisma = require('../config/db');

// ─── getAllZones ───────────────────────────────────────────────────────────────

const getAllZones = async (req, res) => {
  try {
    const zones = await prisma.campusZone.findMany({
      orderBy: { name: 'asc' },
      include: {
        _count: { select: { festZones: true } },
        createdBy: { select: { id: true, name: true } },
      },
    });
    return res.status(200).json({ zones });
  } catch (err) {
    throw err;
  }
};

// ─── createZone ───────────────────────────────────────────────────────────────

const createZone = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({ error: 'Validation failed', details: errors.array() });
  }

  const { name, capacity } = req.body;

  try {
    const zone = await prisma.campusZone.create({
      data: {
        name,
        capacity: parseInt(capacity),
        status: 'ACTIVE',
        createdById: req.user.id,
      },
    });
    return res.status(201).json({ message: 'Campus zone created', zone });
  } catch (err) {
    throw err;
  }
};

// ─── updateZone ───────────────────────────────────────────────────────────────

const updateZone = async (req, res) => {
  const { id } = req.params;
  const { name, capacity, status } = req.body;

  try {
    const zone = await prisma.campusZone.findUnique({ where: { id: parseInt(id) } });
    if (!zone) {
      return res.status(404).json({ error: 'Not Found', message: 'Zone not found' });
    }

    const updated = await prisma.campusZone.update({
      where: { id: parseInt(id) },
      data: {
        ...(name && { name }),
        ...(capacity !== undefined && { capacity: parseInt(capacity) }),
        ...(status && { status }),
      },
    });

    return res.status(200).json({ message: 'Zone updated', zone: updated });
  } catch (err) {
    throw err;
  }
};

// ─── deleteZone ───────────────────────────────────────────────────────────────

const deleteZone = async (req, res) => {
  const { id } = req.params;

  try {
    const zone = await prisma.campusZone.findUnique({ where: { id: parseInt(id) } });
    if (!zone) {
      return res.status(404).json({ error: 'Not Found', message: 'Zone not found' });
    }

    // Check if zone is referenced by any festZone
    const festZoneCount = await prisma.festZone.count({ where: { zoneId: parseInt(id) } });
    if (festZoneCount > 0) {
      return res.status(400).json({
        error: 'Bad Request',
        message: `Cannot delete zone. It is assigned to ${festZoneCount} fest(s).`,
      });
    }

    await prisma.campusZone.delete({ where: { id: parseInt(id) } });

    return res.status(200).json({ message: 'Zone deleted successfully' });
  } catch (err) {
    throw err;
  }
};

module.exports = { getAllZones, createZone, updateZone, deleteZone };
