const crypto = require('crypto');
const { supabase, isConfigured, devStore } = require('../config/database');

/**
 * Controller for Workplace Support & Reasonable Accommodations
 * Under RPwD Act 2016 Section 20
 * Udyog Saarthi - Day 3 Module F
 */
const supportController = {
  /**
   * GET /api/support/requests
   * List workplace accommodation requests for the authenticated candidate
   */
  async getSupportRequests(req, res, next) {
    try {
      const userId = req.user.id;

      if (isConfigured && supabase) {
        const { data, error } = await supabase
          .from('workplace_support_requests')
          .select('*')
          .eq('user_id', userId)
          .order('created_at', { ascending: false });

        if (error) throw error;
        return res.json({ success: true, data: data || [] });
      }

      // Dev store fallback
      const requests = Array.from(devStore.workplaceSupportRequests.values())
        .filter((r) => r.user_id === userId)
        .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

      return res.json({ success: true, data: requests });
    } catch (err) {
      next(err);
    }
  },

  /**
   * GET /api/support/requests/:id
   * Get single accommodation request detail
   */
  async getSupportRequestById(req, res, next) {
    try {
      const { id } = req.params;

      if (isConfigured && supabase) {
        const { data, error } = await supabase
          .from('workplace_support_requests')
          .select('*')
          .eq('id', id)
          .single();

        if (error) return res.status(404).json({ success: false, error: 'Accommodation request not found' });
        return res.json({ success: true, data });
      }

      const request = devStore.workplaceSupportRequests.get(id);
      if (!request) {
        return res.status(404).json({ success: false, error: 'Accommodation request not found' });
      }

      return res.json({ success: true, data: request });
    } catch (err) {
      next(err);
    }
  },

  /**
   * POST /api/support/requests
   * Submit a new workplace accommodation request
   */
  async createSupportRequest(req, res, next) {
    try {
      const userId = req.user.id;
      const {
        jobId,
        jobTitle,
        employerName,
        category,
        title,
        description,
        justification,
      } = req.body;

      const validCategories = [
        'Assistive Technology',
        'Physical Accessibility',
        'Communication Support',
        'Travel & Transit',
        'Flexible Schedule',
        'Other',
      ];

      if (!category || !validCategories.includes(category)) {
        return res.status(400).json({
          success: false,
          error: `Please select a valid category: ${validCategories.join(', ')}`,
        });
      }

      if (!title || !title.trim()) {
        return res.status(400).json({
          success: false,
          error: 'Please provide a title for the accommodation request.',
        });
      }

      if (!description || !description.trim()) {
        return res.status(400).json({
          success: false,
          error: 'Please describe the accommodation needed in detail.',
        });
      }

      const id = 'wsr-' + crypto.randomUUID().slice(0, 8);
      const now = new Date().toISOString();

      const newRecord = {
        id,
        user_id: userId,
        job_id: jobId || null,
        job_title: jobTitle || null,
        employer_name: employerName || 'Designated Employer / Recruitment Authority',
        category,
        title: title.trim(),
        description: description.trim(),
        justification:
          justification?.trim() ||
          'Reasonable accommodation requested under Section 20 of the Rights of Persons with Disabilities Act 2016.',
        status: 'submitted',
        resolution_notes: null,
        created_at: now,
        updated_at: now,
      };

      if (isConfigured && supabase) {
        const { data, error } = await supabase
          .from('workplace_support_requests')
          .insert({
            id,
            user_id: userId,
            job_id: newRecord.job_id,
            employer_name: newRecord.employer_name,
            category: newRecord.category,
            title: newRecord.title,
            description: newRecord.description,
            justification: newRecord.justification,
            status: newRecord.status,
            created_at: now,
            updated_at: now,
          })
          .select()
          .single();

        if (error) throw error;
        return res.status(201).json({ success: true, data });
      }

      devStore.workplaceSupportRequests.set(id, newRecord);
      return res.status(201).json({ success: true, data: newRecord });
    } catch (err) {
      next(err);
    }
  },

  /**
   * PATCH /api/support/requests/:id
   * Update request status or resolution notes
   */
  async updateSupportRequest(req, res, next) {
    try {
      const { id } = req.params;
      const { status, resolutionNotes } = req.body;

      const validStatuses = [
        'submitted',
        'under_review',
        'approved',
        'in_progress',
        'resolved',
        'rejected',
      ];

      if (status && !validStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          error: `Invalid status. Valid values: ${validStatuses.join(', ')}`,
        });
      }

      if (isConfigured && supabase) {
        const updates = { updated_at: new Date().toISOString() };
        if (status) updates.status = status;
        if (resolutionNotes !== undefined) updates.resolution_notes = resolutionNotes;

        const { data, error } = await supabase
          .from('workplace_support_requests')
          .update(updates)
          .eq('id', id)
          .select()
          .single();

        if (error) throw error;
        return res.json({ success: true, data });
      }

      const request = devStore.workplaceSupportRequests.get(id);
      if (!request) {
        return res.status(404).json({ success: false, error: 'Accommodation request not found' });
      }

      if (status) request.status = status;
      if (resolutionNotes !== undefined) request.resolution_notes = resolutionNotes;
      request.updated_at = new Date().toISOString();

      devStore.workplaceSupportRequests.set(id, request);
      return res.json({ success: true, data: request });
    } catch (err) {
      next(err);
    }
  },
};

module.exports = supportController;
