//auth controller
import bcrypt from "bcryptjs";
import JWT from "jsonwebtoken";
import { db } from "../libs/db.js";

export const register = async (req, res) => {
  try {
    console.log("Body received:", req.body);
    const { name, email, password, cohortId, profile } = req.body;

    // Validate input
    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Name, email, and password are required",
      });
    }

    if (!cohortId) {
      return res.status(400).json({
        message: "Cohort ID is required",
      });
    }

    // Check if user already exists
    const existingUser = await db.user.findUnique({ 
      where: { email } 
    });
    
    if (existingUser) {
      return res.status(409).json({ 
        message: "Email already registered" 
      });
    }

    // Hash the password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create user in database
    const user = await db.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        cohortId: Number(cohortId),
        profile: profile || null,
      },
      select: {
        id: true,
        name: true,
        email: true,
        cohortId: true,
        createdAt: true,
      }
    });

    return res.status(201).json({
      message: "User registered successfully",
      user,
    });

  } catch (error) {
    console.error("Registration error:", error);
    return res.status(500).json({
      message: "Internal server error during registration",
    });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({ 
        message: "Email and password are required" 
      });
    }

    // Find user in the database with password
    const user = await db.user.findUnique({ 
      where: { email },
      select: {
        id: true,
        name: true,
        email: true,
        password: true,
        cohortId: true,
        createdAt: true,
      }
    });

    if (!user) {
      return res.status(401).json({ 
        message: "Invalid credentials" 
      });
    }

    // Check password
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({ 
        message: "Invalid credentials" 
      });
    }

    // Generate JWT token
    const secretKey = process.env.JWT_SECRET;
    if (!secretKey) {
      throw new Error("JWT_SECRET is not defined in environment variables");
    }

    const token = JWT.sign(
      { 
        id: user.id, 
        email: user.email,
        cohortId: user.cohortId 
      }, 
      secretKey, 
      {
        expiresIn: "24h",
      }
    );

    // Store token in httpOnly cookie
    res.cookie("jwt", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 24 * 60 * 60 * 1000, // 24 hours
    });

    // Return user data (excluding password)
    const { password: _, ...userWithoutPassword } = user;

    return res.status(200).json({
      message: "Login successful",
      user: userWithoutPassword,
    });

  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({
      message: "Internal server error during login",
    });
  }
};

export const logout = async (req, res) => {
  try {
    res.clearCookie("jwt", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
    });

    res.status(200).json({ 
      message: "Logout successful" 
    });

  } catch (error) {
    console.error("Logout error:", error);
    res.status(500).json({ 
      message: "Internal server error during logout" 
    });
  }
};

export const getProfile = async (req, res) => {
  try {
    const userId = req.user.id;

    const user = await db.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        cohortId: true,
        profile: true,
        createdAt: true,
        updatedAt: true,
        // Include related data for team management
        groups: {
          include: {
            group: {
              select: {
                id: true,
                name: true,
                description: true,
                adminId: true,
                status: true,
              }
            }
          }
        },
        applications: {
          where: {
            status: {
              in: ["PENDING", "ACCEPTED"]
            }
          },
          include: {
            group: {
              select: {
                id: true,
                name: true,
                description: true,
              }
            }
          },
          orderBy: {
            appliedAt: "desc"
          }
        }
      },
    });

    if (!user) {
      return res.status(404).json({ 
        message: "User not found" 
      });
    }

    return res.status(200).json({ 
      message: "User profile retrieved successfully", 
      user 
    });

  } catch (error) {
    console.error("Get profile error:", error);
    return res.status(500).json({
      message: "Internal server error while fetching profile",
    });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const { name, profile } = req.body;

    // Validate input
    if (!name && !profile) {
      return res.status(400).json({
        message: "At least one field (name or profile) is required to update",
      });
    }

    const updateData = {};
    if (name) updateData.name = name;
    if (profile) updateData.profile = profile;

    const updatedUser = await db.user.update({
      where: { id: userId },
      data: updateData,
      select: {
        id: true,
        name: true,
        email: true,
        cohortId: true,
        profile: true,
        updatedAt: true,
      }
    });

    return res.status(200).json({
      message: "Profile updated successfully",
      user: updatedUser,
    });

  } catch (error) {
    console.error("Update profile error:", error);
    return res.status(500).json({
      message: "Internal server error while updating profile",
    });
  }
};
