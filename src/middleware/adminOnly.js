 

export const adminOnly = (req, res, next) => {
  if (!req.user) return res.status(401).json({ message: "Unauthorized" });
  if (!req.user.role) return res.status(401).json({ message: "Role missing" });

  if (req.user.role !== "ADMIN") return res.status(403).json({ message: "Admins only" });
  next();
};

// ADMIN, SUBJECT, or EXAMINER

export const allRolesAllowed = (req, res, next) => {
  if (!req.user) return res.status(401).json({ message: "Unauthorized" });
  if (!req.user.role) return res.status(401).json({ message: "Role missing" });

  const allowedRoles = ["ADMIN", "SUBJECT", "EXAMINER"];
  if (!allowedRoles.includes(req.user.role)) return res.status(403).json({ message: "Access denied" });
  next();
};
