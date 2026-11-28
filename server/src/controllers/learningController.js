const { isConfigured, supabase, devStore } = require('../config/database');
const crypto = require('crypto');

/**
 * Learning Controller
 * Handles accessible skill development lessons, reading progress, and completion tracking
 */
const learningController = {
  /**
   * GET /api/learning/resources
   * List all learning resources with optional category or search filtering
   */
  async getResources(req, res, next) {
    try {
      const { category, search } = req.query;
      const userId = req.user?.id;

      if (isConfigured && supabase) {
        let query = supabase.from('learning_resources').select('*').order('created_at', { ascending: true });
        if (category && category !== 'All') {
          query = query.eq('category', category);
        }
        if (search) {
          query = query.or(`title.ilike.%${search}%,description.ilike.%${search}%`);
        }

        const { data: resources, error } = await query;
        if (error) throw error;

        let completedIds = new Set();
        if (userId) {
          const { data: progress } = await supabase
            .from('user_learning_progress')
            .select('resource_id')
            .eq('user_id', userId);
          if (progress) completedIds = new Set(progress.map((p) => p.resource_id));
        }

        const formatted = (resources || []).map((r) => ({
          ...r,
          is_completed: completedIds.has(r.id),
        }));

        return res.json({
          success: true,
          count: formatted.length,
          data: formatted,
        });
      }

      // Dev Store Fallback
      let list = Array.from(devStore.learningResources.values());

      if (category && category !== 'All') {
        list = list.filter((r) => r.category.toLowerCase() === category.toLowerCase());
      }
      if (search) {
        const s = search.toLowerCase();
        list = list.filter((r) => r.title.toLowerCase().includes(s) || r.description.toLowerCase().includes(s));
      }

      let completedSet = new Set();
      if (userId && devStore.userLearningProgress) {
        for (const prog of devStore.userLearningProgress.values()) {
          if (prog.user_id === userId) {
            completedSet.add(prog.resource_id);
          }
        }
      }

      const formatted = list.map((r) => ({
        ...r,
        is_completed: completedSet.has(r.id),
      }));

      return res.json({
        success: true,
        count: formatted.length,
        data: formatted,
      });
    } catch (err) {
      next(err);
    }
  },

  /**
   * GET /api/learning/resources/:id
   * Get specific lesson details
   */
  async getResourceById(req, res, next) {
    try {
      const { id } = req.params;
      const userId = req.user?.id;

      if (isConfigured && supabase) {
        const { data, error } = await supabase
          .from('learning_resources')
          .select('*')
          .eq('id', id)
          .single();

        if (error || !data) {
          return res.status(404).json({ success: false, error: 'Resource not found' });
        }

        let isCompleted = false;
        if (userId) {
          const { data: prog } = await supabase
            .from('user_learning_progress')
            .select('id')
            .eq('user_id', userId)
            .eq('resource_id', id)
            .single();
          if (prog) isCompleted = true;
        }

        return res.json({
          success: true,
          data: { ...data, is_completed: isCompleted },
        });
      }

      const resource = devStore.learningResources.get(id);
      if (!resource) {
        return res.status(404).json({ success: false, error: 'Resource not found' });
      }

      let isCompleted = false;
      if (userId && devStore.userLearningProgress) {
        const key = `${userId}:${id}`;
        isCompleted = devStore.userLearningProgress.has(key);
      }

      return res.json({
        success: true,
        data: { ...resource, is_completed: isCompleted },
      });
    } catch (err) {
      next(err);
    }
  },

  /**
   * POST /api/learning/resources/:id/complete
   * Mark lesson as completed by current candidate
   */
  async markCompleted(req, res, next) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const now = new Date().toISOString();

      if (isConfigured && supabase) {
        const { error } = await supabase
          .from('user_learning_progress')
          .upsert(
            { user_id: userId, resource_id: id, completed_at: now },
            { onConflict: 'user_id,resource_id' }
          );

        if (error) throw error;
        return res.json({ success: true, message: 'Lesson marked as completed!' });
      }

      const key = `${userId}:${id}`;
      devStore.userLearningProgress.set(key, {
        id: crypto.randomUUID(),
        user_id: userId,
        resource_id: id,
        completed_at: now,
      });

      return res.json({ success: true, message: 'Lesson marked as completed!' });
    } catch (err) {
      next(err);
    }
  },

  /**
   * GET /api/learning/progress
   * Overall candidate completion statistics across categories
   */
  async getProgress(req, res, next) {
    try {
      const userId = req.user.id;

      let totalResources = 0;
      let completedCount = 0;
      const categoryStats = {};

      if (isConfigured && supabase) {
        const { data: allResources } = await supabase.from('learning_resources').select('id, category');
        const { data: userProgress } = await supabase
          .from('user_learning_progress')
          .select('resource_id')
          .eq('user_id', userId);

        totalResources = allResources ? allResources.length : 0;
        const compSet = new Set((userProgress || []).map((p) => p.resource_id));
        completedCount = compSet.size;

        (allResources || []).forEach((r) => {
          if (!categoryStats[r.category]) {
            categoryStats[r.category] = { total: 0, completed: 0 };
          }
          categoryStats[r.category].total++;
          if (compSet.has(r.id)) categoryStats[r.category].completed++;
        });
      } else {
        const all = Array.from(devStore.learningResources.values());
        totalResources = all.length;

        const compSet = new Set();
        for (const prog of devStore.userLearningProgress.values()) {
          if (prog.user_id === userId) {
            compSet.add(prog.resource_id);
          }
        }
        completedCount = compSet.size;

        all.forEach((r) => {
          if (!categoryStats[r.category]) {
            categoryStats[r.category] = { total: 0, completed: 0 };
          }
          categoryStats[r.category].total++;
          if (compSet.has(r.id)) categoryStats[r.category].completed++;
        });
      }

      const percentage = totalResources > 0 ? Math.round((completedCount / totalResources) * 100) : 0;

      return res.json({
        success: true,
        data: {
          total: totalResources,
          completed: completedCount,
          percentage,
          categoryStats,
        },
      });
    } catch (err) {
      next(err);
    }
  },
};

module.exports = learningController;
