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
};

module.exports = coachingController;
