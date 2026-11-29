const crypto = require('crypto');
const { supabase, isConfigured, devStore } = require('../config/database');

/**
 * Administrator Controller
 * Platform Overview, User Management, Coach & Candidate Management
 * Udyog Saarthi - Day 4 Module 2
 */
const adminController = {
  /**
   * GET /api/admin/dashboard
   * Real platform metrics and statistics across all modules
   */
  async getDashboardOverview(req, res, next) {
    try {
      let totalCandidates = 0;
      let activeCoaches = 0;
      let publishedJobs = 0;
      let pendingJobVerifications = 0;
      let totalApplications = 0;
      let candidatesReceivingCoaching = 0;
      let completedCoachingSessions = 0;
      let learningResourcesCount = 0;
      let mockTestAttemptsCount = 0;
      let confirmedPlacementsCount = 0;

      if (isConfigured && supabase) {
        const [
          { count: candCount },
          { count: coachCount },
          { count: jobsCount },
          { count: appCount },
          { count: sessCount },
          { count: learnCount },
          { count: mockCount },
          { count: placeCount },
        ] = await Promise.all([
          supabase.from('users').select('*', { count: 'exact', head: true }).eq('role', 'candidate'),
          supabase.from('users').select('*', { count: 'exact', head: true }).eq('role', 'job_coach'),
          supabase.from('jobs').select('*', { count: 'exact', head: true }),
          supabase.from('job_applications').select('*', { count: 'exact', head: true }),
          supabase.from('coaching_sessions').select('*', { count: 'exact', head: true }).eq('status', 'completed'),
          supabase.from('learning_resources').select('*', { count: 'exact', head: true }),
          supabase.from('mock_test_attempts').select('*', { count: 'exact', head: true }),
          supabase.from('placement_records').select('*', { count: 'exact', head: true }).eq('joining_status', 'confirmed'),
        ]);

        totalCandidates = candCount || 0;
        activeCoaches = coachCount || 0;
        publishedJobs = jobsCount || 0;
        totalApplications = appCount || 0;
        completedCoachingSessions = sessCount || 0;
        learningResourcesCount = learnCount || 0;
        mockTestAttemptsCount = mockCount || 0;
        confirmedPlacementsCount = placeCount || 0;
      } else {
        const users = Array.from(devStore.users.values());
        totalCandidates = users.filter((u) => u.role === 'candidate').length;
        activeCoaches = users.filter((u) => u.role === 'job_coach' && u.is_active !== false).length;
        
        const jobs = Array.from(devStore.jobs.values());
        publishedJobs = jobs.filter((j) => j.is_published !== false).length;
        pendingJobVerifications = jobs.filter((j) => j.verification_status === 'pending' || j.is_verified === false).length;

        totalApplications = devStore.applications ? devStore.applications.size : 0;
        
        const activeAssignments = Array.from(devStore.coachAssignments.values()).filter((ca) => ca.is_active);
        candidatesReceivingCoaching = new Set(activeAssignments.map((ca) => ca.candidate_id)).size;

        const sessions = Array.from(devStore.coachingSessions.values());
        completedCoachingSessions = sessions.filter((s) => s.status === 'completed').length;

        learningResourcesCount = devStore.learningResources ? devStore.learningResources.size : 0;
        mockTestAttemptsCount = devStore.mockTestAttempts ? devStore.mockTestAttempts.size : 0;
        confirmedPlacementsCount = devStore.placementRecords ? devStore.placementRecords.size : 0;
      }

      return res.json({
        success: true,
        data: {
          totalCandidates,
          activeCoaches,
          publishedJobs,
          pendingJobVerifications,
          totalApplications,
          candidatesReceivingCoaching,
          completedCoachingSessions,
          learningResourcesCount,
          mockTestAttemptsCount,
          confirmedPlacementsCount,
          timestamp: new Date().toISOString(),
        },
      });
    } catch (err) {
      next(err);
    }
  },

  /**
   * GET /api/admin/users
   * List users with optional role filtering and name/email search
   */
  async getUsers(req, res, next) {
    try {
      const { role, search, status } = req.query;

      let usersList = [];

      if (isConfigured && supabase) {
        let query = supabase.from('users').select('id, full_name, email, phone, role, created_at');
        if (role && role !== 'all') {
          query = query.eq('role', role);
        }
        if (search) {
          query = query.or(`full_name.ilike.%${search}%,email.ilike.%${search}%`);
        }
        const { data, error } = await query.order('created_at', { ascending: false });
        if (error) throw error;
        usersList = data || [];
      } else {
        usersList = Array.from(devStore.users.values()).map((u) => ({
          id: u.id,
          full_name: u.full_name,
          email: u.email,
          phone: u.phone,
          role: u.role,
          is_active: u.is_active !== false,
          created_at: u.created_at,
        }));

        if (role && role !== 'all') {
          usersList = usersList.filter((u) => u.role === role);
        }
        if (status) {
          const isActive = status === 'active';
          usersList = usersList.filter((u) => u.is_active === isActive);
        }
        if (search) {
          const s = search.toLowerCase();
          usersList = usersList.filter(
            (u) =>
              (u.full_name && u.full_name.toLowerCase().includes(s)) ||
              (u.email && u.email.toLowerCase().includes(s))
          );
        }
      }

      return res.json({ success: true, count: usersList.length, data: usersList });
    } catch (err) {
      next(err);
    }
  },

  /**
   * PATCH /api/admin/users/:id/status
   * Activate or deactivate user accounts
   */
  async updateUserStatus(req, res, next) {
    try {
      const { id } = req.params;
      const { isActive } = req.body;
      const adminUser = req.user;

      if (typeof isActive !== 'boolean') {
        return res.status(400).json({ success: false, error: 'isActive must be a boolean.' });
      }

      let user = devStore.users.get(id);
      if (!user) {
        return res.status(404).json({ success: false, error: 'User not found.' });
      }

      user.is_active = isActive;
      user.updated_at = new Date().toISOString();
      devStore.users.set(id, user);

      // Audit log
      const auditLog = {
        id: 'log-' + crypto.randomUUID().slice(0, 8),
        admin_id: adminUser.id,
        admin_name: adminUser.full_name || 'Administrator',
        action: isActive ? 'ACTIVATE_USER' : 'DEACTIVATE_USER',
        target_entity: 'users',
        target_id: id,
        details: { email: user.email, role: user.role, newStatus: isActive },
        created_at: new Date().toISOString(),
      };
      if (devStore.adminAuditLogs) {
        devStore.adminAuditLogs.set(auditLog.id, auditLog);
      }

      return res.json({
        success: true,
        message: `User account has been ${isActive ? 'activated' : 'deactivated'}.`,
        data: { id: user.id, is_active: user.is_active },
      });
    } catch (err) {
      next(err);
    }
  },

  /**
   * PATCH /api/admin/users/:id/role
   * Update user role (e.g. promoting coach or administrator)
   */
  async updateUserRole(req, res, next) {
    try {
      const { id } = req.params;
      const { role } = req.body;
      const adminUser = req.user;

      const allowedRoles = ['candidate', 'job_coach', 'parent_guardian', 'parent', 'administrator'];
      if (!allowedRoles.includes(role)) {
        return res.status(400).json({
          success: false,
          error: `Invalid role. Allowed: ${allowedRoles.join(', ')}`,
        });
      }

      let user = devStore.users.get(id);
      if (!user) {
        return res.status(404).json({ success: false, error: 'User not found.' });
      }

      const previousRole = user.role;
      user.role = role;
      user.updated_at = new Date().toISOString();
      devStore.users.set(id, user);

      // Audit log
      const auditLog = {
        id: 'log-' + crypto.randomUUID().slice(0, 8),
        admin_id: adminUser.id,
        admin_name: adminUser.full_name || 'Administrator',
        action: 'UPDATE_USER_ROLE',
        target_entity: 'users',
        target_id: id,
        details: { email: user.email, previousRole, newRole: role },
        created_at: new Date().toISOString(),
      };
      if (devStore.adminAuditLogs) {
        devStore.adminAuditLogs.set(auditLog.id, auditLog);
      }

      return res.json({
        success: true,
        message: `User role updated to ${role}.`,
        data: { id: user.id, role: user.role },
      });
    } catch (err) {
      next(err);
    }
  },

  /**
   * GET /api/admin/coaches
   * List job coaches with specialization, languages, and assigned workload
   */
  async getCoaches(req, res, next) {
    try {
      const users = Array.from(devStore.users.values()).filter((u) => u.role === 'job_coach');
      const assignments = Array.from(devStore.coachAssignments.values()).filter((ca) => ca.is_active);
      const sessions = Array.from(devStore.coachingSessions.values());

      const coaches = users.map((c) => {
        const assignedCandidates = assignments.filter((ca) => ca.coach_id === c.id);
        const completed = sessions.filter((s) => s.coach_id === c.id && s.status === 'completed');

        return {
          id: c.id,
          full_name: c.full_name,
          email: c.email,
          phone: c.phone,
          organization: c.organization || 'National Vocational Mentorship Cell',
          specializations: c.specializations || ['Interview preparation', 'Workplace readiness'],
          languages: c.languages || ['Hindi', 'English'],
          activeCandidatesCount: assignedCandidates.length,
          completedSessionsCount: completed.length,
          is_active: c.is_active !== false,
          created_at: c.created_at,
        };
      });

      return res.json({ success: true, data: coaches });
    } catch (err) {
      next(err);
    }
  },

  /**
   * POST /api/admin/coaches/assign
   * Assign or reassign coach to candidate
   */
  async assignCoach(req, res, next) {
    try {
      const { candidateId, coachId } = req.body;
      const adminUser = req.user;

      if (!candidateId || !coachId) {
        return res.status(400).json({ success: false, error: 'candidateId and coachId are required.' });
      }

      const candidate = devStore.users.get(candidateId);
      const coach = devStore.users.get(coachId);

      if (!candidate || candidate.role !== 'candidate') {
        return res.status(404).json({ success: false, error: 'Candidate not found.' });
      }
      if (!coach || coach.role !== 'job_coach') {
        return res.status(404).json({ success: false, error: 'Job coach not found.' });
      }

      // Check existing assignment
      let assignment = Array.from(devStore.coachAssignments.values()).find(
        (ca) => ca.candidate_id === candidateId && ca.is_active
      );

      if (assignment) {
        assignment.coach_id = coach.id;
        assignment.coach_name = coach.full_name;
        assignment.coach_organization = coach.organization || 'NIEPMD';
        assignment.coach_specialization = coach.specializations || [];
        assignment.coach_phone = coach.phone;
        assignment.coach_email = coach.email;
        assignment.languages_supported = coach.languages || ['Hindi', 'English'];
        assignment.assigned_at = new Date().toISOString();
        devStore.coachAssignments.set(assignment.id, assignment);
      } else {
        const id = 'ca-' + crypto.randomUUID().slice(0, 8);
        assignment = {
          id,
          candidate_id: candidate.id,
          coach_id: coach.id,
          coach_name: coach.full_name,
          coach_organization: coach.organization || 'NIEPMD',
          coach_phone: coach.phone,
          coach_email: coach.email,
          coach_specialization: coach.specializations || [],
          languages_supported: coach.languages || ['Hindi', 'English'],
          assigned_at: new Date().toISOString(),
          is_active: true,
        };
        devStore.coachAssignments.set(id, assignment);
      }

      // Audit log
      const auditLog = {
        id: 'log-' + crypto.randomUUID().slice(0, 8),
        admin_id: adminUser.id,
        admin_name: adminUser.full_name || 'Administrator',
        action: 'ASSIGN_COACH',
        target_entity: 'coach_assignments',
        target_id: assignment.id,
        details: { candidate: candidate.full_name, coach: coach.full_name },
        created_at: new Date().toISOString(),
      };
      if (devStore.adminAuditLogs) {
        devStore.adminAuditLogs.set(auditLog.id, auditLog);
      }

      return res.json({
        success: true,
        message: `Assigned coach ${coach.full_name} to ${candidate.full_name}.`,
        data: assignment,
      });
    } catch (err) {
      next(err);
    }
  },

  /**
   * GET /api/admin/candidates
   * Administrative overview of candidates: education, skills, application progression
   * (Sensitive disability records remain protected)
   */
  async getCandidates(req, res, next) {
    try {
      const candidates = Array.from(devStore.users.values()).filter((u) => u.role === 'candidate');
      const assignments = Array.from(devStore.coachAssignments.values()).filter((ca) => ca.is_active);

      const overview = candidates.map((cand) => {
        const profile = devStore.candidateProfiles.get(cand.id) || {};
        const assignment = assignments.find((ca) => ca.candidate_id === cand.id);

        let applicationCount = 0;
        if (devStore.applications) {
          applicationCount = Array.from(devStore.applications.values()).filter(
            (a) => a.user_id === cand.id
          ).length;
        }

        return {
          id: cand.id,
          full_name: cand.full_name,
          email: cand.email,
          phone: cand.phone,
          education: profile.education || 'Higher Secondary (12th)',
          skills: profile.skills || 'Basic Computer Literacy',
          preferred_sector: profile.preferred_sector || 'Government / Public Sector',
          applicationCount,
          assignedCoachName: assignment ? assignment.coach_name : 'Unassigned',
          placementStatus: profile.status || 'active_jobseeker',
          confirmedEmployer: profile.confirmed_employer || null,
          created_at: cand.created_at,
        };
      });

      return res.json({ success: true, count: overview.length, data: overview });
    } catch (err) {
      next(err);
    }
  },
};

module.exports = adminController;
