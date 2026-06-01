/**
 * src/controllers/registration.controller.js
 * Handles participant registrations, payment submission, approval/rejection,
 * and QR code pass generation.
 */

const { validationResult } = require('express-validator');
const prisma = require('../config/db');
const { generateQRCode, generateQRString } = require('../utils/qrGenerator');

// ─── Helper: verify registration manager for fest ─────────────────────────────

const verifyRegManagerForFest = async (userId, festId) => {
  const assignment = await prisma.festManager.findFirst({
    where: { userId, festId: parseInt(festId), role: 'REGISTRATION_MANAGER' },
  });
  return !!assignment;
};

// ─── submitRegistration ───────────────────────────────────────────────────────

const submitRegistration = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({ error: 'Validation failed', details: errors.array() });
  }

  const { festId, subEventIds, foodPackageId, utrNumber } = req.body;

  try {
    // 1. Validate fest
    const fest = await prisma.fest.findUnique({ where: { id: parseInt(festId) } });
    if (!fest) {
      return res.status(404).json({ error: 'Not Found', message: 'Fest not found' });
    }
    if (fest.status !== 'PUBLISHED' && fest.status !== 'ONGOING') {
      return res.status(400).json({ error: 'Bad Request', message: 'Fest is not accepting registrations' });
    }

    // 2. Validate sub-events
    if (!subEventIds || !Array.isArray(subEventIds) || subEventIds.length === 0) {
      return res.status(400).json({ error: 'Bad Request', message: 'At least one sub-event must be selected' });
    }

    const subEvents = await prisma.subEvent.findMany({
      where: {
        id: { in: subEventIds.map((id) => parseInt(id)) },
        festId: parseInt(festId),
        status: 'ACTIVE',
      },
    });

    if (subEvents.length !== subEventIds.length) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'One or more sub-events are invalid, not active, or do not belong to this fest',
      });
    }

    // 3. Check max participants for each sub-event
    for (const subEvent of subEvents) {
      if (subEvent.maxParticipants) {
        const count = await prisma.registrationSubEvent.count({ where: { subEventId: subEvent.id } });
        if (count >= subEvent.maxParticipants) {
          return res.status(400).json({
            error: 'Bad Request',
            message: `Sub-event "${subEvent.title}" is full (max ${subEvent.maxParticipants} participants)`,
          });
        }
      }
    }

    // 4. Check not already registered
    const existingReg = await prisma.registration.findUnique({
      where: { participantId_festId: { participantId: req.user.id, festId: parseInt(festId) } },
    });
    if (existingReg) {
      return res.status(409).json({ error: 'Conflict', message: 'You are already registered for this fest' });
    }

    // 5. Validate food package if provided
    let foodPackage = null;
    if (foodPackageId) {
      foodPackage = await prisma.foodPackage.findFirst({
        where: { id: parseInt(foodPackageId), festId: parseInt(festId) },
      });
      if (!foodPackage) {
        return res.status(404).json({ error: 'Not Found', message: 'Food package not found for this fest' });
      }
    }

    // 6. Calculate total amount
    const subEventTotal = subEvents.reduce((sum, se) => sum + parseFloat(se.fee), 0);
    const foodTotal = foodPackage ? parseFloat(foodPackage.price) : 0;
    const totalAmount = subEventTotal + foodTotal;

    // 7. Create registration, sub-event links, and payment in a transaction
    const result = await prisma.$transaction(async (tx) => {
      const registration = await tx.registration.create({
        data: {
          participantId: req.user.id,
          festId: parseInt(festId),
          foodPackageId: foodPackageId ? parseInt(foodPackageId) : null,
          totalAmount,
          status: 'PENDING',
        },
      });

      // Create registrationSubEvent records
      await tx.registrationSubEvent.createMany({
        data: subEventIds.map((seId) => ({
          registrationId: registration.id,
          subEventId: parseInt(seId),
        })),
      });

      // Create payment record
      const payment = await tx.payment.create({
        data: {
          registrationId: registration.id,
          utrNumber,
          amount: totalAmount,
          status: 'PENDING',
        },
      });

      return { registration, payment };
    });

    return res.status(201).json({
      message: 'Registration submitted successfully. Awaiting approval.',
      registration: result.registration,
      payment: result.payment,
      totalAmount,
    });
  } catch (err) {
    throw err;
  }
};

// ─── getMyRegistrations ───────────────────────────────────────────────────────

const getMyRegistrations = async (req, res) => {
  try {
    const registrations = await prisma.registration.findMany({
      where: { participantId: req.user.id },
      orderBy: { registeredAt: 'desc' },
      include: {
        fest: { select: { id: true, name: true, slug: true, startDate: true, endDate: true, status: true, department: true } },
        foodPackage: true,
        payment: true,
        registrationSubEvents: {
          include: { subEvent: { select: { id: true, title: true, venue: true, date: true, startTime: true, endTime: true } } },
        },
        certificates: {
          include: { subEvent: { select: { id: true, title: true } } },
        },
      },
    });

    return res.status(200).json({ registrations });
  } catch (err) {
    throw err;
  }
};

// ─── getFestRegistrations ─────────────────────────────────────────────────────

const getFestRegistrations = async (req, res) => {
  const { festId } = req.params;
  const { status } = req.query;

  try {
    // Verify registration manager assignment
    const isAssigned = await verifyRegManagerForFest(req.user.id, festId);
    if (!isAssigned) {
      return res.status(403).json({ error: 'Forbidden', message: 'You are not the Registration Manager for this fest' });
    }

    const whereClause = { festId: parseInt(festId) };
    if (status && ['PENDING', 'APPROVED', 'REJECTED'].includes(status)) {
      whereClause.status = status;
    }

    const registrations = await prisma.registration.findMany({
      where: whereClause,
      orderBy: { registeredAt: 'desc' },
      include: {
        participant: { select: { id: true, name: true, email: true, phone: true } },
        foodPackage: { select: { id: true, name: true, price: true } },
        payment: true,
        registrationSubEvents: {
          include: { subEvent: { select: { id: true, title: true, fee: true } } },
        },
        approvedBy: { select: { id: true, name: true } },
      },
    });

    return res.status(200).json({ registrations });
  } catch (err) {
    throw err;
  }
};

// ─── approveRegistration ──────────────────────────────────────────────────────

const approveRegistration = async (req, res) => {
  const { id } = req.params;

  try {
    const registration = await prisma.registration.findUnique({
      where: { id: parseInt(id) },
      include: { payment: true },
    });

    if (!registration) {
      return res.status(404).json({ error: 'Not Found', message: 'Registration not found' });
    }

    // Verify manager for this fest
    const isAssigned = await verifyRegManagerForFest(req.user.id, registration.festId);
    if (!isAssigned) {
      return res.status(403).json({ error: 'Forbidden', message: 'You are not the Registration Manager for this fest' });
    }

    if (registration.status === 'APPROVED') {
      return res.status(400).json({ error: 'Bad Request', message: 'Registration is already approved' });
    }

    if (!registration.payment) {
      return res.status(400).json({ error: 'Bad Request', message: 'No payment found for this registration' });
    }

    // Generate QR code string
    const qrCode = generateQRString(registration.participantId, registration.id);

    // Update registration and payment in a transaction
    const result = await prisma.$transaction(async (tx) => {
      const updatedPayment = await tx.payment.update({
        where: { id: registration.payment.id },
        data: {
          status: 'VERIFIED',
          verifiedById: req.user.id,
          verifiedAt: new Date(),
        },
      });

      const updatedRegistration = await tx.registration.update({
        where: { id: parseInt(id) },
        data: {
          status: 'APPROVED',
          qrCode,
          approvedById: req.user.id,
          approvedAt: new Date(),
        },
        include: {
          participant: { select: { id: true, name: true, email: true } },
          fest: { select: { id: true, name: true } },
          payment: true,
        },
      });

      return { updatedRegistration, updatedPayment };
    });

    return res.status(200).json({
      message: 'Registration approved successfully',
      registration: result.updatedRegistration,
    });
  } catch (err) {
    throw err;
  }
};

// ─── rejectRegistration ───────────────────────────────────────────────────────

const rejectRegistration = async (req, res) => {
  const { id } = req.params;

  try {
    const registration = await prisma.registration.findUnique({
      where: { id: parseInt(id) },
      include: { payment: true },
    });

    if (!registration) {
      return res.status(404).json({ error: 'Not Found', message: 'Registration not found' });
    }

    const isAssigned = await verifyRegManagerForFest(req.user.id, registration.festId);
    if (!isAssigned) {
      return res.status(403).json({ error: 'Forbidden', message: 'You are not the Registration Manager for this fest' });
    }

    if (registration.status === 'REJECTED') {
      return res.status(400).json({ error: 'Bad Request', message: 'Registration is already rejected' });
    }

    const result = await prisma.$transaction(async (tx) => {
      if (registration.payment) {
        await tx.payment.update({
          where: { id: registration.payment.id },
          data: { status: 'REJECTED' },
        });
      }

      const updatedRegistration = await tx.registration.update({
        where: { id: parseInt(id) },
        data: { status: 'REJECTED' },
        include: {
          participant: { select: { id: true, name: true, email: true } },
          payment: true,
        },
      });

      return updatedRegistration;
    });

    return res.status(200).json({
      message: 'Registration rejected',
      registration: result,
    });
  } catch (err) {
    throw err;
  }
};

// ─── getQRPass ────────────────────────────────────────────────────────────────

const getQRPass = async (req, res) => {
  const { id } = req.params;

  try {
    const registration = await prisma.registration.findUnique({
      where: { id: parseInt(id) },
      include: {
        participant: { select: { id: true, name: true, email: true } },
        fest: { select: { id: true, name: true, startDate: true, endDate: true } },
        foodPackage: true,
        registrationSubEvents: {
          include: { subEvent: { select: { id: true, title: true, venue: true, date: true, startTime: true, endTime: true } } },
        },
      },
    });

    if (!registration) {
      return res.status(404).json({ error: 'Not Found', message: 'Registration not found' });
    }

    // Access control:
    // - PARTICIPANT: must own this registration
    // - REGISTRATION_MANAGER: must be assigned to this fest
    if (req.user.role === 'PARTICIPANT') {
      if (registration.participantId !== req.user.id) {
        return res.status(403).json({ error: 'Forbidden', message: 'Access denied' });
      }
    } else if (req.user.role === 'REGISTRATION_MANAGER') {
      const isAssigned = await verifyRegManagerForFest(req.user.id, registration.festId);
      if (!isAssigned) {
        return res.status(403).json({ error: 'Forbidden', message: 'You are not the Registration Manager for this fest' });
      }
    }

    if (registration.status !== 'APPROVED') {
      return res.status(400).json({
        error: 'Bad Request',
        message: `QR pass not available. Registration status: ${registration.status}`,
      });
    }

    // Generate QR image from the qrCode string
    const qrPayload = {
      participantId: registration.participantId,
      registrationId: registration.id,
      festId: registration.festId,
      qrCode: registration.qrCode,
    };
    const qrImageBase64 = await generateQRCode(qrPayload);

    return res.status(200).json({
      registration: {
        id: registration.id,
        qrCode: registration.qrCode,
        totalAmount: registration.totalAmount,
        approvedAt: registration.approvedAt,
      },
      participant: registration.participant,
      fest: registration.fest,
      foodPackage: registration.foodPackage,
      subEvents: registration.registrationSubEvents.map((rse) => rse.subEvent),
      qrImage: qrImageBase64,
    });
  } catch (err) {
    throw err;
  }
};

module.exports = {
  submitRegistration,
  getMyRegistrations,
  getFestRegistrations,
  approveRegistration,
  rejectRegistration,
  getQRPass,
};
