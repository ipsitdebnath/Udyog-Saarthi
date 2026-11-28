import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Award,
  CheckCircle2,
  XCircle,
  HelpCircle,
  RotateCcw,
  ArrowRight,
  Clock,
  Sparkles,
  BookOpen,
} from 'lucide-react-native';
import Header from '../../../src/components/common/Header';
import Card from '../../../src/components/common/Card';
import Button from '../../../src/components/common/Button';
import { useAccessibility } from '../../../src/context/AccessibilityContext';
import mockTestService from '../../../src/services/mockTestService';
import { Colors, BorderRadius, Spacing } from '../../../src/constants/Colors';

export default function MockTestResultsScreen() {
  const { id, sessionData } = useLocalSearchParams();
  const router = useRouter();
  const { fontScale, highContrast, soundAssistance, speak } = useAccessibility();
  const theme = highContrast ? Colors.highContrast : Colors.light;

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    const initData = async () => {
      // 1. If passed directly via sessionData from test submit
      if (sessionData) {
        try {
          const parsed = JSON.parse(sessionData);
          if (isMounted) {
            setResult(parsed);
            setLoading(false);
            if (soundAssistance) {
              speak(`Examination completed! You scored ${parsed.score} out of ${parsed.totalQuestions}, which is ${parsed.percentage} percent.`);
            }
            return;
          }
        } catch (e) {
          console.warn('Failed parsing sessionData, fetching from API:', e);
        }
      }

      // 2. Fetch from backend API by attempt ID
      try {
        const res = await mockTestService.getAttemptById(id);
        if (isMounted && res.success && res.data) {
          setResult(res.data);
          if (soundAssistance) {
            speak(`Your past score was ${res.data.score} out of ${res.data.total_questions}, ${res.data.percentage} percent.`);
          }
        }
      } catch (err) {
        console.warn('Error fetching attempt by id:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    initData();
    return () => {
      isMounted = false;
    };
  }, [id, sessionData]);

  if (loading) {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]}>
        <Header title="Test Results" showBack onBack={() => router.replace('/learning/mock-tests')} />
        <View style={styles.centerLoading}>
          <ActivityIndicator size="large" color={theme.primary} />
          <Text style={styles.loadingText}>Calculating scorecard...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!result) {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]}>
        <Header title="Test Results" showBack onBack={() => router.replace('/learning/mock-tests')} />
        <View style={styles.centerLoading}>
          <Text style={styles.errorText}>Unable to load examination results.</Text>
          <Button
            title="Back to Mock Tests"
            variant="outline"
            size="md"
            onPress={() => router.replace('/learning/mock-tests')}
            style={{ marginTop: 14 }}
          />
        </View>
      </SafeAreaView>
    );
  }

  const score = result.score !== undefined ? result.score : result.correct_count || 0;
  const total = result.totalQuestions || result.total_questions || 5;
  const percentage = result.percentage !== undefined ? result.percentage : Math.round((score / total) * 100);
  const correctCount = result.correctCount !== undefined ? result.correctCount : score;
  const incorrectCount = result.incorrectCount !== undefined ? result.incorrectCount : result.incorrect_count || 0;
  const unansweredCount = result.unansweredCount !== undefined ? result.unansweredCount : result.unanswered_count || 0;
  const timeSec = result.timeTaken || result.time_taken || 0;
  const review = result.review || [];
  const testInfo = result.test || {};
  const testId = result.test_id || testInfo.id;

  const getPerformanceMessage = (pct) => {
    if (pct >= 80) return { title: 'Outstanding Performance! 🌟', sub: 'You demonstrated strong mastery of these examination topics.' };
    if (pct >= 60) return { title: 'Good Effort! 👍', sub: 'You scored above average. Review the explanations below to improve further.' };
    return { title: 'Keep Practicing! 💪', sub: 'Learning takes time. Review the solutions below and try this test again!' };
  };

  const perf = getPerformanceMessage(percentage);

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]}>
      <Header
        title="Examination Scorecard"
        subtitle={testInfo.title || 'Competitive Mock Test'}
        showBack
        onBack={() => router.replace('/learning/mock-tests')}
        highContrast={highContrast}
        fontScale={fontScale}
      />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Scorecard Hero Banner */}
        <Card style={styles.scoreHeroCard} highContrast={highContrast}>
          <View style={styles.scoreCircle}>
            <Text style={styles.scorePercentBig}>{percentage}%</Text>
            <Text style={styles.scoreRatioText}>{score} of {total}</Text>
          </View>

          <Text style={[styles.perfTitle, { fontSize: 18 * fontScale }]}>{perf.title}</Text>
          <Text style={styles.perfSub}>{perf.sub}</Text>

          {/* Breakdown Stats */}
          <View style={styles.statsRow}>
            <View style={styles.statCol}>
              <View style={[styles.statIconBadge, { backgroundColor: '#ECFDF5' }]}>
                <CheckCircle2 size={16} color="#059669" />
              </View>
              <Text style={styles.statVal}>{correctCount}</Text>
              <Text style={styles.statLabel}>Correct</Text>
            </View>

            <View style={styles.statCol}>
              <View style={[styles.statIconBadge, { backgroundColor: '#FEF2F2' }]}>
                <XCircle size={16} color="#DC2626" />
              </View>
              <Text style={styles.statVal}>{incorrectCount}</Text>
              <Text style={styles.statLabel}>Incorrect</Text>
            </View>

            <View style={styles.statCol}>
              <View style={[styles.statIconBadge, { backgroundColor: '#F1F5F9' }]}>
                <HelpCircle size={16} color="#64748B" />
              </View>
              <Text style={styles.statVal}>{unansweredCount}</Text>
              <Text style={styles.statLabel}>Unanswered</Text>
            </View>

            <View style={styles.statCol}>
              <View style={[styles.statIconBadge, { backgroundColor: '#EFF6FF' }]}>
                <Clock size={16} color="#2457A6" />
              </View>
              <Text style={styles.statVal}>{Math.round(timeSec / 60)}m</Text>
              <Text style={styles.statLabel}>Time</Text>
            </View>
          </View>
        </Card>

        {/* Retry or Back Action Bar */}
        <View style={styles.quickActionRow}>
          {testId && (
            <Button
              title="Retry Test"
              variant="outline"
              size="md"
              icon={<RotateCcw size={16} color={theme.primary} />}
              onPress={() => router.replace(`/learning/test/${testId}`)}
              style={{ flex: 1 }}
            />
          )}
          <Button
            title="All Mock Tests"
            variant="primary"
            size="md"
            icon={<ArrowRight size={16} color="#FFFFFF" />}
            onPress={() => router.replace('/learning/mock-tests')}
            style={{ flex: 1.2 }}
          />
        </View>

        {/* Question by Question Review */}
        <Text style={[styles.reviewHeading, { fontSize: 16 * fontScale }]}>
          Detailed Solutions & Explanations ({review.length})
        </Text>

        {review.map((item, idx) => (
          <Card key={idx} style={styles.reviewCard} highContrast={highContrast}>
            <View style={styles.qHeaderRow}>
              <View style={[styles.qStatusBadge, item.isCorrect ? styles.qStatusCorrect : styles.qStatusIncorrect]}>
                {item.isCorrect ? (
                  <>
                    <CheckCircle2 size={13} color="#059669" />
                    <Text style={styles.qStatusTextCorrect}>Correct (+1)</Text>
                  </>
                ) : (
                  <>
                    <XCircle size={13} color="#DC2626" />
                    <Text style={styles.qStatusTextIncorrect}>
                      {item.selectedAnswer ? 'Incorrect' : 'Unanswered (0)'}
                    </Text>
                  </>
                )}
              </View>
              <Text style={styles.qOrderText}>Question {idx + 1}</Text>
            </View>

            <Text style={[styles.reviewQuestionText, { fontSize: 14 * fontScale }]}>
              {item.questionText}
            </Text>

            {/* Answer Comparison */}
            <View style={styles.answersBox}>
              <View style={styles.ansLine}>
                <Text style={styles.ansLabel}>Your Answer:</Text>
                <Text
                  style={[
                    styles.ansValue,
                    item.isCorrect ? { color: '#059669' } : { color: item.selectedAnswer ? '#DC2626' : '#64748B' },
                  ]}
                >
                  {item.selectedAnswer || 'Not answered'}
                </Text>
              </View>

              {!item.isCorrect && (
                <View style={styles.ansLine}>
                  <Text style={styles.ansLabel}>Correct Answer:</Text>
                  <Text style={[styles.ansValue, { color: '#059669', fontWeight: '700' }]}>
                    {item.correctAnswer}
                  </Text>
                </View>
              )}
            </View>

            {/* Explanation */}
            <View style={styles.explanationBox}>
              <Text style={styles.explanationHeading}>💡 Explanation:</Text>
              <Text style={[styles.explanationText, { fontSize: 13 * fontScale }]}>
                {item.explanation}
              </Text>
            </View>
          </Card>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.md,
    paddingBottom: Spacing.xl,
  },
  centerLoading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  loadingText: {
    marginTop: 10,
    color: '#64748B',
    fontSize: 13,
  },
  errorText: {
    color: '#DC2626',
    fontSize: 14,
    fontWeight: '600',
  },
  scoreHeroCard: {
    alignItems: 'center',
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
  scoreCircle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: '#EFF6FF',
    borderWidth: 3,
    borderColor: '#2457A6',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  scorePercentBig: {
    fontSize: 22,
    fontWeight: '800',
    color: '#2457A6',
  },
  scoreRatioText: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '600',
  },
  perfTitle: {
    fontWeight: '800',
    color: '#172033',
    marginBottom: 4,
  },
  perfSub: {
    fontSize: 12,
    color: '#64748B',
    textAlign: 'center',
    marginBottom: 16,
    lineHeight: 17,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingTop: 12,
  },
  statCol: {
    alignItems: 'center',
  },
  statIconBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  statVal: {
    fontSize: 15,
    fontWeight: '800',
    color: '#172033',
  },
  statLabel: {
    fontSize: 10,
    color: '#64748B',
    fontWeight: '500',
  },
  quickActionRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: Spacing.md,
  },
  reviewHeading: {
    fontWeight: '800',
    color: '#172033',
    marginBottom: 10,
  },
  reviewCard: {
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  qHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  qStatusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  qStatusCorrect: {
    backgroundColor: '#ECFDF5',
  },
  qStatusIncorrect: {
    backgroundColor: '#FEF2F2',
  },
  qStatusTextCorrect: {
    color: '#059669',
    fontSize: 11,
    fontWeight: '700',
  },
  qStatusTextIncorrect: {
    color: '#DC2626',
    fontSize: 11,
    fontWeight: '700',
  },
  qOrderText: {
    color: '#64748B',
    fontSize: 11,
    fontWeight: '600',
  },
  reviewQuestionText: {
    fontWeight: '700',
    color: '#172033',
    lineHeight: 20,
    marginBottom: 10,
  },
  answersBox: {
    backgroundColor: '#F8FAFC',
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 8,
    gap: 4,
  },
  ansLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  ansLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
    width: 100,
  },
  ansValue: {
    fontSize: 12,
    fontWeight: '600',
    flex: 1,
  },
  explanationBox: {
    backgroundColor: '#EFF6FF',
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  explanationHeading: {
    fontSize: 11,
    fontWeight: '700',
    color: '#1D4ED8',
    marginBottom: 2,
  },
  explanationText: {
    color: '#1E3A8A',
    lineHeight: 18,
  },
});
