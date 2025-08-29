import express from "express";
import {
  createGroup,
  deleteGroup,
  getGroupById,
  updateGroup,
  removeMemberFromGroup,
  getAvailableGroups,
  getUserGroups,
  leaveGroup,
} from "../controllers/group.controller.js";
import { authMiddleware } from "../middleware/Authmiddlewere.js";

const GroupRouter = express.Router();

// All routes require authentication
GroupRouter.use(authMiddleware);

// Group discovery and management routes
GroupRouter.post("/create-group", createGroup); // Create new group
GroupRouter.get("/available", getAvailableGroups); // Get all available groups for discovery
GroupRouter.get("/my-groups", getUserGroups); // Get user's groups (member or admin)

// Individual group routes
GroupRouter.get("/:id", getGroupById); // Get specific group details
GroupRouter.put("/:id", updateGroup); // Update group (admin only)
GroupRouter.delete("/:id", deleteGroup); // Delete group (admin only)

// Member management routes
GroupRouter.delete("/:groupId/members/:userId", removeMemberFromGroup); // Remove member (admin only)
GroupRouter.post("/:groupId/leave", leaveGroup); // Leave group (members only)

export default GroupRouter;
