/**
 * src/controllers/fest.controller.js
 * Handles all fest-level operations: CRUD, zone assignment, manager assignment.
 */

const { validationResult } = require('express-validator');
const prisma = require('../config/db');

// ─── Helper: slugify ──────────────────────────────────────────────────────────

const slugify = (text) => {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[\s_]+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
};

// ─── getAllFests ──────────────────────────────────────────────────────────────

const getAllFests = async (req, res) => {
  try {
    const fests = await prisma.fest.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        _count: { select: { subEvents: true, registrations: true, volunteers: true } },
        festManagers: {
          include: { user: { select: { id: true, name: true, email: true, role: true } } },
        },
        createdBy: { select: { id: true, name: true, email: true } },
      },
    });
    return res.status(200).json({ fests });
  } catch (err) {
    throw err;
  }
};

// ─── getPublishedFests (public — no auth) ─────────────────────────────────────

const getPublishedFests = async (req, res) => {
  try {
    const fests = await prisma.fest.findMany({
      where: { status: { in: ['PUBLISHED', 'ONGOING'] } },
      orderBy: { startDate: 'asc' },
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        department: true,
        startDate: true,
        endDate: true,
        status: true,
        _count: {
          select: { registrations: true, subEvents: true },
        },
      },
    });
    return res.status(200).json({ fests });
  } catch (err) {
    throw err;
  }
};

// ─── getFestBySlug (public) ───────────────────────────────────────────────────


const getFestBySlug = async (req, res) => {
  const { slug } = req.params;
  try {
    const fest = await prisma.fest.findUnique({
      where: { slug },
      include: {
        subEvents: {
          where: {
            status: 'ACTIVE',
            date: { gte: new Date() },
          },
          orderBy: { date: 'asc' },
        },
        foodPackages: true,
      },
    });

    if (!fest) {
      return res.status(404).json({ error: 'Not Found', message: 'Fest not found' });
    }

    return res.status(200).json({ fest });
  } catch (err) {
    throw err;
  }
};

// ─── createFest ───────────────────────────────────────────────────────────────

const createFest = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({ error: 'Validation failed', details: errors.array() });
  }

  let { name, slug, description, department, startDate, endDate } = req.body;

  // Auto-generate slug from name if not provided
  if (!slug) {
    slug = slugify(name);
  } else {
    slug = slugify(slug);
  }

  try {
    const existing = await prisma.fest.findUnique({ where: { slug } });
    if (existing) {
      return res.status(409).json({ error: 'Conflict', message: `Slug "${slug}" is already in use` });
    }

    const fest = await prisma.fest.create({
      data: {
        name,
        slug,
        description: description || null,
        department: department || null,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        status: 'DRAFT',
        createdById: req.user.id,
      },
    });

    return res.status(201).json({ message: 'Fest created successfully', fest });
  } catch (err) {
    throw err;
  }
};

// ─── updateFest ───────────────────────────────────────────────────────────────

const updateFest = async (req, res) => {
  const { id } = req.params;
  const { name, description, department, startDate, endDate, status } = req.body;

  try {
    const fest = await prisma.fest.findUnique({ where: { id: parseInt(id) } });
    if (!fest) {
      return res.status(404).json({ error: 'Not Found', message: 'Fest not found' });
    }

    const updated = await prisma.fest.update({
      where: { id: parseInt(id) },
      data: {
        ...(name && { name }),
        ...(description !== undefined && { description }),
        ...(department !== undefined && { department }),
        ...(startDate && { startDate: new Date(startDate) }),
        ...(endDate && { endDate: new Date(endDate) }),
        ...(status && { status }),
      },
    });

    return res.status(200).json({ message: 'Fest updated successfully', fest: updated });
  } catch (err) {
    throw err;
  }
};

// ─── deleteFest ───────────────────────────────────────────────────────────────

const deleteFest = async (req, res) => {
  const { id } = req.params;

  try {
    const fest = await prisma.fest.findUnique({ where: { id: parseInt(id) } });
    if (!fest) {
      return res.status(404).json({ error: 'Not Found', message: 'Fest not found' });
    }

    if (fest.status !== 'DRAFT') {
      return res.status(400).json({
        error: 'Bad Request',
        message: `Cannot delete a fest with status "${fest.status}". Only DRAFT fests can be deleted.`,
      });
    }

    await prisma.fest.delete({ where: { id: parseInt(id) } });

    return res.status(200).json({ message: 'Fest deleted successfully' });
  } catch (err) {
    throw err;
  }
};

// ─── assignZoneToFest ─────────────────────────────────────────────────────────

const assignZoneToFest = async (req, res) => {
  const { id } = req.params;
  const { zoneId, isShared } = req.body;

  if (!zoneId) {
    return res.status(400).json({ error: 'Bad Request', message: 'zoneId is required' });
  }

  try {
    const fest = await prisma.fest.findUnique({ where: { id: parseInt(id) } });
    if (!fest) {
      return res.status(404).json({ error: 'Not Found', message: 'Fest not found' });
    }

    const zone = await prisma.campusZone.findUnique({ where: { id: parseInt(zoneId) } });
    if (!zone) {
      return res.status(404).json({ error: 'Not Found', message: 'Campus zone not found' });
    }
    if (zone.status !== 'ACTIVE') {
      return res.status(400).json({ error: 'Bad Request', message: 'Zone is not active' });
    }

    // Check already assigned
    const existing = await prisma.festZone.findUnique({
      where: { festId_zoneId: { festId: parseInt(id), zoneId: parseInt(zoneId) } },
    });
    if (existing) {
      return res.status(409).json({ error: 'Conflict', message: 'Zone is already assigned to this fest' });
    }

    await prisma.festZone.create({
      data: {
        festId: parseInt(id),
        zoneId: parseInt(zoneId),
        isShared: isShared ?? false,
      },
    });

    // Return updated zones list
    const festZones = await prisma.festZone.findMany({
      where: { festId: parseInt(id) },
      include: { zone: true },
    });

    return res.status(201).json({ message: 'Zone assigned to fest', festZones });
  } catch (err) {
    throw err;
  }
};

// ─── removeZoneFromFest ───────────────────────────────────────────────────────

const removeZoneFromFest = async (req, res) => {
  const { festId, zoneId } = req.params;

  try {
    const festZone = await prisma.festZone.findUnique({
      where: {
        festId_zoneId: { festId: parseInt(festId), zoneId: parseInt(zoneId) },
      },
    });

    if (!festZone) {
      return res.status(404).json({ error: 'Not Found', message: 'Zone not assigned to this fest' });
    }

    await prisma.festZone.delete({ where: { id: festZone.id } });

    return res.status(200).json({ message: 'Zone removed from fest' });
  } catch (err) {
    throw err;
  }
};

// ─── assignManager ────────────────────────────────────────────────────────────

const assignManager = async (req, res) => {
  const { id } = req.params;
  const { userId, role } = req.body;

  const validRoles = ['EVENT_MANAGER', 'REGISTRATION_MANAGER', 'FOOD_MANAGER'];
  if (!validRoles.includes(role)) {
    return res.status(400).json({
      error: 'Bad Request',
      message: `Invalid manager role. Must be one of: ${validRoles.join(', ')}`,
    });
  }

  if (!userId) {
    return res.status(400).json({ error: 'Bad Request', message: 'userId is required' });
  }

  try {
    const fest = await prisma.fest.findUnique({ where: { id: parseInt(id) } });
    if (!fest) {
      return res.status(404).json({ error: 'Not Found', message: 'Fest not found' });
    }

    const user = await prisma.user.findUnique({ where: { id: parseInt(userId) } });
    if (!user) {
      return res.status(404).json({ error: 'Not Found', message: 'User not found' });
    }

    if (user.role !== role) {
      return res.status(400).json({
        error: 'Bad Request',
        message: `User role "${user.role}" does not match the required manager role "${role}"`,
      });
    }

    // Check if this role is already filled for this fest
    const existingManager = await prisma.festManager.findFirst({
      where: { festId: parseInt(id), role },
    });
    if (existingManager) {
      return res.status(409).json({
        error: 'Conflict',
        message: `A ${role} is already assigned to this fest`,
      });
    }

    const festManager = await prisma.festManager.create({
      data: { festId: parseInt(id), userId: parseInt(userId), role },
      include: { user: { select: { id: true, name: true, email: true, role: true } } },
    });

    return res.status(201).json({ message: 'Manager assigned to fest', festManager });
  } catch (err) {
    throw err;
  }
};

// ─── removeManager ─────────────────────────────────────────────────────────
// DELETE /api/fests/:id/managers/:role
// Removes a fest manager assignment (does NOT delete the user account).

const removeManager = async (req, res) => {
  const { id, role } = req.params;

  const validRoles = ['EVENT_MANAGER', 'REGISTRATION_MANAGER', 'FOOD_MANAGER'];
  if (!validRoles.includes(role)) {
    return res.status(400).json({ error: 'Bad Request', message: `Invalid role. Must be one of: ${validRoles.join(', ')}` });
  }

  try {
    const existing = await prisma.festManager.findFirst({
      where: { festId: parseInt(id), role },
      include: { user: { select: { id: true, name: true, email: true } } },
    });

    if (!existing) {
      return res.status(404).json({ error: 'Not Found', message: 'No manager of this role is assigned to this fest' });
    }

    await prisma.festManager.delete({ where: { id: existing.id } });

    return res.status(200).json({
      message: `${role} removed from fest`,
      removedUser: existing.user,
    });
  } catch (err) {
    throw err;
  }
};

// ─── createAndAssignManager ─────────────────────────────────────────────────────────
// Creates a new manager user account + assigns them to the fest in one step.
// Returns the plain-text password so the admin can share credentials.

const bcrypt = require('bcryptjs');
const crypto = require('crypto');

const createAndAssignManager = async (req, res) => {
  const { id } = req.params;
  const { name, email, role, phone } = req.body;

  const validRoles = ['EVENT_MANAGER', 'REGISTRATION_MANAGER', 'FOOD_MANAGER'];
  if (!validRoles.includes(role)) {
    return res.status(400).json({ error: 'Bad Request', message: `Invalid role. Must be one of: ${validRoles.join(', ')}` });
  }
  if (!name || !email) {
    return res.status(400).json({ error: 'Bad Request', message: 'name and email are required' });
  }

  try {
    const fest = await prisma.fest.findUnique({ where: { id: parseInt(id) } });
    if (!fest) {
      return res.status(404).json({ error: 'Not Found', message: 'Fest not found' });
    }

    // Check email not taken
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      // If user already exists with the right role, just assign them
      if (existingUser.role !== role) {
        return res.status(409).json({
          error: 'Conflict',
          message: `Email is already registered with role "${existingUser.role}", not "${role}"`,
        });
      }
      // Check if already assigned to this fest in this role
      const alreadyAssigned = await prisma.festManager.findFirst({
        where: { festId: parseInt(id), role },
      });
      if (alreadyAssigned) {
        return res.status(409).json({ error: 'Conflict', message: `A ${role} is already assigned to this fest` });
      }
      // Assign existing user
      const fm = await prisma.festManager.create({
        data: { festId: parseInt(id), userId: existingUser.id, role },
        include: { user: { select: { id: true, name: true, email: true, role: true } } },
      });
      return res.status(201).json({
        message: 'Existing manager user assigned to fest',
        credentials: { name: existingUser.name, email: existingUser.email, password: null, note: 'Existing user — password unchanged' },
        festManager: fm,
        isNewUser: false,
      });
    }

    // Check if this role is already filled — if replacing, remove old one first
    const existingManager = await prisma.festManager.findFirst({
      where: { festId: parseInt(id), role },
    });
    if (existingManager && !req.body.replace) {
      return res.status(409).json({ error: 'Conflict', message: `A ${role} is already assigned to this fest. Send replace:true to replace them.` });
    }
    if (existingManager && req.body.replace) {
      await prisma.festManager.delete({ where: { id: existingManager.id } });
    }

    // Auto-generate a secure password
    const plainPassword = crypto.randomBytes(5).toString('hex').toUpperCase().slice(0, 4)
      + '@' + crypto.randomBytes(3).toString('hex').slice(0, 4);
    const hashedPassword = await bcrypt.hash(plainPassword, 10);

    // Create user + assign to fest in a transaction
    const result = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          name: name.trim(),
          email: email.trim().toLowerCase(),
          password: hashedPassword,
          role,
          phone: phone || null,
        },
      });
      const fm = await tx.festManager.create({
        data: { festId: parseInt(id), userId: user.id, role },
        include: { user: { select: { id: true, name: true, email: true, role: true } } },
      });
      return { user, fm };
    });

    return res.status(201).json({
      message: 'Manager created and assigned successfully',
      credentials: {
        name: result.user.name,
        email: result.user.email,
        password: plainPassword,
        role,
        festName: fest.name,
        loginUrl: process.env.FRONTEND_URL ? `${process.env.FRONTEND_URL}/login` : '/login',
      },
      festManager: result.fm,
      isNewUser: true,
    });
  } catch (err) {
    throw err;
  }
};



const getFestZones = async (req, res) => {
  const { id } = req.params;

  try {
    const fest = await prisma.fest.findUnique({ where: { id: parseInt(id) } });
    if (!fest) {
      return res.status(404).json({ error: 'Not Found', message: 'Fest not found' });
    }

    const festZones = await prisma.festZone.findMany({
      where: { festId: parseInt(id) },
      include: { zone: true },
    });

    // Calculate current crowd count for each zone from today's scan logs
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const zonesWithCrowd = await Promise.all(
      festZones.map(async (fz) => {
        const entryCount = await prisma.scanLog.count({
          where: {
            festZoneId: fz.id,
            scanType: 'ENTRY',
            createdAt: { gte: today, lt: tomorrow },
          },
        });
        const exitCount = await prisma.scanLog.count({
          where: {
            festZoneId: fz.id,
            scanType: 'EXIT',
            createdAt: { gte: today, lt: tomorrow },
          },
        });
        const currentCrowd = Math.max(0, entryCount - exitCount);

        return {
          ...fz,
          currentCrowd,
          capacity: fz.zone.capacity,
        };
      })
    );

    return res.status(200).json({ festZones: zonesWithCrowd });
  } catch (err) {
    throw err;
  }
};

module.exports = {
  getAllFests,
  getPublishedFests,
  getFestBySlug,
  createFest,
  updateFest,
  deleteFest,
  assignZoneToFest,
  removeZoneFromFest,
  assignManager,
  removeManager,
  createAndAssignManager,
  getFestZones,
};



