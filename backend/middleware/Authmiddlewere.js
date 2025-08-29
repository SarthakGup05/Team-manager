import JWT from "jsonwebtoken";
import { db } from "../libs/db.js";

export const authMiddleware = async (req, res, next) => {
  try {
    // Get token from cookie
    const token = req.cookies.jwt;

    if (!token) {
      return res.status(401).json({
        message: "Access denied. No token provided.",
      });
    }

    // Verify token
    const secretKey = process.env.JWT_SECRET;
    if (!secretKey) {
      throw new Error("JWT_SECRET is not defined in environment variables");
    }

    const decoded = JWT.verify(token, secretKey);

    // Get user from database (✅ FIXED: removed 'role' field)
    const user = await db.user.findUnique({
      where: { id: decoded.id },
      select: {
        id: true,
        name: true,
        email: true,
        cohortId: true,  // ✅ Use cohortId instead of role
        createdAt: true,
      }
    });

    if (!user) {
      return res.status(401).json({
        message: "Access denied. User not found.",
      });
    }

    // Attach user to request object
    req.user = user;
    next();

  } catch (error) {
    console.error("Error authenticating user:", error);
    
    if (error.name === "JsonWebTokenError") {
      return res.status(401).json({
        message: "Access denied. Invalid token.",
      });
    }
    
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({
        message: "Access denied. Token expired.",
      });
    }

    return res.status(500).json({
      message: "Internal server error during authentication.",
    });
  }
};
