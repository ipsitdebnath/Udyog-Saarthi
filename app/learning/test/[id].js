import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Modal,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Clock,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  AlertCircle,
  Award,
  HelpCircle,
  Send,
} from 'lucide-react-native';
import Header from '../../../src/components/common/Header';
import Card from '../../../src/components/common/Card';
import Button from '../../../src/components/common/Button';
import { useAccessibility } from '../../../src/context/AccessibilityContext';
import mockTestService from '../../../src/services/mockTestService';
import { Colors, BorderRadius, Spacing } from '../../../src/constants/Colors';

export default function MockTestSessionScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { fontScale, highContrast, soundAssistance, speak } = useAccessibility();
  const theme = highContrast ? Colors.highContrast : Colors.light;

  const [test, setTest] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [secondsRemaining, setSecondsRemaining] = useState(900); // 15 mins default
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [confirmModalVisible, setConfirmModalVisible] = useState(false);
  const [error, setError] = useState(null);

  const timerRef = useRef(null);
  const timeTakenRef = useRef(0);

  // Initialize test session
  useEffect(() => {
    let isMounted = true;
    const startSession = async () => {
      try {
        setLoading(true);
        const res = await mockTestService.startMockTest(id);
        if (isMounted) {
          if (res.success && res.test && Array.isArray(res.questions) && res.questions.length > 0) {
            setTest(res.test);
            setQuestions(res.questions);
            const totalSec = (res.test.duration_minutes || 15) * 60;
            setSecondsRemaining(totalSec);

            if (soundAssistance) {
              speak(`Starting ${res.test.title}. You have ${res.test.duration_minutes} minutes for ${res.questions.length} questions.`);
            }
          } else {
            setError(res.error || 'Failed to start test session');
          }
        }
      } catch (err) {
        if (isMounted) setError(err.message || 'Error starting test');
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    if (id) startSession();
    return () => {
      isMounted = false;
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [id]);

  // Countdown timer effect
  useEffect(() => {
    if (loading || !test || secondsRemaining <= 0) return;

    timerRef.current = setInterval(() => {
      timeTakenRef.current += 1;
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          handleAutoSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [loading, test]);

  // Format MM:SS
  const formatTimer = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Handle Option Select
  const handleSelectOption = (questionId, option) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: option,
    }));
  };

  // Auto-submit when time expires
  const handleAutoSubmit = async () => {
    Alert.alert('Time Up!', 'The examination time has expired. Submitting your answers for grading...');
    executeSubmission();
  };

  // Final submission execution
  const executeSubmission = async () => {
    if (submitting) return;
    try {
      setSubmitting(true);
      if (timerRef.current) clearInterval(timerRef.current);

      const res = await mockTestService.submitMockTest(id, {
        answers,
        timeTaken: timeTakenRef.current,
      });

      if (res.success && res.data) {
        setConfirmModalVisible(false);
        const attemptId = res.data.attemptId;
        router.replace({
          pathname: `/learning/results/${attemptId}`,
          params: { sessionData: JSON.stringify(res.data) },
        });
      } else {
        Alert.alert('Submission Error', res.error || 'Failed to submit test');
        setSubmitting(false);
      }
    } catch (err) {
      Alert.alert('Error', err.message);
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]}>
        <Header title="Examination Session" showBack onBack={() => router.back()} />
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={theme.primary} />
          <Text style={styles.loadingText}>Preparing examination paper...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error || !test || questions.length === 0) {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]}>
        <Header title="Mock Examination" showBack onBack={() => router.back()} />
        <View style={styles.centerContainer}>
          <AlertCircle size={44} color="#DC2626" />
          <Text style={styles.errorTitle}>Unable to Start Test</Text>
          <Text style={styles.errorSub}>{error || 'The requested test could not be initiated.'}</Text>
          <Button
            title="Back to Tests"
            variant="outline"
            size="md"
            onPress={() => router.back()}
            style={{ marginTop: 16 }}
          />
        </View>
      </SafeAreaView>
    );
  }

  const currentQ = questions[currentIndex];
  const selectedAnswer = answers[currentQ.id];
  const answeredCount = Object.keys(answers).length;
  const isUrgentTimer = secondsRemaining <= 120; // under 2 minutes

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]}>
      {/* Top Header with Live Timer */}
      <View style={styles.sessionHeader}>
        <TouchableOpacity
          onPress={() => {
            Alert.alert(
              'Exit Examination?',
              'Your progress will not be saved if you leave now.',
              [
                { text: 'Continue Test', style: 'cancel' },
                { text: 'Exit', style: 'destructive', onPress: () => router.back() },
              ]
            );
          }}
          style={styles.exitBtn}
          accessible={true}
          accessibilityRole="button"
          accessibilityLabel="Exit test session"
        >
          <ChevronLeft size={24} color="#172033" />
        </TouchableOpacity>

        <View style={styles.headerTitleCol}>
          <Text style={styles.testHeaderTitle} numberOfLines={1}>
            {test.title}
          </Text>
          <Text style={styles.testHeaderSub}>
            Question {currentIndex + 1} of {questions.length} • {answeredCount} Answered
          </Text>
        </View>

        <View style={[styles.timerBadge, isUrgentTimer && styles.timerBadgeUrgent]}>
          <Clock size={15} color={isUrgentTimer ? '#DC2626' : '#2457A6'} />
          <Text style={[styles.timerText, isUrgentTimer && styles.timerTextUrgent]}>
            {formatTimer(secondsRemaining)}
          </Text>
        </View>
      </View>

      {/* Question Palette Carousel */}
      <View style={styles.paletteBar}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.paletteScroll}>
          {questions.map((q, idx) => {
            const hasAns = answers[q.id] !== undefined;
            const isCurrent = idx === currentIndex;
            return (
              <TouchableOpacity
                key={q.id}
                onPress={() => setCurrentIndex(idx)}
                style={[
                  styles.paletteCircle,
                  hasAns && styles.paletteCircleAnswered,
                  isCurrent && styles.paletteCircleCurrent,
                ]}
                accessible={true}
                accessibilityRole="button"
                accessibilityLabel={`Go to question ${idx + 1}. ${hasAns ? 'Answered' : 'Not answered'}`}
              >
                <Text
                  style={[
                    styles.paletteNum,
                    hasAns && styles.paletteNumAnswered,
                    isCurrent && styles.paletteNumCurrent,
                  ]}
                >
                  {idx + 1}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Question Card */}
        <Card style={styles.questionCard} highContrast={highContrast}>
          <View style={styles.qNumRow}>
            <View style={styles.qNumBadge}>
              <Text style={styles.qNumBadgeText}>Question {currentIndex + 1}</Text>
            </View>
            <Text style={styles.pointsText}>1 Point</Text>
          </View>

          <Text style={[styles.questionText, { color: theme.text, fontSize: 16 * fontScale }]}>
            {currentQ.question_text}
          </Text>

          {/* Options */}
          <View style={styles.optionsList}>
            {currentQ.options.map((option, optIdx) => {
              const isSelected = selectedAnswer === option;
              const letter = String.fromCharCode(65 + optIdx); // A, B, C, D

              return (
                <TouchableOpacity
                  key={optIdx}
                  onPress={() => handleSelectOption(currentQ.id, option)}
                  activeOpacity={0.8}
                  style={[
                    styles.optionItem,
                    isSelected && styles.optionItemSelected,
                    highContrast && styles.optionItemHighContrast,
                  ]}
                  accessible={true}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: isSelected }}
                  accessibilityLabel={`Option ${letter}: ${option}`}
                >
                  <View style={[styles.letterBubble, isSelected && styles.letterBubbleSelected]}>
                    <Text style={[styles.letterText, isSelected && styles.letterTextSelected]}>
                      {letter}
                    </Text>
                  </View>
                  <Text style={[styles.optionText, isSelected && styles.optionTextSelected, { fontSize: 14 * fontScale }]}>
                    {option}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </Card>
      </ScrollView>

      {/* Bottom Navigation & Submission Bar */}
      <View style={styles.bottomBar}>
        <Button
          title="Previous"
          variant="outline"
          size="md"
          icon={<ChevronLeft size={16} color={theme.primary} />}
          onPress={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
          disabled={currentIndex === 0}
          style={{ flex: 1 }}
        />

        {currentIndex < questions.length - 1 ? (
          <Button
            title="Next"
            variant="primary"
            size="md"
            icon={<ChevronRight size={16} color="#FFFFFF" />}
            onPress={() => setCurrentIndex((prev) => Math.min(questions.length - 1, prev + 1))}
            style={{ flex: 1 }}
          />
        ) : (
          <Button
            title="Submit Test"
            variant="secondary"
            size="md"
            icon={<Send size={16} color="#065F46" />}
            onPress={() => setConfirmModalVisible(true)}
            style={{ flex: 1.3, backgroundColor: '#ECFDF5', borderColor: '#A7F3D0' }}
          />
        )}
      </View>

      {/* Confirm Submission Modal */}
      <Modal
        visible={confirmModalVisible}
        animationType="fade"
        transparent={true}
        onRequestClose={() => setConfirmModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.confirmCard}>
            <Award size={36} color="#2457A6" style={{ marginBottom: 8 }} />
            <Text style={styles.confirmTitle}>Submit Mock Examination?</Text>
            <Text style={styles.confirmSub}>
              You have answered {answeredCount} of {questions.length} questions.
              {questions.length - answeredCount > 0
                ? ` (${questions.length - answeredCount} questions remain unanswered)`
                : ' All questions completed!'}
            </Text>

            <View style={styles.confirmActionsRow}>
              <Button
                title="Review Answers"
                variant="outline"
                size="md"
                onPress={() => setConfirmModalVisible(false)}
                style={{ flex: 1 }}
              />
              <Button
                title={submitting ? 'Grading...' : 'Yes, Submit'}
                variant="primary"
                size="md"
                onPress={executeSubmission}
                disabled={submitting}
                style={{ flex: 1.3 }}
              />
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  sessionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    paddingHorizontal: Spacing.md,
    paddingVertical: 10,
    gap: 8,
  },
  exitBtn: {
    padding: 6,
  },
  headerTitleCol: {
    flex: 1,
  },
  testHeaderTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#172033',
  },
  testHeaderSub: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '500',
  },
  timerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  timerBadgeUrgent: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
  },
  timerText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#2457A6',
  },
  timerTextUrgent: {
    color: '#DC2626',
  },
  paletteBar: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    paddingVertical: 6,
  },
  paletteScroll: {
    paddingHorizontal: Spacing.md,
    gap: 8,
  },
  paletteCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F8FAFC',
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    justifyContent: 'center',
    alignItems: 'center',
  },
  paletteCircleAnswered: {
    backgroundColor: '#059669',
    borderColor: '#059669',
  },
  paletteCircleCurrent: {
    borderColor: '#2457A6',
    borderWidth: 2,
    transform: [{ scale: 1.05 }],
  },
  paletteNum: {
    fontSize: 12,
    fontWeight: '700',
    color: '#64748B',
  },
  paletteNumAnswered: {
    color: '#FFFFFF',
  },
  paletteNumCurrent: {
    color: '#2457A6',
  },
  scrollContent: {
    padding: Spacing.md,
    paddingBottom: 90,
  },
  questionCard: {
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
  qNumRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  qNumBadge: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  qNumBadgeText: {
    color: '#1D4ED8',
    fontWeight: '700',
    fontSize: 12,
  },
  pointsText: {
    color: '#64748B',
    fontSize: 11,
    fontWeight: '600',
  },
  questionText: {
    fontWeight: '700',
    lineHeight: 24,
    marginBottom: Spacing.lg,
  },
  optionsList: {
    gap: 10,
  },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    borderRadius: BorderRadius.md,
    padding: 12,
    gap: 12,
  },
  optionItemSelected: {
    backgroundColor: '#EFF6FF',
    borderColor: '#2457A6',
  },
  optionItemHighContrast: {
    borderWidth: 2,
  },
  letterBubble: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#E2E8F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  letterBubbleSelected: {
    backgroundColor: '#2457A6',
  },
  letterText: {
    fontWeight: '800',
    fontSize: 13,
    color: '#475569',
  },
  letterTextSelected: {
    color: '#FFFFFF',
  },
  optionText: {
    flex: 1,
    color: '#334155',
    fontWeight: '500',
    lineHeight: 20,
  },
  optionTextSelected: {
    color: '#172033',
    fontWeight: '700',
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    flexDirection: 'row',
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.md,
  },
  confirmCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: Spacing.lg,
    alignItems: 'center',
    width: '100%',
    maxWidth: 380,
  },
  confirmTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#172033',
    marginBottom: 6,
    textAlign: 'center',
  },
  confirmSub: {
    fontSize: 13,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: Spacing.lg,
  },
  confirmActionsRow: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#172033',
    marginTop: 12,
  },
  errorSub: {
    color: '#64748B',
    fontSize: 13,
    textAlign: 'center',
    marginTop: 4,
  },
});
