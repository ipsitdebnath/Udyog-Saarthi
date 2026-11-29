const crypto = require('crypto');
const { supabase, isConfigured, devStore } = require('../config/database');

/**
 * Content Moderation Controller
 * Verification workflows for Job Opportunities, Learning Resources, and Mock Tests
 * Udyog Saarthi - Day 4 Module 3
 */
const moderationController = {
  // =========================================================================
  // 1. JOB MODERATION
  // =========================================================================

  /**
   * GET /api/moderation/jobs
   */
  async getJobs(req, res, next) {
    try {
      const { status, sector } = req.query;
      let jobsList = Array.from(devStore.jobs.values());

      if (status) {
        jobsList = jobsList.filter((j) => (j.verification_status || 'verified') === status);
      }
      if (sector) {
        jobsList = jobsList.filter((j) => j.sector === sector);
      }

      return res.json({ success: true, count: jobsList.length, data: jobsList });
    } catch (err) {
      next(err);
    }
  },

  /**
   * POST /api/moderation/jobs
   * Add a new verified or pending job opportunity
   */
  async createJob(req, res, next) {
    try {
      const adminUser = req.user;
      const {
        title,
        organization,
        sector = 'Government',
        location,
        description,
        simplified_description,
        education_requirements = [],
        required_skills = [],
        eligible_disability_categories = [],
        reservation_details = {},
        vacancy_details = {},
        age_requirement,
        employment_type = 'Full-time',
        application_deadline,
        notification_url,
        official_application_url,
        source_name,
        is_verified = true,
      } = req.body;

      if (!title || !organization) {
        return res.status(400).json({ success: false, error: 'Title and Organization are required.' });
      }

      const id = '00000000-0000-0000-0000-' + crypto.randomUUID().slice(24);
      const now = new Date().toISOString();

      const newJob = {
        id,
        title,
        organization,
        sector,
        location: location || 'All India',
        description: description || 'Recruitment notice under 4% PwD reservation.',
        simplified_description: simplified_description || description || '',
        education_requirements: Array.isArray(education_requirements) ? education_requirements : [education_requirements],
        required_skills: Array.isArray(required_skills) ? required_skills : [required_skills],
        eligible_disability_categories: Array.isArray(eligible_disability_categories) ? eligible_disability_categories : ['All PwD Categories'],
        reservation_details: reservation_details || { quota: '4% PwD Reservation' },
        vacancy_details: vacancy_details || { totalVacancies: 10, pwdVacancies: 2 },
        age_requirement: age_requirement || '18-27 years (Relaxable for PwD)',
        employment_type,
        application_deadline: application_deadline || new Date(Date.now() + 30 * 86400000).toISOString(),
        notification_url: notification_url || 'https://msje.gov.in',
        official_application_url: official_application_url || notification_url || 'https://msje.gov.in',
        source_name: source_name || 'Employment Gazette Circular',
        source_verified_at: now,
        is_verified: is_verified !== false,
        verification_status: is_verified ? 'verified' : 'pending',
        is_published: true,
        created_at: now,
      };

      devStore.jobs.set(id, newJob);

      // Audit log
      if (devStore.adminAuditLogs) {
        const auditLog = {
          id: 'log-' + crypto.randomUUID().slice(0, 8),
          admin_id: adminUser.id,
          admin_name: adminUser.full_name || 'Administrator',
          action: 'CREATE_JOB_OPPORTUNITY',
          target_entity: 'jobs',
          target_id: id,
          details: { title, organization, sector },
          created_at: now,
        };
        devStore.adminAuditLogs.set(auditLog.id, auditLog);
      }

      return res.status(201).json({ success: true, message: 'Job opportunity created successfully.', data: newJob });
    } catch (err) {
      next(err);
    }
  },

  /**
   * PATCH /api/moderation/jobs/:id
   * Verify, publish/unpublish, or edit an opportunity
   */
  async updateJob(req, res, next) {
    try {
      const { id } = req.params;
      const adminUser = req.user;
      const updates = req.body;

      let job = devStore.jobs.get(id);
      if (!job) {
        return res.status(404).json({ success: false, error: 'Job not found.' });
      }

      Object.assign(job, updates);
      job.updated_at = new Date().toISOString();
      if (updates.is_verified) {
        job.verification_status = 'verified';
        job.source_verified_at = new Date().toISOString();
      }

      devStore.jobs.set(id, job);

      // Audit log
      if (devStore.adminAuditLogs) {
        const auditLog = {
          id: 'log-' + crypto.randomUUID().slice(0, 8),
          admin_id: adminUser.id,
          admin_name: adminUser.full_name || 'Administrator',
          action: 'UPDATE_JOB_MODERATION',
          target_entity: 'jobs',
          target_id: id,
          details: { updates },
          created_at: new Date().toISOString(),
        };
        devStore.adminAuditLogs.set(auditLog.id, auditLog);
      }

      return res.json({ success: true, message: 'Job listing updated successfully.', data: job });
    } catch (err) {
      next(err);
    }
  },

  // =========================================================================
  // 2. LEARNING CONTENT MODERATION
  // =========================================================================

  /**
   * GET /api/moderation/learning
   */
  async getLearningResources(req, res, next) {
    try {
      const resources = Array.from(devStore.learningResources.values());
      return res.json({ success: true, count: resources.length, data: resources });
    } catch (err) {
      next(err);
    }
  },

  /**
   * POST /api/moderation/learning
   * Add a new learning resource
   */
  async createLearningResource(req, res, next) {
    try {
      const adminUser = req.user;
      const {
        title,
        category,
        description,
        content,
        resource_type = 'text',
        difficulty = 'Beginner',
        estimated_duration = 15,
        resource_url,
      } = req.body;

      if (!title || !category || !content) {
        return res.status(400).json({ success: false, error: 'Title, category, and content are required.' });
      }

      const id = '00000000-0000-0000-0000-' + crypto.randomUUID().slice(24);
      const now = new Date().toISOString();

      const newResource = {
        id,
        title,
        category,
        description: description || title,
        content,
        resource_type,
        difficulty,
        estimated_duration: Number(estimated_duration) || 15,
        resource_url: resource_url || null,
        is_published: true,
        created_at: now,
      };

      devStore.learningResources.set(id, newResource);

      return res.status(201).json({ success: true, message: 'Learning resource published.', data: newResource });
    } catch (err) {
      next(err);
    }
  },

  /**
   * PATCH /api/moderation/learning/:id
   */
  async updateLearningResource(req, res, next) {
    try {
      const { id } = req.params;
      const updates = req.body;

      let resItem = devStore.learningResources.get(id);
      if (!resItem) {
        return res.status(404).json({ success: false, error: 'Learning resource not found.' });
      }

      Object.assign(resItem, updates);
      resItem.updated_at = new Date().toISOString();
      devStore.learningResources.set(id, resItem);

      return res.json({ success: true, message: 'Learning resource updated.', data: resItem });
    } catch (err) {
      next(err);
    }
  },

  // =========================================================================
  // 3. MOCK TEST MODERATION
  // =========================================================================

  /**
   * GET /api/moderation/mock-tests
   */
  async getMockTests(req, res, next) {
    try {
      const tests = Array.from(devStore.mockTests.values()).map((t) => {
        const qCount = Array.from(devStore.mockQuestions.values()).filter((q) => q.test_id === t.id).length;
        return { ...t, questionsCount: qCount };
      });

      return res.json({ success: true, data: tests });
    } catch (err) {
      next(err);
    }
  },

  /**
   * POST /api/moderation/mock-tests
   */
  async createMockTest(req, res, next) {
    try {
      const { title, category, description, duration_minutes = 20, difficulty = 'Beginner' } = req.body;
      if (!title || !category) {
        return res.status(400).json({ success: false, error: 'Title and category are required.' });
      }

      const id = '00000000-0000-0000-0000-' + crypto.randomUUID().slice(24);
      const newTest = {
        id,
        title,
        category,
        description: description || `Competitive practice examination for ${category}.`,
        duration_minutes: Number(duration_minutes) || 20,
        total_questions: 0,
        difficulty,
        is_active: true,
        created_at: new Date().toISOString(),
      };

      devStore.mockTests.set(id, newTest);
      return res.status(201).json({ success: true, message: 'Mock test created.', data: newTest });
    } catch (err) {
      next(err);
    }
  },

  /**
   * POST /api/moderation/mock-tests/:id/questions
   * Add a question to a mock test (answers and explanations configured securely)
   */
  async addMockQuestion(req, res, next) {
    try {
      const { id } = req.params;
      const { question_text, options, correct_answer, explanation } = req.body;

      if (!question_text || !Array.isArray(options) || options.length < 2 || !correct_answer) {
        return res.status(400).json({
          success: false,
          error: 'Question text, minimum 2 options, and correct_answer are required.',
        });
      }

      const test = devStore.mockTests.get(id);
      if (!test) return res.status(404).json({ success: false, error: 'Test not found.' });

      const qId = 'q-' + crypto.randomUUID().slice(0, 8);
      const existingQuestions = Array.from(devStore.mockQuestions.values()).filter((q) => q.test_id === id);

      const newQ = {
        id: qId,
        test_id: id,
        question_text,
        options,
        correct_answer,
        explanation: explanation || 'Refer to syllabus guidelines.',
        question_order: existingQuestions.length + 1,
      };

      devStore.mockQuestions.set(qId, newQ);

      // Update test question count
      test.total_questions = existingQuestions.length + 1;
      devStore.mockTests.set(id, test);

      return res.status(201).json({ success: true, message: 'Question added to mock test.', data: newQ });
    } catch (err) {
      next(err);
    }
  },

  /**
   * PATCH /api/moderation/mock-tests/:id
   */
  async updateMockTest(req, res, next) {
    try {
      const { id } = req.params;
      const updates = req.body;

      let test = devStore.mockTests.get(id);
      if (!test) return res.status(404).json({ success: false, error: 'Mock test not found.' });

      Object.assign(test, updates);
      test.updated_at = new Date().toISOString();
      devStore.mockTests.set(id, test);

      return res.json({ success: true, message: 'Mock test updated.', data: test });
    } catch (err) {
      next(err);
    }
  },
};

module.exports = moderationController;
