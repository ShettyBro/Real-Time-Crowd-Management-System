/**
 * src/middleware/role.js
 * Role-based access control middleware factory.
 * Usage: allowRoles('ADMIN', 'EVENT_MANAGER')
 * Returns a middleware that checks req.user.role against the allowed roles.
 */

const allowRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized', message: 'Authentication required' });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        error: 'Forbidden',
        message: `Access denied. Required role(s): ${roles.join(', ')}. Your role: ${req.user.role}`,
      });
    }

    next();
  };
};

module.exports = { allowRoles };
