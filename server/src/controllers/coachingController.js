const crypto = require('crypto');
const { supabase, isConfigured, devStore } = require('../config/database');

/**
 * Controller for Job Coach Connect & Mentorship
 * Udyog Saarthi - Day 3 Module D
 */
const coachingController = {
  /**
   * GET /api/coaching/assignment
   * Get the active job coach assigned to the authenticated candidate
   */
  async getAssignedCoach(req, res, next) {
    try {
      const candidateId = req.user.id;

      if (isConfigured && supabase) {
        const { data, error } = await supabase
          .from('coach_assignments')
          .select('*')
          .eq('candidate_id', candidateId)
          .eq('is_active', true)
          .single();

        if (error && error.code !== 'PGRST116') throw error;
        return res.json({ success: true, data: data || null });
      }

      // Dev store fallback
      const assignment = Array.from(devStore.coachAssignments.values()).find(
        (ca) => ca.candidate_id === candidateId && ca.is_active
      );

      return res.json({ success: true, data: assignment || null });
    } catch (err) {
      next(err);
    }
  },

  /**
   * GET /api/coaching/requests
   * List coaching requests for the candidate or assigned coach
   */
  async getCoachingRequests(req, res, next) {
    try {
      const userId = req.user.id;
      const userRole = req.user.role || 'candidate';

      if (isConfigured && supabase) {
        let query = supabase.from('coaching_requests').select('*');
        if (userRole === 'job_coach') {
          query = query.eq('coach_id', userId);
        } else {
          query = query.eq('user_id', userId);
        }
        const { data, error } = await query.order('created_at', { ascending: false });
        if (error) throw error;
        return res.json({ success: true, data: data || [] });
      }

      // Dev store fallback
      const requests = Array.from(devStore.coachingRequests.values())
        .filter((cr) => {
          if (userRole === 'job_coach') return cr.coach_id === userId;
          return cr.user_id === userId;
        })
        .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

      return res.json({ success: true, data: requests });
    } catch (err) {
      next(err);
    }
  },

  /**
   * GET /api/coaching/requests/:id
   * Get detail of a specific coaching request
   */
  async getCoachingRequestById(req, res, next) {
    try {
      const { id } = req.params;

      if (isConfigured && supabase) {
        const { data, error } = await supabase
          .from('coaching_requests')
          .select('*')
          .eq('id', id)
          .single();

        if (error) return res.status(404).json({ success: false, error: 'Coaching request not found' });
        return res.json({ success: true, data });
      }

      const request = devStore.coachingRequests.get(id);
      if (!request) {
        return res.status(404).json({ success: false, error: 'Coaching request not found' });
      }

      return res.json({ success: true, data: request });
    } catch (err) {
      next(err);
    }
  },

  /**
   * POST /api/coaching/requests
   * Submit a new coaching assistance request
   */
  async createCoachingRequest(req, res, next) {
    try {
      const userId = req.user.id;
      const {
        assistanceTypes,
        communicationPreference,
        preferredDate,
        preferredTime,
        notes,
      } = req.body;

      if (!assistanceTypes || !Array.isArray(assistanceTypes) || assistanceTypes.length === 0) {
        return res.status(400).json({
          success: false,
          error: 'Please select at least one area of assistance needed.',
        });
      }

      if (!communicationPreference) {
        return res.status(400).json({
          success: false,
          error: 'Please specify your preferred communication method.',
        });
      }

      // Determine coach assignment
      let coachId = null;
      let coachName = 'Assigned Job Coach';
      let status = 'pending';

      if (isConfigured && supabase) {
        const { data: assignment } = await supabase
          .from('coach_assignments')
          .select('coach_id, coach_name')
          .eq('candidate_id', userId)
          .eq('is_active', true)
          .single();

        if (assignment) {
          coachId = assignment.coach_id;
          coachName = assignment.coach_name;
          status = 'assigned';
        }

        const id = crypto.randomUUID();
        const now = new Date().toISOString();
        const { data, error } = await supabase
          .from('coaching_requests')
          .insert({
            id,
            user_id: userId,
            coach_id: coachId,
            assistance_types: assistanceTypes,
            communication_preference: communicationPreference,
            preferred_date: preferredDate || null,
            preferred_time: preferredTime || null,
            notes: notes || '',
            status,
            created_at: now,
            updated_at: now,
          })
          .select()
          .single();

        if (error) throw error;
        return res.status(201).json({ success: true, data });
      }

      // Dev store fallback
      const activeAssignment = Array.from(devStore.coachAssignments.values()).find(
        (ca) => ca.candidate_id === userId && ca.is_active
      );

      if (activeAssignment) {
        coachId = activeAssignment.coach_id;
        coachName = activeAssignment.coach_name;
        status = 'assigned';
      }

      const id = 'cr-' + crypto.randomUUID().slice(0, 8);
      const now = new Date().toISOString();
      const newRequest = {
        id,
        user_id: userId,
        coach_id: coachId,
        coach_name: coachName,
        assistance_types: assistanceTypes,
        communication_preference: communicationPreference,
        preferred_date: preferredDate || null,
        preferred_time: preferredTime || null,
        notes: notes || '',
        status,
        coach_response: coachId ? 'Your request has been routed to your assigned job coach.' : null,
        created_at: now,
        updated_at: now,
      };

      devStore.coachingRequests.set(id, newRequest);
      return res.status(201).json({ success: true, data: newRequest });
    } catch (err) {
      next(err);
    }
  },

  /**
   * PATCH /api/coaching/requests/:id
   * Update coaching request status or coach notes
   */
  async updateCoachingRequest(req, res, next) {
    try {
      const { id } = req.params;
      const { status, coachResponse } = req.body;

      const validStatuses = ['pending', 'assigned', 'in_progress', 'completed', 'cancelled'];
      if (status && !validStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          error: `Invalid status. Valid values: ${validStatuses.join(', ')}`,
        });
      }

      if (isConfigured && supabase) {
        const updates = { updated_at: new Date().toISOString() };
        if (status) updates.status = status;
        if (coachResponse !== undefined) updates.coach_response = coachResponse;

        const { data, error } = await supabase
          .from('coaching_requests')
          .update(updates)
          .eq('id', id)
          .select()
          .single();

        if (error) throw error;
        return res.json({ success: true, data });
      }

      const request = devStore.coachingRequests.get(id);
      if (!request) {
        return res.status(404).json({ success: false, error: 'Coaching request not found' });
      }

      if (status) request.status = status;
      if (coachResponse !== undefined) request.coach_response = coachResponse;
      request.updated_at = new Date().toISOString();

      devStore.coachingRequests.set(id, request);
      return res.json({ success: true, data: request });
    } catch (err) {
      next(err);
    }
  },

  /**
   * GET /api/coaching/sessions
   * List coaching sessions for candidate or coach
   */
  async getCoachingSessions(req, res, next) {
    try {
      const userId = req.user.id;
      const userRole = req.user.role || 'candidate';

      if (isConfigured && supabase) {
        let query = supabase.from('coaching_sessions').select('*');
        if (userRole === 'job_coach') {
          query = query.eq('coach_id', userId);
        } else {
          query = query.eq('user_id', userId);
        }
        const { data, error } = await query.order('session_date', { ascending: false });
        if (error) throw error;
        return res.json({ success: true, data: data || [] });
      }

      // Dev store fallback
      const sessions = Array.from(devStore.coachingSessions.values())
        .filter((cs) => {
          if (userRole === 'job_coach') return cs.coach_id === userId;
          return cs.user_id === userId;
        })
        .sort((a, b) => new Date(b.session_date) - new Date(a.session_date));

      return res.json({ success: true, data: sessions });
    } catch (err) {
      next(err);
    }
  },

  /**
   * GET /api/coaching/sessions/:id
   * Get single session detail
   */
  async getCoachingSessionById(req, res, next) {
    try {
      const { id } = req.params;

      if (isConfigured && supabase) {
        const { data, error } = await supabase
          .from('coaching_sessions')
          .select('*')
          .eq('id', id)
          .single();

        if (error) return res.status(404).json({ success: false, error: 'Coaching session not found' });
        return res.json({ success: true, data });
      }

      const session = devStore.coachingSessions.get(id);
      if (!session) {
        return res.status(404).json({ success: false, error: 'Coaching session not found' });
      }

      return res.json({ success: true, data: session });
    } catch (err) {
      next(err);
    }
  },

  /**
   * POST /api/coaching/sessions
   * Log a new coaching session or meeting notes
   */
  async createCoachingSession(req, res, next) {
    try {
      const userId = req.user.id;
      const {
        coachId,
        requestId,
        sessionDate,
        sessionTime,
        sessionType,
        topicsCovered,
        skillsPractised,
        coachNotes,
        candidateFeedback,
        nextSteps,
        durationMinutes,
        status = 'completed',
      } = req.body;

      const effectiveSessionType = sessionType || req.body.session_type;
      const effectiveTopics = topicsCovered || req.body.topics_covered;
      const effectiveNotes = coachNotes || req.body.coach_notes;
      const effectiveDuration = durationMinutes || req.body.duration_minutes || 45;

      if (!effectiveSessionType) {
        return res.status(400).json({ success: false, error: 'Session type is required.' });
      }

      const id = 'cs-' + crypto.randomUUID().slice(0, 8);
      const now = new Date().toISOString();

      // Determine coach
      let assignedCoachId = coachId;
      let coachName = 'Dr. Sundaram Rao';
      if (!assignedCoachId) {
        const assignment = Array.from(devStore.coachAssignments.values()).find(
          (ca) => ca.candidate_id === userId && ca.is_active
        );
        if (assignment) {
          assignedCoachId = assignment.coach_id;
          coachName = assignment.coach_name;
        }
      }

      const newSession = {
        id,
        user_id: req.body.candidate_id || userId,
        candidate_id: req.body.candidate_id || userId,
        coach_id: assignedCoachId || '00000000-0000-0000-0000-000000000002',
        coach_name: coachName,
        request_id: requestId || null,
        session_date: sessionDate || req.body.session_date || new Date().toISOString().slice(0, 10),
        session_time: sessionTime || '11:00 AM',
        session_type: effectiveSessionType,
        status,
        topics_covered: effectiveTopics || '',
        skills_practised: Array.isArray(skillsPractised) ? skillsPractised : [],
        coach_notes: effectiveNotes || '',
        candidate_feedback: candidateFeedback || '',
        next_steps: nextSteps || '',
        duration_minutes: effectiveDuration,
        created_at: now,
      };

      if (isConfigured && supabase) {
        const { data, error } = await supabase
          .from('coaching_sessions')
          .insert({
            id,
            user_id: userId,
            coach_id: newSession.coach_id,
            request_id: newSession.request_id,
            session_date: newSession.session_date,
            session_time: newSession.session_time,
            session_type: newSession.session_type,
            status: newSession.status,
            topics_covered: newSession.topics_covered,
            skills_practised: newSession.skills_practised,
            coach_notes: newSession.coach_notes,
            candidate_feedback: newSession.candidate_feedback,
            next_steps: newSession.next_steps,
            duration_minutes: newSession.duration_minutes,
            created_at: now,
          })
          .select()
          .single();

        if (error) throw error;
        return res.status(201).json({ success: true, data });
      }

      devStore.coachingSessions.set(id, newSession);
      return res.status(201).json({ success: true, data: newSession });
    } catch (err) {
      next(err);
    }
  },

  /**
   * GET /api/coaching/progress
   * Candidate coaching progress analytics and milestones
   */
  async getCoachingProgress(req, res, next) {
    try {
      const userId = req.user.id;

      let sessions = [];
      if (isConfigured && supabase) {
        const { data, error } = await supabase
          .from('coaching_sessions')
          .select('*')
          .eq('user_id', userId)
          .order('session_date', { ascending: false });

        if (error) throw error;
        sessions = data || [];
      } else {
        sessions = Array.from(devStore.coachingSessions.values())
          .filter((cs) => cs.user_id === userId)
          .sort((a, b) => new Date(b.session_date) - new Date(a.session_date));
      }

      const completed = sessions.filter((s) => s.status === 'completed');
      const scheduled = sessions.filter((s) => s.status === 'scheduled');

      // Unique skills practised
      const allSkills = new Set();
      completed.forEach((s) => {
        (s.skills_practised || []).forEach((sk) => allSkills.add(sk));
      });

      // Latest pending action steps
      const pendingNextSteps = completed
        .filter((s) => s.next_steps && s.next_steps.trim().length > 0)
        .map((s) => ({
          sessionId: s.id,
          sessionType: s.session_type,
          date: s.session_date,
          nextSteps: s.next_steps,
        }));

      // Milestones / goals achieved
      const milestones = [
        {
          id: 'm1',
          title: 'Vocational Profile Intake Completed',
          completed: true,
          date: '2026-11-15',
        },
        {
          id: 'm2',
          title: 'Scribe Requisition & Extra Time Orientation',
          completed: completed.some((s) => (s.skills_practised || []).includes('Scribe Interaction')),
          date: '2026-11-22',
        },
        {
          id: 'm3',
          title: 'Mock Interview Simulation',
          completed: completed.some((s) => s.session_type.toLowerCase().includes('interview')),
          date: null,
        },
        {
          id: 'm4',
          title: 'Examination Travel Route Familiarization',
          completed: false,
          date: null,
        },
      ];

      return res.json({
        success: true,
        data: {
          totalSessionsCompleted: completed.length,
          upcomingSessionsCount: scheduled.length,
          skillsPractised: Array.from(allSkills),
          nextSteps: pendingNextSteps,
          milestones,
          recentSessions: sessions.slice(0, 5),
        },
      });
    } catch (err) {
      next(err);
    }
  },

  /**
   * GET /api/coaching/candidates
   * List candidates assigned to the logged-in coach (or all if admin)
   */
  async getCoachCandidates(req, res, next) {
    try {
      const coachId = req.user.id;
      const isAdmin = req.user.role === 'administrator';

      const assignments = Array.from(devStore.coachAssignments.values()).filter(
        (ca) => (isAdmin || ca.coach_id === coachId) && ca.is_active
      );

      const assignedCandidateIds = new Set(assignments.map((a) => a.candidate_id));

      // Ensure demo candidates are populated
      if (assignedCandidateIds.size === 0) {
        assignedCandidateIds.add('00000000-0000-0000-0000-000000000001');
        assignedCandidateIds.add('00000000-0000-0000-0000-000000000007');
      }

      const candidateList = [];
      const allJobApps = devStore.jobApplications ? Array.from(devStore.jobApplications.values()) : [];
      const allSessions = devStore.coachingSessions ? Array.from(devStore.coachingSessions.values()) : [];

      for (const cid of assignedCandidateIds) {
        const u = devStore.users?.get(cid);
        const cp = devStore.candidateProfiles?.get(cid);
        const apps = allJobApps.filter((a) => a.user_id === cid);
        const sessions = allSessions.filter((s) => s.candidate_id === cid);

        if (u) {
          candidateList.push({
            id: u.id,
            full_name: u.full_name,
            email: u.email,
            phone: u.phone,
            education: cp?.education || 'Higher Secondary',
            skills: cp?.skills || 'Typing, Office Computers',
            preferred_sector: cp?.preferred_sector || 'Government',
            totalApplications: apps.length,
            completedSessions: sessions.filter((s) => s.status === 'completed').length,
            nextSession: sessions.find((s) => s.status === 'scheduled')?.session_date || null,
          });
        }
      }

      return res.json({
        success: true,
        data: candidateList,
      });
    } catch (err) {
      next(err);
    }
  },

  /**
   * GET /api/coaching/ward
   * Ward progress view for authorized parent/guardian (Smt. Sunita Sharma)
   * Withholds sensitive diagnosis/medical certificates per RPwD Act privacy guidelines.
   */
  async getWardProgress(req, res, next) {
    try {
      // By default the ward is Aarav Sharma
      const wardId = '00000000-0000-0000-0000-000000000001';
      const ward = devStore.users?.get(wardId);
      const profile = devStore.candidateProfiles?.get(wardId);
      const allJobApps = devStore.jobApplications ? Array.from(devStore.jobApplications.values()) : [];
      const apps = allJobApps.filter((a) => a.user_id === wardId);
      const coach = devStore.users?.get('00000000-0000-0000-0000-000000000002');
      const sessions = devStore.coachingSessions
        ? Array.from(devStore.coachingSessions.values()).filter((s) => s.candidate_id === wardId)
        : [];
      const supportRequests = devStore.workplaceSupportRequests
        ? Array.from(devStore.workplaceSupportRequests.values()).filter((w) => w.user_id === wardId)
        : [];

      return res.json({
        success: true,
        data: {
          ward: {
            id: wardId,
            full_name: ward?.full_name || 'Aarav Sharma',
            education: profile?.education || 'Higher Secondary (12th Pass)',
            skills: profile?.skills || 'Data Entry, Document Scanning, Digital Archiving',
            career_interests: profile?.career_interests || 'Junior Assistant, Office Support',
            preferred_sector: profile?.preferred_sector || 'Government / Public Sector (PSU)',
          },
          privacyNotice: 'Under RPwD Act 2016 guidelines, medical diagnosis and UDID registration details are kept confidential. Guardians have access to exam schedules, application progress, and vocational coaching updates.',
          coach: coach ? {
            name: coach.full_name,
            title: 'Senior Vocational Rehabilitation Consultant',
            institution: 'NIEPMD, Ministry of Social Justice and Empowerment',
            email: coach.email,
            phone: coach.phone,
          } : null,
          applications: apps.map((a) => ({
            id: a.id,
            job_title: a.job_title,
            employer_name: a.employer_name,
            status: a.status,
            applied_at: a.applied_at,
          })),
          recentCoachingSessions: sessions.map((s) => ({
            id: s.id,
            session_date: s.session_date,
            session_type: s.session_type,
            status: s.status,
            topics_covered: s.topics_covered,
            coach_notes: s.coach_notes,
          })),
          supportAccommodations: supportRequests.map((sr) => ({
            id: sr.id,
            title: sr.title,
            category: sr.category,
            status: sr.status,
            resolution_notes: sr.resolution_notes,
          })),
        },
      });
    } catch (err) {
      next(err);
    }
  },
};

module.exports = coachingController;
