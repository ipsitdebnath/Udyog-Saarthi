const { isConfigured, supabase, devStore } = require('../config/database');
const crypto = require('crypto');

/**
 * Mock Test Controller
 * Handles test discovery, answer key protection, timing, and backend scoring
 */
const mockTestController = {
  /**
   * GET /api/mock-tests
   * List all active mock tests
   */
  async getMockTests(req, res, next) {
    try {
      const { category } = req.query;

      if (isConfigured && supabase) {
        let query = supabase.from('mock_tests').select('*').eq('is_active', true);
        if (category && category !== 'All') {
          query = query.eq('category', category);
        }
        const { data, error } = await query;
        if (error) throw error;
        return res.json({ success: true, count: data.length, data });
      }

      let list = Array.from(devStore.mockTests.values()).filter((t) => t.is_active);
      if (category && category !== 'All') {
        list = list.filter((t) => t.category.toLowerCase() === category.toLowerCase());
      }

      return res.json({ success: true, count: list.length, data: list });
    } catch (err) {
      next(err);
    }
  },

  /**
   * GET /api/mock-tests/:id
   * Get test instructions and summary
   */
  async getMockTestById(req, res, next) {
    try {
      const { id } = req.params;

      if (isConfigured && supabase) {
        const { data, error } = await supabase.from('mock_tests').select('*').eq('id', id).single();
        if (error || !data) return res.status(404).json({ success: false, error: 'Test not found' });
        return res.json({ success: true, data });
      }

      const test = devStore.mockTests.get(id);
      if (!test) return res.status(404).json({ success: false, error: 'Test not found' });

      return res.json({ success: true, data: test });
    } catch (err) {
      next(err);
    }
  },

  /**
   * POST /api/mock-tests/:id/start
   * Start a test session: returns questions WITHOUT correct answers or explanations
   */
  async startMockTest(req, res, next) {
    try {
      const { id } = req.params;

      let test = null;
      let rawQuestions = [];

      if (isConfigured && supabase) {
        const { data: testData } = await supabase.from('mock_tests').select('*').eq('id', id).single();
        test = testData;

        const { data: qData, error } = await supabase
          .from('mock_questions')
          .select('id, test_id, question_text, options, question_order')
          .eq('test_id', id)
          .order('question_order', { ascending: true });

        if (error) throw error;
        rawQuestions = qData || [];
      } else {
        test = devStore.mockTests.get(id);
        rawQuestions = Array.from(devStore.mockQuestions.values())
          .filter((q) => q.test_id === id)
          .map((q) => ({
            id: q.id,
            test_id: q.test_id,
            question_text: q.question_text,
            options: q.options,
            question_order: q.question_order,
          }))
          .sort((a, b) => a.question_order - b.question_order);
      }

      if (!test) return res.status(404).json({ success: false, error: 'Test not found' });

      return res.json({
        success: true,
        test: {
          id: test.id,
          title: test.title,
          category: test.category,
          duration_minutes: test.duration_minutes,
          total_questions: rawQuestions.length,
        },
        questions: rawQuestions,
      });
    } catch (err) {
      next(err);
    }
  },

  /**
   * POST /api/mock-tests/:id/submit
   * Evaluate candidate answers on backend, compute score, and return detailed review
   */
  async submitMockTest(req, res, next) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const { answers = {}, timeTaken = 0 } = req.body;

      let allQuestions = [];
      let test = null;

      if (isConfigured && supabase) {
        const { data: testData } = await supabase.from('mock_tests').select('*').eq('id', id).single();
        test = testData;

        const { data: qData, error } = await supabase
          .from('mock_questions')
          .select('*')
          .eq('test_id', id)
          .order('question_order', { ascending: true });

        if (error) throw error;
        allQuestions = qData || [];
      } else {
        test = devStore.mockTests.get(id);
        allQuestions = Array.from(devStore.mockQuestions.values())
          .filter((q) => q.test_id === id)
          .sort((a, b) => a.question_order - b.question_order);
      }

      if (!test) return res.status(404).json({ success: false, error: 'Test not found' });

      let score = 0;
      let unansweredCount = 0;
      const review = [];

      allQuestions.forEach((q) => {
        const selected = answers[q.id];
        const isAnswered = selected !== undefined && selected !== null && selected !== '';
        const isCorrect = isAnswered && selected === q.correct_answer;

        if (isCorrect) score++;
        if (!isAnswered) unansweredCount++;

        review.push({
          questionId: q.id,
          questionText: q.question_text,
          options: q.options,
          selectedAnswer: selected || null,
          correctAnswer: q.correct_answer,
          isCorrect,
          explanation: q.explanation || 'Refer to the relevant study material for details.',
        });
      });

      const totalQuestions = allQuestions.length;
      const percentage = totalQuestions > 0 ? Number(((score / totalQuestions) * 100).toFixed(1)) : 0;
      const incorrectCount = totalQuestions - score - unansweredCount;
      const attemptId = crypto.randomUUID();
      const completedAt = new Date().toISOString();

      const attemptRecord = {
        id: attemptId,
        user_id: userId,
        test_id: id,
        test_title: test.title,
        test_category: test.category,
        score,
        total_questions: totalQuestions,
        correct_count: score,
        incorrect_count: incorrectCount,
        unanswered_count: unansweredCount,
        percentage,
        time_taken: Number(timeTaken),
        answers,
        completed_at: completedAt,
      };

      if (isConfigured && supabase) {
        await supabase.from('mock_test_attempts').insert({
          id: attemptId,
          user_id: userId,
          test_id: id,
          score,
          total_questions: totalQuestions,
          percentage,
          time_taken: Number(timeTaken),
          answers,
          completed_at: completedAt,
        });
      } else {
        devStore.mockTestAttempts.set(attemptId, attemptRecord);
      }

      return res.json({
        success: true,
        attemptId,
        test: {
          id: test.id,
          title: test.title,
          category: test.category,
        },
        score,
        totalQuestions,
        percentage,
        correctCount: score,
        incorrectCount,
        unansweredCount,
        timeTaken: Number(timeTaken),
        review,
      });
    } catch (err) {
      next(err);
    }
  },

  /**
   * GET /api/mock-tests/attempts
   * List past test attempts by current candidate
   */
  async getAttempts(req, res, next) {
    try {
      const userId = req.user.id;

      if (isConfigured && supabase) {
        const { data, error } = await supabase
          .from('mock_test_attempts')
          .select('*, test:mock_tests(title, category)')
          .eq('user_id', userId)
          .order('completed_at', { ascending: false });

        if (error) throw error;
        return res.json({ success: true, count: data.length, data });
      }

      const list = [];
      for (const att of devStore.mockTestAttempts.values()) {
        if (att.user_id === userId) {
          const test = devStore.mockTests.get(att.test_id);
          list.push({
            ...att,
            test: test ? { title: test.title, category: test.category } : null,
          });
        }
      }

      list.sort((a, b) => new Date(b.completed_at) - new Date(a.completed_at));
      return res.json({ success: true, count: list.length, data: list });
    } catch (err) {
      next(err);
    }
  },

  /**
   * GET /api/mock-tests/attempts/:attemptId
   * Retrieve details and review of a past attempt
   */
  async getAttemptById(req, res, next) {
    try {
      const { attemptId } = req.params;
      const userId = req.user.id;

      let attempt = null;
      let allQuestions = [];
      let test = null;

      if (isConfigured && supabase) {
        const { data: attData, error } = await supabase
          .from('mock_test_attempts')
          .select('*, test:mock_tests(*)')
          .eq('id', attemptId)
          .eq('user_id', userId)
          .single();

        if (error || !attData) return res.status(404).json({ success: false, error: 'Attempt not found' });
        attempt = attData;
        test = attData.test;

        const { data: qData } = await supabase
          .from('mock_questions')
          .select('*')
          .eq('test_id', attempt.test_id)
          .order('question_order', { ascending: true });
        allQuestions = qData || [];
      } else {
        attempt = devStore.mockTestAttempts.get(attemptId);
        if (!attempt || attempt.user_id !== userId) {
          return res.status(404).json({ success: false, error: 'Attempt not found' });
        }
        test = devStore.mockTests.get(attempt.test_id);
        allQuestions = Array.from(devStore.mockQuestions.values())
          .filter((q) => q.test_id === attempt.test_id)
          .sort((a, b) => a.question_order - b.question_order);
      }

      const review = allQuestions.map((q) => {
        const selected = attempt.answers?.[q.id];
        return {
          questionId: q.id,
          questionText: q.question_text,
          options: q.options,
          selectedAnswer: selected || null,
          correctAnswer: q.correct_answer,
          isCorrect: selected === q.correct_answer,
          explanation: q.explanation,
        };
      });

      return res.json({
        success: true,
        data: {
          ...attempt,
          test,
          review,
        },
      });
    } catch (err) {
      next(err);
    }
  },
};

module.exports = mockTestController;
