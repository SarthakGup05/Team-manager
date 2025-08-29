import { db } from "../libs/db.js";

// Get all members of a specific group
export const getGroupMembers = async (req, res) => {
  try {
    const { groupId } = req.params;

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

    // Check if user is a member of this group or admin
    const userMembership = await db.groupMember.findUnique({
      where: {
        userId_groupId: {
          userId: req.user.id,
          groupId: Number(groupId)
        }
      }
    });

    if (!userMembership) {
      return res.status(403).json({
        message: "You must be a member of this group to view members"
      });
    }

    // Get all group members
    const members = await db.groupMember.findMany({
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
            cohortId: true,
            createdAt: true
          }
        }
      },
      orderBy: [
        { role: "desc" }, // Admin first, then members
        { joinedAt: "asc" } // Earliest joiners first
      ]
    });

    return res.status(200).json({
      message: "Group members retrieved successfully",
      members,
      group: {
        id: group.id,
        name: group.name,
        description: group.description,
        adminId: group.adminId,
        maxMembers: group.maxMembers,
        currentMembers: members.length
      }
    });

  } catch (error) {
    console.error("Error fetching group members:", error);
    return res.status(500).json({
      message: "Failed to fetch group members"
    });
  }
};

// Get member details by user ID within a group context
export const getGroupMemberById = async (req, res) => {
  try {
    const { groupId, userId } = req.params;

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

    // Check if requesting user is a member of this group
    const requestingUserMembership = await db.groupMember.findUnique({
      where: {
        userId_groupId: {
          userId: req.user.id,
          groupId: Number(groupId)
        }
      }
    });

    if (!requestingUserMembership) {
      return res.status(403).json({
        message: "You must be a member of this group to view member details"
      });
    }

    // Get the specific member
    const member = await db.groupMember.findUnique({
      where: {
        userId_groupId: {
          userId: Number(userId),
          groupId: Number(groupId)
        }
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            profile: true,
            cohortId: true,
            createdAt: true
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

    if (!member) {
      return res.status(404).json({
        message: "Member not found in this group"
      });
    }

    return res.status(200).json({
      message: "Member details retrieved successfully",
      member
    });

  } catch (error) {
    console.error("Error fetching group member:", error);
    return res.status(500).json({
      message: "Failed to fetch member details"
    });
  }
};

// Update member role (only by admin)
export const updateMemberRole = async (req, res) => {
  try {
    const { groupId, userId } = req.params;
    const { role } = req.body;

    if (!role || !["ADMIN", "MEMBER"].includes(role)) {
      return res.status(400).json({
        message: "Valid role (ADMIN or MEMBER) is required"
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

    // Check if requesting user is admin of this group
    if (group.adminId !== req.user.id) {
      return res.status(403).json({
        message: "Only group admin can update member roles"
      });
    }

    // Check if target member exists
    const targetMember = await db.groupMember.findUnique({
      where: {
        userId_groupId: {
          userId: Number(userId),
          groupId: Number(groupId)
        }
      },
      include: {
        user: {
          select: {
            name: true
          }
        }
      }
    });

    if (!targetMember) {
      return res.status(404).json({
        message: "Member not found in this group"
      });
    }

    // If promoting to admin, need to transfer admin rights
    if (role === "ADMIN") {
      // Update group admin
      await db.group.update({
        where: { id: Number(groupId) },
        data: { adminId: Number(userId) }
      });

      // Update new admin's role
      await db.groupMember.update({
        where: {
          userId_groupId: {
            userId: Number(userId),
            groupId: Number(groupId)
          }
        },
        data: { role: "ADMIN" }
      });

      // Update old admin's role to member
      await db.groupMember.update({
        where: {
          userId_groupId: {
            userId: req.user.id,
            groupId: Number(groupId)
          }
        },
        data: { role: "MEMBER" }
      });

      // Log admin transfer activity
      await db.activityLog.create({
        data: {
          userId: req.user.id,
          groupId: Number(groupId),
          actionType: "ADMIN_TRANSFERRED",
          description: `Admin rights transferred to ${targetMember.user.name}`,
          metadata: {
            newAdminId: Number(userId),
            newAdminName: targetMember.user.name,
            previousAdminId: req.user.id
          }
        }
      });

    } else {
      // Demoting admin to member (not allowed if they are the group admin)
      if (Number(userId) === group.adminId) {
        return res.status(400).json({
          message: "Cannot demote group admin. Transfer admin rights first."
        });
      }

      // Update member role
      await db.groupMember.update({
        where: {
          userId_groupId: {
            userId: Number(userId),
            groupId: Number(groupId)
          }
        },
        data: { role }
      });
    }

    // Get updated member info
    const updatedMember = await db.groupMember.findUnique({
      where: {
        userId_groupId: {
          userId: Number(userId),
          groupId: Number(groupId)
        }
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      }
    });

    return res.status(200).json({
      message: `Member role updated to ${role} successfully`,
      member: updatedMember
    });

  } catch (error) {
    console.error("Error updating member role:", error);
    return res.status(500).json({
      message: "Failed to update member role"
    });
  }
};

// Remove member from group (only by admin)
export const removeMember = async (req, res) => {
  try {
    const { groupId, userId } = req.params;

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

    // Check if requesting user is admin of this group
    if (group.adminId !== req.user.id) {
      return res.status(403).json({
        message: "Only group admin can remove members"
      });
    }

    // Cannot remove the admin
    if (Number(userId) === group.adminId) {
      return res.status(400).json({
        message: "Cannot remove group admin. Transfer admin rights or delete group."
      });
    }

    // Check if target member exists
    const targetMember = await db.groupMember.findUnique({
      where: {
        userId_groupId: {
          userId: Number(userId),
          groupId: Number(groupId)
        }
      },
      include: {
        user: {
          select: {
            name: true
          }
        }
      }
    });

    if (!targetMember) {
      return res.status(404).json({
        message: "Member not found in this group"
      });
    }

    // Remove the member
    await db.groupMember.delete({
      where: {
        userId_groupId: {
          userId: Number(userId),
          groupId: Number(groupId)
        }
      }
    });

    // Log removal activity
    await db.activityLog.create({
      data: {
        userId: req.user.id,
        groupId: Number(groupId),
        actionType: "MEMBER_REMOVED",
        description: `${targetMember.user.name} was removed from the group`,
        metadata: {
          removedUserId: Number(userId),
          removedUserName: targetMember.user.name
        }
      }
    });

    return res.status(200).json({
      message: "Member removed successfully"
    });

  } catch (error) {
    console.error("Error removing member:", error);
    return res.status(500).json({
      message: "Failed to remove member"
    });
  }
};

// Leave group (for any member including admin with restrictions)
export const leaveGroup = async (req, res) => {
  try {
    const { groupId } = req.params;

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
        message: "Group not found"
      });
    }

    // Check if user is a member of this group
    const membership = await db.groupMember.findUnique({
      where: {
        userId_groupId: {
          userId: req.user.id,
          groupId: Number(groupId)
        }
      }
    });

    if (!membership) {
      return res.status(400).json({
        message: "You are not a member of this group"
      });
    }

    // If user is admin and there are other members, they must transfer admin rights first
    if (group.adminId === req.user.id && group._count.members > 1) {
      return res.status(400).json({
        message: "Admin cannot leave group with other members. Transfer admin rights first or remove all members."
      });
    }

    // If admin is the only member, delete the group instead of leaving
    if (group.adminId === req.user.id && group._count.members === 1) {
      // Delete the group and all related data
      await db.group.update({
        where: { id: Number(groupId) },
        data: { status: "DELETED" }
      });

      await db.groupMember.deleteMany({
        where: { groupId: Number(groupId) }
      });

      // Update pending applications to expired
      await db.application.updateMany({
        where: {
          groupId: Number(groupId),
          status: "PENDING"
        },
        data: { status: "EXPIRED" }
      });

      // Log group deletion
      await db.activityLog.create({
        data: {
          userId: req.user.id,
          groupId: Number(groupId),
          actionType: "GROUP_DELETED",
          description: `Group deleted when last admin left`,
          metadata: {
            reason: "Admin left as last member"
          }
        }
      });

      return res.status(200).json({
        message: "Successfully left group. Group was deleted as you were the last member."
      });
    }

    // Remove the member
    await db.groupMember.delete({
      where: {
        userId_groupId: {
          userId: req.user.id,
          groupId: Number(groupId)
        }
      }
    });

    // Log leave activity
    await db.activityLog.create({
      data: {
        userId: req.user.id,
        groupId: Number(groupId),
        actionType: "MEMBER_LEFT",
        description: `Member left the group`,
        metadata: {
          leftUserId: req.user.id
        }
      }
    });

    return res.status(200).json({
      message: "Successfully left the group"
    });

  } catch (error) {
    console.error("Error leaving group:", error);
    return res.status(500).json({
      message: "Failed to leave group"
    });
  }
};

// Get member statistics for a group
export const getGroupMemberStats = async (req, res) => {
  try {
    const { groupId } = req.params;

    // Check if group exists and user is a member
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

    const userMembership = await db.groupMember.findUnique({
      where: {
        userId_groupId: {
          userId: req.user.id,
          groupId: Number(groupId)
        }
      }
    });

    if (!userMembership) {
      return res.status(403).json({
        message: "You must be a member of this group to view statistics"
      });
    }

    // Get member statistics
    const stats = await db.groupMember.groupBy({
      by: ['role'],
      where: {
        groupId: Number(groupId)
      },
      _count: {
        role: true
      }
    });

    const memberActivity = await db.activityLog.groupBy({
      by: ['actionType'],
      where: {
        groupId: Number(groupId),
        actionType: {
          in: ['MEMBER_JOINED', 'MEMBER_LEFT', 'MEMBER_REMOVED']
        }
      },
      _count: {
        actionType: true
      }
    });

    return res.status(200).json({
      message: "Group member statistics retrieved successfully",
      stats: {
        roleDistribution: stats,
        memberActivity: memberActivity,
        totalMembers: group.maxMembers,
        currentMembers: stats.reduce((total, stat) => total + stat._count.role, 0),
        availableSlots: group.maxMembers - stats.reduce((total, stat) => total + stat._count.role, 0)
      }
    });

  } catch (error) {
    console.error("Error fetching member statistics:", error);
    return res.status(500).json({
      message: "Failed to fetch member statistics"
    });
  }
};
