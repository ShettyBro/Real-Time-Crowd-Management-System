/**
 * src/controllers/auth.controller.js
 * Handles user registration, volunteer registration, login, and profile fetch.
 */

const { validationResult } = require('express-validator');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../config/db');

// ─── Helper ──────────────────────────────────────────────────────────────────

const signToken = (user) => {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role, name: user.name },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

const sanitizeUser = (user) => {
  const { password, ...rest } = user;
  return rest;
};

// ─── register ─────────────────────────────────────────────────────────────────

const register = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({ error: 'Validation failed', details: errors.array() });
  }

  const { name, email, password, phone } = req.body;

  try {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return res.status(409).json({ error: 'Conflict', message: 'Email is already registered' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: { name, email, password: hashedPassword, phone: phone || null, role: 'PARTICIPANT' },
    });

    const token = signToken(user);

    return res.status(201).json({
      message: 'Registration successful',
      token,
      user: sanitizeUser(user),
    });
  } catch (err) {
    throw err;
  }
};

// ─── volunteerRegister ────────────────────────────────────────────────────────

const volunteerRegister = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({ error: 'Validation failed', details: errors.array() });
  }

  const { name, email, password, phone, universityId, domain, festSlug } = req.body;

  try {
    // Find fest
    const fest = await prisma.fest.findUnique({ where: { slug: festSlug } });
    if (!fest) {
      return res.status(404).json({ error: 'Not Found', message: 'Fest not found' });
    }
    if (fest.status !== 'PUBLISHED' && fest.status !== 'ONGOING') {
      return res.status(400).json({ error: 'Bad Request', message: 'Fest is not accepting volunteer applications' });
    }

    // Check email uniqueness
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return res.status(409).json({ error: 'Conflict', message: 'Email is already registered' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user and volunteer record in a transaction
    const result = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: { name, email, password: hashedPassword, phone: phone || null, role: 'VOLUNTEER' },
      });

      const volunteer = await tx.volunteer.create({
        data: {
          userId: user.id,
          festId: fest.id,
          universityId: universityId || null,
          domain,
          status: 'PENDING',
        },
      });

      return { user, volunteer };
    });

    return res.status(201).json({
      message: 'Volunteer application submitted. Please wait for approval before you can log in and scan.',
      user: sanitizeUser(result.user),
      volunteer: {
        id: result.volunteer.id,
        domain: result.volunteer.domain,
        status: result.volunteer.status,
        festName: fest.name,
      },
    });
  } catch (err) {
    throw err;
  }
};

// ─── login ────────────────────────────────────────────────────────────────────

const login = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({ error: 'Validation failed', details: errors.array() });
  }

  const { email, password } = req.body;

  try {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(401).json({ error: 'Unauthorized', message: 'Invalid email or password' });
    }

    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) {
      return res.status(401).json({ error: 'Unauthorized', message: 'Invalid email or password' });
    }

    const token = signToken(user);
    const responseData = {
      message: 'Login successful',
      token,
      user: sanitizeUser(user),
    };

    // For VOLUNTEER: include their volunteer record + assignment
    if (user.role === 'VOLUNTEER') {
      const volunteer = await prisma.volunteer.findFirst({
        where: { userId: user.id },
        include: {
          fest: { select: { id: true, name: true, slug: true } },
          assignment: {
            include: {
              festZone: {
                include: { zone: true },
              },
            },
          },
        },
      });
      responseData.volunteer = volunteer;
    }

    // For manager roles: include their festManager record
    if (['EVENT_MANAGER', 'REGISTRATION_MANAGER', 'FOOD_MANAGER'].includes(user.role)) {
      const festManager = await prisma.festManager.findFirst({
        where: { userId: user.id },
        include: { fest: { select: { id: true, name: true, slug: true, status: true } } },
      });
      responseData.festManager = festManager;
    }

    return res.status(200).json(responseData);
  } catch (err) {
    throw err;
  }
};

// ─── me ───────────────────────────────────────────────────────────────────────

const me = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        createdAt: true,
      },
    });

    if (!user) {
      return res.status(404).json({ error: 'Not Found', message: 'User not found' });
    }

    return res.status(200).json({ user });
  } catch (err) {
    throw err;
  }
};

// ─── getUsersByRole ───────────────────────────────────────────────────────────
// GET /api/auth/users?role=EVENT_MANAGER  (admin only)

const getUsersByRole = async (req, res) => {
  const { role } = req.query;
  const validRoles = ['EVENT_MANAGER', 'REGISTRATION_MANAGER', 'FOOD_MANAGER', 'ADMIN', 'VOLUNTEER', 'PARTICIPANT'];

  try {
    const where = {};
    if (role && validRoles.includes(role)) {
      where.role = role;
    }

    const users = await prisma.user.findMany({
      where,
      select: { id: true, name: true, email: true, role: true },
      orderBy: { name: 'asc' },
    });

    return res.status(200).json({ users });
  } catch (err) {
    throw err;
  }
};

module.exports = { register, volunteerRegister, login, me, getUsersByRole };
