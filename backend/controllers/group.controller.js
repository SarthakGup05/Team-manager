import { db } from "../libs/db.js";

// Create a new group
export const createGroup = async (req, res) => {
  try {
    const { name, description } = req.body;
    
    if (!name || !description) {
      return res.status(400).json({ 
        message: "Name and description are required" 
      });
    }

    // Check if user is already admin of another group
    const existingAdminGroup = await db.group.findFirst({
      where: {
        adminId: req.user.id,
        status: "ACTIVE"
      }
    });

    if (existingAdminGroup) {
      return res.status(400).json({
        message: "You can only be admin of one group at a time. Delete your current group to create a new one."
      });
    }

    // Check if user is already a member of another group
    const existingMembership = await db.groupMember.findFirst({
      where: {
        userId: req.user.id
      }
    });

    if (existingMembership) {
      return res.status(400).json({
        message: "You are already a member of another group. Leave your current group to create a new one."
      });
    }

    // Create group with admin as first member
    const group = await db.group.create({
      data: {
        name,
        description,
        adminId: req.user.id,
        members: {
          create: {
            userId: req.user.id,
            role: "ADMIN"
          }
        }
      },
      include: {
        admin: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        members: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true
              }
            }
          }
        },
        _count: {
          select: {
            members: true,
            applications: true
          }
        }
      }
    });

    // Log activity
    await db.activityLog.create({
      data: {
        userId: req.user.id,
        groupId: group.id,
        actionType: "GROUP_CREATED",
        description: `Group "${group.name}" created`,
        metadata: {
          groupName: group.name,
          groupDescription: group.description
        }
      }
    });

    return res.status(201).json({
      message: "Group created successfully",
      group
    });

  } catch (error) {
    console.error('Error creating group:', error);
    return res.status(500).json({ 
      message: "Failed to create group" 
    });
  }
};

// Get all available groups (for discovery)
export const getAvailableGroups = async (req, res) => {
  try {
    const groups = await db.group.findMany({
      where: {
        status: "ACTIVE",
        members: {
          none: {
            userId: req.user.id
          }
        }
      },
      include: {
        admin: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        _count: {
          select: {
            members: true,
            applications: true
          }
        }
      },
      orderBy: {
        createdAt: "desc"
      }
    });

    // Filter groups that have available slots
    const availableGroups = groups.filter(group => 
      group._count.members < group.maxMembers
    );

    return res.status(200).json({
      message: "Available groups retrieved successfully",
      groups: availableGroups
    });

  } catch (error) {
    console.error('Error fetching available groups:', error);
    return res.status(500).json({ 
      message: "Failed to fetch groups" 
    });
  }
};

// Get user's groups (where user is admin or member)
export const getUserGroups = async (req, res) => {
  try {
    const userGroups = await db.groupMember.findMany({
      where: {
        userId: req.user.id
      },
      include: {
        group: {
          include: {
            admin: {
              select: {
                id: true,
                name: true,
                email: true
              }
            },
            members: {
              include: {
                user: {
                  select: {
                    id: true,
                    name: true,
                    email: true
                  }
                }
              }
            },
            applications: {
              where: {
                status: "PENDING"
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
            },
            notices: {
              take: 5,
              orderBy: {
                createdAt: "desc"
              },
              include: {
                author: {
                  select: {
                    id: true,
                    name: true
                  }
                }
              }
            },
            activityLogs: {
              take: 10,
              orderBy: {
                timestamp: "desc"
              },
              select: {
                id: true,
                actionType: true,
                description: true,
                timestamp: true,
                user: {
                  select: {
                    id: true,
                    name: true
                  }
                }
              }
            },
            _count: {
              select: {
                members: true,
                applications: true,
                notices: true
              }
            }
          }
        }
      }
    });

    return res.status(200).json({
      message: "User groups retrieved successfully",
      groups: userGroups.map(membership => ({
        ...membership.group,
        userRole: membership.role
      }))
    });

  } catch (error) {
    console.error('Error fetching user groups:', error);
    return res.status(500).json({ 
      message: "Failed to fetch user groups" 
    });
  }
};

// Get group by ID
export const getGroupById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const group = await db.group.findUnique({
      where: { 
        id: Number(id),
        status: "ACTIVE"
      },
      include: {
        admin: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        members: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                profile: true
              }
            }
          }
        },
        applications: {
          where: {
            status: "PENDING"
          },
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                profile: true
              }
            }
          },
          orderBy: {
            appliedAt: "desc"
          }
        },
        notices: {
          orderBy: {
            createdAt: "desc"
          },
          include: {
            author: {
              select: {
                id: true,
                name: true
              }
            }
          }
        },
        activityLogs: {
          take: 20,
          orderBy: {
            timestamp: "desc"
          },
          include: {
            user: {
              select: {
                id: true,
                name: true
              }
            }
          }
        },
        _count: {
          select: {
            members: true,
            applications: true,
            notices: true
          }
        }
      }
    });

    if (!group) {
      return res.status(404).json({ 
        message: "Group not found" 
      });
    }

    return res.status(200).json({
      message: "Group retrieved successfully",
      group
    });

  } catch (error) {
    console.error('Error fetching group:', error);
    return res.status(500).json({ 
      message: "Failed to fetch group" 
    });
  }
};

// Update group (only by admin)
export const updateGroup = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description } = req.body;

    if (!name && !description) {
      return res.status(400).json({
        message: "At least one field (name or description) is required"
      });
    }

    // Check if user is admin of this group
    const group = await db.group.findUnique({
      where: { id: Number(id) }
    });

    if (!group || group.status !== "ACTIVE") {
      return res.status(404).json({ 
        message: "Group not found" 
      });
    }

    if (group.adminId !== req.user.id) {
      return res.status(403).json({ 
        message: "Only group admin can update group details" 
      });
    }

    const updateData = {};
    if (name) updateData.name = name;
    if (description) updateData.description = description;

    const updatedGroup = await db.group.update({
      where: { id: Number(id) },
      data: updateData,
      include: {
        admin: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        members: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true
              }
            }
          }
        }
      }
    });

    // Log activity
    await db.activityLog.create({
      data: {
        userId: req.user.id,
        groupId: Number(id),
        actionType: "GROUP_CREATED", // You might want to add GROUP_UPDATED to enum
        description: `Group "${updatedGroup.name}" updated`,
        metadata: {
          changes: updateData
        }
      }
    });

    return res.status(200).json({
      message: "Group updated successfully",
      group: updatedGroup
    });

  } catch (error) {
    console.error('Error updating group:', error);
    return res.status(500).json({ 
      message: "Failed to update group" 
    });
  }
};

// Delete group (only by admin)
export const deleteGroup = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if user is admin of this group
    const group = await db.group.findUnique({
      where: { id: Number(id) },
      include: {
        members: true,
        applications: true
      }
    });

    if (!group || group.status !== "ACTIVE") {
      return res.status(404).json({ 
        message: "Group not found" 
      });
    }

    if (group.adminId !== req.user.id) {
      return res.status(403).json({ 
        message: "Only group admin can delete the group" 
      });
    }

    // Log activity before deletion
    await db.activityLog.create({
      data: {
        userId: req.user.id,
        groupId: Number(id),
        actionType: "GROUP_DELETED",
        description: `Group "${group.name}" deleted`,
        metadata: {
          groupName: group.name,
          memberCount: group.members.length,
          pendingApplications: group.applications.filter(app => app.status === "PENDING").length
        }
      }
    });

    // Soft delete the group
    await db.group.update({
      where: { id: Number(id) },
      data: { 
        status: "DELETED" 
      }
    });

    // Remove all members
    await db.groupMember.deleteMany({
      where: {
        groupId: Number(id)
      }
    });

    // Update all pending applications to expired
    await db.application.updateMany({
      where: {
        groupId: Number(id),
        status: "PENDING"
      },
      data: {
        status: "EXPIRED"
      }
    });

    return res.status(200).json({ 
      message: "Group deleted successfully" 
    });

  } catch (error) {
    console.error('Error deleting group:', error);
    return res.status(500).json({ 
      message: "Failed to delete group" 
    });
  }
};

// Remove member from group (only by admin)
export const removeMemberFromGroup = async (req, res) => {
  try {
    const { groupId, userId } = req.params;

    const group = await db.group.findUnique({
      where: { id: Number(groupId) }
    });

    if (!group || group.status !== "ACTIVE") {
      return res.status(404).json({ 
        message: "Group not found" 
      });
    }

    // Only admin can remove members
    if (group.adminId !== req.user.id) {
      return res.status(403).json({ 
        message: "Only group admin can remove members" 
      });
    }

    // Cannot remove admin from group
    if (Number(userId) === group.adminId) {
      return res.status(400).json({
        message: "Cannot remove admin from group. Delete the group instead."
      });
    }

    // Get user info for logging
    const memberToRemove = await db.user.findUnique({
      where: { id: Number(userId) },
      select: { name: true }
    });

    // Remove the member
    await db.groupMember.delete({
      where: {
        userId_groupId: {
          userId: Number(userId),
          groupId: Number(groupId)
        }
      }
    });

    // Log activity
    await db.activityLog.create({
      data: {
        userId: req.user.id,
        groupId: Number(groupId),
        actionType: "MEMBER_REMOVED",
        description: `${memberToRemove?.name || 'Member'} removed from group`,
        metadata: {
          removedUserId: Number(userId),
          removedUserName: memberToRemove?.name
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

// Leave group (for regular members)
export const leaveGroup = async (req, res) => {
  try {
    const { groupId } = req.params;

    const group = await db.group.findUnique({
      where: { id: Number(groupId) }
    });

    if (!group || group.status !== "ACTIVE") {
      return res.status(404).json({ 
        message: "Group not found" 
      });
    }

    // Admin cannot leave group, must delete it instead
    if (group.adminId === req.user.id) {
      return res.status(400).json({
        message: "Admin cannot leave group. Delete the group instead."
      });
    }

    // Check if user is actually a member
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

    // Remove the member
    await db.groupMember.delete({
      where: {
        userId_groupId: {
          userId: req.user.id,
          groupId: Number(groupId)
        }
      }
    });

    // Log activity
    await db.activityLog.create({
      data: {
        userId: req.user.id,
        groupId: Number(groupId),
        actionType: "MEMBER_LEFT",
        description: `User left the group`,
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
