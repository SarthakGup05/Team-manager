import { db } from "../libs/db.js";

// Create a new notice (only group admin can post)
export const createNotice = async (req, res) => {
  try {
    const { groupId } = req.params;
    const { title, content } = req.body;

    if (!title || !content) {
      return res.status(400).json({
        message: "Title and content are required"
      });
    }

    // Check if group exists and is active
    const group = await db.group.findUnique({
      where: { 
        id: Number(groupId),
        status: "ACTIVE"
      }
    });

    if (!group) {
      return res.status(404).json({
        message: "Group not found"
      });
    }

    // ✅ UPDATED: Check if user is the admin of this group (not just a member)
    if (group.adminId !== req.user.id) {
      return res.status(403).json({
        message: "Only group admin can post notices"
      });
    }

    // Create the notice
    const notice = await db.notice.create({
      data: {
        groupId: Number(groupId),
        authorId: req.user.id,
        title,
        content
      },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        group: {
          select: {
            id: true,
            name: true
          }
        }
      }
    });

    // Log activity
    await db.activityLog.create({
      data: {
        userId: req.user.id,
        groupId: Number(groupId),
        actionType: "NOTICE_POSTED",
        description: `Admin posted notice: "${title}"`,
        metadata: {
          noticeId: notice.id,
          noticeTitle: title
        }
      }
    });

    return res.status(201).json({
      message: "Notice created successfully",
      notice
    });

  } catch (error) {
    console.error("Error creating notice:", error);
    return res.status(500).json({
      message: "Failed to create notice"
    });
  }
};

// Get all notices for a group (all group members can view)
export const getGroupNotices = async (req, res) => {
  try {
    const { groupId } = req.params;
    const { page = 1, limit = 10 } = req.query;

    // Check if group exists and is active
    const group = await db.group.findUnique({
      where: { 
        id: Number(groupId),
        status: "ACTIVE"
      }
    });

    if (!group) {
      return res.status(404).json({
        message: "Group not found"
      });
    }

    // Check if user is a member of this group (members can view notices)
    const membership = await db.groupMember.findUnique({
      where: {
        userId_groupId: {
          userId: req.user.id,
          groupId: Number(groupId)
        }
      }
    });

    if (!membership) {
      return res.status(403).json({
        message: "Only group members can view notices"
      });
    }

    // Calculate pagination
    const skip = (Number(page) - 1) * Number(limit);
    const take = Number(limit);

    // Get notices with pagination
    const [notices, totalCount] = await Promise.all([
      db.notice.findMany({
        where: {
          groupId: Number(groupId)
        },
        include: {
          author: {
            select: {
              id: true,
              name: true,
              email: true
            }
          }
        },
        orderBy: {
          createdAt: "desc"
        },
        skip,
        take
      }),
      db.notice.count({
        where: {
          groupId: Number(groupId)
        }
      })
    ]);

    return res.status(200).json({
      message: "Group notices retrieved successfully",
      notices,
      pagination: {
        currentPage: Number(page),
        totalPages: Math.ceil(totalCount / Number(limit)),
        totalNotices: totalCount,
        hasNext: skip + take < totalCount,
        hasPrev: Number(page) > 1
      },
      group: {
        id: group.id,
        name: group.name,
        isUserAdmin: group.adminId === req.user.id // Helper flag for frontend
      }
    });

  } catch (error) {
    console.error("Error fetching group notices:", error);
    return res.status(500).json({
      message: "Failed to fetch notices"
    });
  }
};

// Get a specific notice by ID
export const getNoticeById = async (req, res) => {
  try {
    const { noticeId } = req.params;

    const notice = await db.notice.findUnique({
      where: { id: Number(noticeId) },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        group: {
          select: {
            id: true,
            name: true,
            description: true,
            adminId: true
          }
        }
      }
    });

    if (!notice) {
      return res.status(404).json({
        message: "Notice not found"
      });
    }

    // Check if user is a member of the group this notice belongs to
    const membership = await db.groupMember.findUnique({
      where: {
        userId_groupId: {
          userId: req.user.id,
          groupId: notice.groupId
        }
      }
    });

    if (!membership) {
      return res.status(403).json({
        message: "You must be a member of this group to view this notice"
      });
    }

    return res.status(200).json({
      message: "Notice retrieved successfully",
      notice: {
        ...notice,
        canEdit: notice.group.adminId === req.user.id, // Only admin can edit
        canDelete: notice.group.adminId === req.user.id // Only admin can delete
      }
    });

  } catch (error) {
    console.error("Error fetching notice:", error);
    return res.status(500).json({
      message: "Failed to fetch notice"
    });
  }
};

// Update a notice (only by group admin)
export const updateNotice = async (req, res) => {
  try {
    const { noticeId } = req.params;
    const { title, content } = req.body;

    if (!title && !content) {
      return res.status(400).json({
        message: "At least one field (title or content) is required"
      });
    }

    // Get the notice with group info
    const notice = await db.notice.findUnique({
      where: { id: Number(noticeId) },
      include: {
        group: true
      }
    });

    if (!notice) {
      return res.status(404).json({
        message: "Notice not found"
      });
    }

    // Check if group is active
    if (notice.group.status !== "ACTIVE") {
      return res.status(400).json({
        message: "Cannot update notices in inactive groups"
      });
    }

    // ✅ UPDATED: Only group admin can update (removed author check)
    if (notice.group.adminId !== req.user.id) {
      return res.status(403).json({
        message: "Only group admin can update notices"
      });
    }

    // Update the notice
    const updateData = {};
    if (title) updateData.title = title;
    if (content) updateData.content = content;

    const updatedNotice = await db.notice.update({
      where: { id: Number(noticeId) },
      data: updateData,
      include: {
        author: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        group: {
          select: {
            id: true,
            name: true
          }
        }
      }
    });

    return res.status(200).json({
      message: "Notice updated successfully",
      notice: updatedNotice
    });

  } catch (error) {
    console.error("Error updating notice:", error);
    return res.status(500).json({
      message: "Failed to update notice"
    });
  }
};

// Delete a notice (only by group admin)
export const deleteNotice = async (req, res) => {
  try {
    const { noticeId } = req.params;

    // Get the notice with group info
    const notice = await db.notice.findUnique({
      where: { id: Number(noticeId) },
      include: {
        group: true,
        author: {
          select: {
            name: true
          }
        }
      }
    });

    if (!notice) {
      return res.status(404).json({
        message: "Notice not found"
      });
    }

    // ✅ UPDATED: Only group admin can delete (removed author check)
    if (notice.group.adminId !== req.user.id) {
      return res.status(403).json({
        message: "Only group admin can delete notices"
      });
    }

    // Delete the notice
    await db.notice.delete({
      where: { id: Number(noticeId) }
    });

    return res.status(200).json({
      message: "Notice deleted successfully"
    });

  } catch (error) {
    console.error("Error deleting notice:", error);
    return res.status(500).json({
      message: "Failed to delete notice"
    });
  }
};

// Get notices by user (notices authored by the current user - admin only)
export const getUserNotices = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;

    // Calculate pagination
    const skip = (Number(page) - 1) * Number(limit);
    const take = Number(limit);

    // Get user's notices across all groups where they are admin
    const [notices, totalCount] = await Promise.all([
      db.notice.findMany({
        where: {
          authorId: req.user.id // Only admin-authored notices
        },
        include: {
          group: {
            select: {
              id: true,
              name: true,
              description: true,
              status: true
            }
          }
        },
        orderBy: {
          createdAt: "desc"
        },
        skip,
        take
      }),
      db.notice.count({
        where: {
          authorId: req.user.id
        }
      })
    ]);

    return res.status(200).json({
      message: "Admin notices retrieved successfully",
      notices,
      pagination: {
        currentPage: Number(page),
        totalPages: Math.ceil(totalCount / Number(limit)),
        totalNotices: totalCount,
        hasNext: skip + take < totalCount,
        hasPrev: Number(page) > 1
      }
    });

  } catch (error) {
    console.error("Error fetching user notices:", error);
    return res.status(500).json({
      message: "Failed to fetch user notices"
    });
  }
};

// Get recent notices across all user's groups
export const getRecentNotices = async (req, res) => {
  try {
    const { limit = 5 } = req.query;

    // Get user's group memberships
    const userGroups = await db.groupMember.findMany({
      where: {
        userId: req.user.id
      },
      select: {
        groupId: true
      }
    });

    const groupIds = userGroups.map(membership => membership.groupId);

    if (groupIds.length === 0) {
      return res.status(200).json({
        message: "Recent notices retrieved successfully",
        notices: []
      });
    }

    // Get recent notices from all user's groups
    const notices = await db.notice.findMany({
      where: {
        groupId: {
          in: groupIds
        }
      },
      include: {
        author: {
          select: {
            id: true,
            name: true
          }
        },
        group: {
          select: {
            id: true,
            name: true,
            adminId: true
          }
        }
      },
      orderBy: {
        createdAt: "desc"
      },
      take: Number(limit)
    });

    // Add permission flags for each notice
    const noticesWithPermissions = notices.map(notice => ({
      ...notice,
      canEdit: notice.group.adminId === req.user.id,
      canDelete: notice.group.adminId === req.user.id
    }));

    return res.status(200).json({
      message: "Recent notices retrieved successfully",
      notices: noticesWithPermissions
    });

  } catch (error) {
    console.error("Error fetching recent notices:", error);
    return res.status(500).json({
      message: "Failed to fetch recent notices"
    });
  }
};
