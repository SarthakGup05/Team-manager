import { db } from "../libs/db.js";

// 1. Apply to a group (with message and 2-day expiry)
export const applyToGroup = async (req, res) => {
  try {
    const { groupId } = req.params;
    const { message } = req.body;

    if (!message) {
      return res.status(400).json({ 
        message: "Application message is required" 
      });
    }

    // Check if group exists and is active
    const group = await db.group.findUnique({
      where: { 
        id: Number(groupId),
        status: "ACTIVE"
      },
      include: {
        _count: {
          select: {
            members: true
          }
        }
      }
    });

    if (!group) {
      return res.status(404).json({ 
        message: "Group not found or not active" 
      });
    }

    // Check if group is full
    if (group._count.members >= group.maxMembers) {
      return res.status(400).json({
        message: "Group is already full"
      });
    }

    // Check if user is already a member of this group
    const existingMembership = await db.groupMember.findUnique({
      where: {
        userId_groupId: {
          userId: req.user.id,
          groupId: Number(groupId)
        }
      }
    });

    if (existingMembership) {
      return res.status(400).json({
        message: "You are already a member of this group"
      });
    }

    // Check if user is already a member of another group
    const anyMembership = await db.groupMember.findFirst({
      where: {
        userId: req.user.id
      }
    });

    if (anyMembership) {
      return res.status(400).json({
        message: "You can only be a member of one group at a time"
      });
    }

    // Check for existing application
    const existingApplication = await db.application.findUnique({
      where: {
        userId_groupId: {
          userId: req.user.id,
          groupId: Number(groupId)
        }
      }
    });

    if (existingApplication) {
      if (existingApplication.status === "PENDING") {
        return res.status(400).json({ 
          message: "You already have a pending application for this group" 
        });
      }
      if (existingApplication.status === "ACCEPTED") {
        return res.status(400).json({ 
          message: "You are already accepted in this group" 
        });
      }
      // If REJECTED, WITHDRAWN, or EXPIRED - delete old application and create new one
      await db.application.delete({ 
        where: { id: existingApplication.id } 
      });
    }

    // Calculate expiry date (2 days from now)
    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + 2);

    // Create new application
    const application = await db.application.create({
      data: {
        userId: req.user.id,
        groupId: Number(groupId),
        message,
        status: "PENDING",
        expiresAt: expiryDate
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            profile: true
          }
        },
        group: {
          select: {
            id: true,
            name: true,
            description: true
          }
        }
      }
    });

    // Log activity
    await db.activityLog.create({
      data: {
        userId: req.user.id,
        groupId: Number(groupId),
        actionType: "APPLICATION_SUBMITTED",
        description: `Applied to join group "${group.name}"`,
        metadata: {
          groupName: group.name,
          applicationId: application.id
        }
      }
    });

    return res.status(201).json({
      message: "Application submitted successfully",
      application
    });

  } catch (error) {
    console.error("Error applying to group:", error);
    return res.status(500).json({ 
      message: "Failed to submit application" 
    });
  }
};

// 2. Get all applications for a group (only by admin)
export const getGroupApplications = async (req, res) => {
  try {
    const { groupId } = req.params;

    // Check if group exists and user is admin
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

    if (group.adminId !== req.user.id) {
      return res.status(403).json({ 
        message: "Only group admin can view applications" 
      });
    }

    // Get all applications for this group
    const applications = await db.application.findMany({
      where: { 
        groupId: Number(groupId)
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            profile: true,
            cohortId: true
          }
        }
      },
      orderBy: {
        appliedAt: "desc"
      }
    });

    return res.status(200).json({
      message: "Group applications retrieved successfully",
      applications
    });

  } catch (error) {
    console.error("Error fetching group applications:", error);
    return res.status(500).json({ 
      message: "Failed to fetch applications" 
    });
  }
};

// 3. Accept or reject an application
export const respondToApplication = async (req, res) => {
  try {
    const { applicationId } = req.params;
    const { status } = req.body;

    if (!["ACCEPTED", "REJECTED"].includes(status)) {
      return res.status(400).json({ 
        message: "Status must be either ACCEPTED or REJECTED" 
      });
    }

    // Get application with group and user details
    const application = await db.application.findUnique({
      where: { id: Number(applicationId) },
      include: {
        group: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      }
    });

    if (!application) {
      return res.status(404).json({ 
        message: "Application not found" 
      });
    }

    // Check if user is admin of the group
    if (application.group.adminId !== req.user.id) {
      return res.status(403).json({ 
        message: "Only group admin can respond to applications" 
      });
    }

    // Check if application is still pending
    if (application.status !== "PENDING") {
      return res.status(400).json({
        message: "Application has already been processed"
      });
    }

    // If accepting, check if group has space
    if (status === "ACCEPTED") {
      const memberCount = await db.groupMember.count({
        where: {
          groupId: application.groupId
        }
      });

      if (memberCount >= application.group.maxMembers) {
        return res.status(400).json({
          message: "Group is already full"
        });
      }

      // Check if user is already member of another group
      const existingMembership = await db.groupMember.findFirst({
        where: {
          userId: application.userId
        }
      });

      if (existingMembership) {
        return res.status(400).json({
          message: "User is already a member of another group"
        });
      }
    }

    // Update application status
    const updatedApplication = await db.application.update({
      where: { id: Number(applicationId) },
      data: {
        status,
        reviewedAt: new Date(),
        reviewedBy: req.user.id
      },
      include: {
        user: {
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

    // If accepted, add user to group
    if (status === "ACCEPTED") {
      await db.groupMember.create({
        data: {
          userId: application.userId,
          groupId: application.groupId,
          role: "MEMBER"
        }
      });

      // Log member joined activity
      await db.activityLog.create({
        data: {
          userId: application.userId,
          groupId: application.groupId,
          actionType: "MEMBER_JOINED",
          description: `${application.user.name} joined the group`,
          metadata: {
            applicationId: application.id,
            joinedUserName: application.user.name
          }
        }
      });
    }

    // Log application response activity
    await db.activityLog.create({
      data: {
        userId: req.user.id,
        groupId: application.groupId,
        actionType: status === "ACCEPTED" ? "APPLICATION_ACCEPTED" : "APPLICATION_REJECTED",
        description: `Application ${status.toLowerCase()} for ${application.user.name}`,
        metadata: {
          applicationId: application.id,
          applicantName: application.user.name,
          response: status
        }
      }
    });

    return res.status(200).json({
      message: `Application ${status.toLowerCase()} successfully`,
      application: updatedApplication
    });

  } catch (error) {
    console.error("Error responding to application:", error);
    return res.status(500).json({ 
      message: "Failed to respond to application" 
    });
  }
};

// 4. Withdraw application (only by applicant & within 2 days)
export const withdrawApplication = async (req, res) => {
  try {
    const { applicationId } = req.params;

    const application = await db.application.findUnique({
      where: { id: Number(applicationId) },
      include: {
        group: {
          select: {
            name: true
          }
        }
      }
    });

    if (!application) {
      return res.status(404).json({ 
        message: "Application not found" 
      });
    }

    // Check if user owns this application
    if (application.userId !== req.user.id) {
      return res.status(403).json({ 
        message: "You can only withdraw your own application" 
      });
    }

    // Check if application is still pending
    if (application.status !== "PENDING") {
      return res.status(400).json({ 
        message: "Only pending applications can be withdrawn" 
      });
    }

    // Check if application has expired (2 days limit)
    const now = new Date();
    if (now > application.expiresAt) {
      // Auto-expire the application
      await db.application.update({
        where: { id: Number(applicationId) },
        data: { status: "EXPIRED" }
      });
      return res.status(400).json({
        message: "Application has expired and cannot be withdrawn"
      });
    }

    // Update application status to withdrawn
    await db.application.update({
      where: { id: Number(applicationId) },
      data: { 
        status: "WITHDRAWN"
      }
    });

    // Log withdrawal activity
    await db.activityLog.create({
      data: {
        userId: req.user.id,
        groupId: application.groupId,
        actionType: "APPLICATION_WITHDRAWN",
        description: `Application withdrawn for group "${application.group.name}"`,
        metadata: {
          applicationId: application.id,
          groupName: application.group.name
        }
      }
    });

    return res.status(200).json({ 
      message: "Application withdrawn successfully" 
    });

  } catch (error) {
    console.error("Error withdrawing application:", error);
    return res.status(500).json({ 
      message: "Failed to withdraw application" 
    });
  }
};

// 5. Get user's applications
export const getUserApplications = async (req, res) => {
  try {
    const applications = await db.application.findMany({
      where: {
        userId: req.user.id
      },
      include: {
        group: {
          select: {
            id: true,
            name: true,
            description: true,
            admin: {
              select: {
                id: true,
                name: true
              }
            }
          }
        }
      },
      orderBy: {
        appliedAt: "desc"
      }
    });

    return res.status(200).json({
      message: "User applications retrieved successfully",
      applications
    });

  } catch (error) {
    console.error("Error fetching user applications:", error);
    return res.status(500).json({ 
      message: "Failed to fetch applications" 
    });
  }
};

// 6. Clean up expired applications (can be called by a cron job)
export const cleanupExpiredApplications = async (req, res) => {
  try {
    const now = new Date();
    
    const expiredApplications = await db.application.updateMany({
      where: {
        status: "PENDING",
        expiresAt: {
          lt: now
        }
      },
      data: {
        status: "EXPIRED"
      }
    });

    return res.status(200).json({
      message: "Expired applications cleaned up",
      count: expiredApplications.count
    });

  } catch (error) {
    console.error("Error cleaning up expired applications:", error);
    return res.status(500).json({ 
      message: "Failed to cleanup expired applications" 
    });
  }
};
