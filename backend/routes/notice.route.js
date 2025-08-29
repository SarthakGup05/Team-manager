// routes/notice.routes.js (Alternative RESTful approach)
import express from 'express';
import {
  createNotice,
  getGroupNotices,
  getNoticeById,
  updateNotice,
  deleteNotice,
  getUserNotices,
  getRecentNotices
} from '../controllers/notice.controller.js';
import { authMiddleware } from '../middleware/Authmiddlewere.js';

const noticeRouter = express.Router();

// Apply auth middleware to all routes
noticeRouter.use(authMiddleware);

// Dashboard and user-specific routes
noticeRouter.get('/dashboard/recent', getRecentNotices);          // Dashboard: recent notices
noticeRouter.get('/user/authored', getUserNotices);              // User's authored notices

// Group notice management
noticeRouter.get('/groups/:groupId/notices', getGroupNotices);   // Group notice board
noticeRouter.post('/groups/:groupId/notices', createNotice);     // Post new notice (admin only)

// Individual notice CRUD
noticeRouter.get('/notices/:noticeId', getNoticeById);           // View specific notice
noticeRouter.put('/notices/:noticeId', updateNotice);            // Edit notice (admin only)  
noticeRouter.delete('/notices/:noticeId', deleteNotice);         // Remove notice (admin only)

export default noticeRouter;
