import express from 'express';
import {
  getGroupMembers,
  getGroupMemberById,
  updateMemberRole,
  removeMember,
  leaveGroup,
  getGroupMemberStats
} from '../controllers/groupMemb.controller.js';
import { authMiddleware } from '../middleware/Authmiddlewere.js';

const groupMemberRouter = express.Router();

// Apply authentication middleware to all routes
groupMemberRouter.use(authMiddleware);

// Group member management routes
groupMemberRouter.get('/group/:groupId', getGroupMembers);              // Get all members of a group
groupMemberRouter.get('/group/:groupId/stats', getGroupMemberStats);    // Get member statistics
groupMemberRouter.get('/group/:groupId/member/:userId', getGroupMemberById); // Get specific member details

// Member role management (admin only)
groupMemberRouter.put('/group/:groupId/member/:userId/role', updateMemberRole); // Update member role
groupMemberRouter.delete('/group/:groupId/member/:userId', removeMember);       // Remove member

// Member actions
groupMemberRouter.post('/group/:groupId/leave', leaveGroup);             // Leave group

export default groupMemberRouter;
