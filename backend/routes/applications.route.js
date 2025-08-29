import express from "express";
import {
  applyToGroup,
  getGroupApplications,
  respondToApplication,
  withdrawApplication,
  getUserApplications,
  cleanupExpiredApplications,
} from "../controllers/application.controller.js";
import { authMiddleware } from "../middleware/Authmiddlewere.js";

const applicationsRouter = express.Router();

// Apply authentication middleware to all routes
applicationsRouter.use(authMiddleware);

// User application routes
applicationsRouter.route("/user").get(getUserApplications); // GET /api/applications/user - Get user's applications

// Group-specific application routes
applicationsRouter
  .route("/group/:groupId")
  .get(getGroupApplications) // GET /api/applications/group/:groupId - Get group applications (admin only)
  .post(applyToGroup); // POST /api/applications/group/:groupId - Apply to group

// Individual application routes
applicationsRouter
  .route("/:applicationId")
  .put(respondToApplication) // PUT /api/applications/:applicationId - Accept/reject application
  .delete(withdrawApplication); // DELETE /api/applications/:applicationId - Withdraw application

// Maintenance routes
applicationsRouter.post("/cleanup", cleanupExpiredApplications);

export default applicationsRouter;
