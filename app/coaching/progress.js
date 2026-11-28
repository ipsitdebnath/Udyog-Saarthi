import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  TextInput,
  Modal,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import * as Speech from 'expo-speech';
import {
  ArrowLeft,
  TrendingUp,
  Award,
  CheckCircle2,
  Circle,
  Clock,
  Calendar,
  Sparkles,
  Volume2,
  VolumeX,
  PlusCircle,
  X,
  Target,
  FileText,
  User,
} from 'lucide-react-native';
import { Colors, Spacing, BorderRadius } from '../../src/constants/Colors';
import { useAccessibility } from '../../src/context/AccessibilityContext';
import coachingService from '../../src/services/coachingService';
import Card from '../../src/components/common/Card';

export default function CoachingProgressScreen() {
  const router = useRouter();
  const { highContrast, fontScale } = useAccessibility();
  const theme = highContrast ? Colors.highContrast : Colors.light;

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [progress, setProgress] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [speaking, setSpeaking] = useState(false);

  // New session modal state
  const [modalVisible, setModalVisible] = useState(false);
  const [sessionType, setSessionType] = useState('Skill Practice');
  const [topicsCovered, setTopicsCovered] = useState('');
  const [skillsText, setSkillsText] = useState('');
  const [feedback, setFeedback] = useState('');
  const [savingSession, setSavingSession] = useState(false);

  const loadProgressData = useCallback(async () => {
    try {
      const [progRes, sessRes] = await Promise.all([
        coachingService.getCoachingProgress(),
        coachingService.getCoachingSessions(),
      ]);

      if (progRes.success && progRes.data) {
        setProgress(progRes.data);
      }
      if (sessRes.success && sessRes.data) {
        setSessions(sessRes.data);
      }
    } catch (err) {
      console.warn('Error loading progress data:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadProgressData();
    return () => {
      Speech.stop();
    };
  }, [loadProgressData]);

  const onRefresh = () => {
    setRefreshing(true);
    loadProgressData();
  };

  const handleToggleSpeech = () => {
    if (speaking) {
      Speech.stop();
      setSpeaking(false);
    } else {
      if (!progress) return;
      const speechText = `Coaching Progress Summary. You have completed ${progress.totalSessionsCompleted} coaching sessions and practiced ${progress.skillsPractised.length} key employment skills. Next step: ${progress.nextSteps?.[0]?.nextSteps || 'Review exam practice test'}.`;
      setSpeaking(true);
      Speech.speak(speechText, {
        language: 'en-IN',
        rate: 0.9,
        onDone: () => setSpeaking(false),
        onError: () => setSpeaking(false),
      });
    }
  };

  const handleSaveSession = async () => {
    if (!topicsCovered.trim()) {
      Alert.alert('Required', 'Please describe topics covered or notes.');
      return;
    }

    setSavingSession(true);
    try {
      const skillsArray = skillsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      const res = await coachingService.createCoachingSession({
        sessionType,
        topicsCovered: topicsCovered.trim(),
        skillsPractised: skillsArray,
        candidateFeedback: feedback.trim(),
        status: 'completed',
      });

      if (res.success) {
        Alert.alert('Session Recorded', 'Your coaching session notes have been saved.');
        setModalVisible(false);
        setTopicsCovered('');
        setSkillsText('');
        setFeedback('');
        loadProgressData();
      } else {
        Alert.alert('Error', res.error || 'Failed to record session.');
      }
    } catch (err) {
      Alert.alert('Error', err.message || 'Something went wrong.');
    } finally {
      setSavingSession(false);
    }
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: theme.border }]}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <ArrowLeft size={22} color={theme.text} />
        </TouchableOpacity>
        <View style={styles.headerTitleContainer}>
          <Text style={[styles.headerTitle, { color: theme.text, fontSize: 18 * fontScale }]}>
            Coaching Progress
          </Text>
          <Text style={[styles.headerSubtitle, { color: theme.textSecondary, fontSize: 12 * fontScale }]}>
            Skills, Milestones & Session Logs
          </Text>
        </View>
        <TouchableOpacity
          style={[styles.speechBtn, speaking && styles.speechBtnActive]}
          onPress={handleToggleSpeech}
          accessibilityRole="button"
          accessibilityLabel={speaking ? 'Stop read aloud' : 'Read progress summary aloud'}
        >
          {speaking ? <VolumeX size={20} color="#FFFFFF" /> : <Volume2 size={20} color="#2457A6" />}
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#2457A6']} />}
      >
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#2457A6" />
            <Text style={[styles.loadingText, { color: theme.textSecondary }]}>
              Calculating coaching milestones...
            </Text>
          </View>
        ) : (
          <>
            {/* KPI Cards Row */}
            <View style={styles.kpiRow}>
              <View style={[styles.kpiCard, { backgroundColor: '#EFF6FF', borderColor: '#BFDBFE' }]}>
                <Award size={22} color="#2457A6" />
                <Text style={styles.kpiValue}>{progress?.totalSessionsCompleted || 0}</Text>
                <Text style={styles.kpiLabel}>Sessions Done</Text>
              </View>

              <View style={[styles.kpiCard, { backgroundColor: '#F0FDF4', borderColor: '#BBF7D0' }]}>
                <Sparkles size={22} color="#16A34A" />
                <Text style={[styles.kpiValue, { color: '#16A34A' }]}>
                  {progress?.skillsPractised?.length || 0}
                </Text>
                <Text style={styles.kpiLabel}>Skills Mastered</Text>
              </View>

              <View style={[styles.kpiCard, { backgroundColor: '#FAF5FF', borderColor: '#E9D5FF' }]}>
                <Clock size={22} color="#9333EA" />
                <Text style={[styles.kpiValue, { color: '#9333EA' }]}>
                  {progress?.upcomingSessionsCount || 0}
                </Text>
                <Text style={styles.kpiLabel}>Scheduled</Text>
              </View>
            </View>

            {/* Next Steps / Immediate Goals Card */}
            {progress?.nextSteps && progress.nextSteps.length > 0 && (
              <Card style={styles.nextStepsCard} highContrast={highContrast}>
                <View style={styles.cardHeaderRow}>
                  <Target size={18} color="#D97706" />
                  <Text style={[styles.nextStepsTitle, { fontSize: 14 * fontScale }]}>
                    Coach Recommended Next Steps
                  </Text>
                </View>
                {progress.nextSteps.map((step, idx) => (
                  <View key={idx} style={styles.stepItem}>
                    <View style={styles.stepBullet} />
                    <Text style={[styles.stepText, { fontSize: 13 * fontScale }]}>
                      {step.nextSteps}
                    </Text>
                  </View>
                ))}
              </Card>
            )}

            {/* Skills Strengthened */}
            <View style={styles.sectionHeader}>
              <TrendingUp size={18} color="#2457A6" />
              <Text style={[styles.sectionTitle, { color: theme.text, fontSize: 15 * fontScale }]}>
                Skills Strengthened
              </Text>
            </View>

            <Card style={styles.skillsCard} highContrast={highContrast}>
              {progress?.skillsPractised && progress.skillsPractised.length > 0 ? (
                <View style={styles.skillsWrap}>
                  {progress.skillsPractised.map((skill, i) => (
                    <View key={i} style={styles.skillPill}>
                      <CheckCircle2 size={14} color="#15803D" />
                      <Text style={styles.skillPillText}>{skill}</Text>
                    </View>
                  ))}
                </View>
              ) : (
                <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
                  Skills will be tracked as you complete coaching sessions.
                </Text>
              )}
            </Card>

            {/* Milestones Checklist */}
            <View style={[styles.sectionHeader, { marginTop: Spacing.md }]}>
              <Award size={18} color="#2457A6" />
              <Text style={[styles.sectionTitle, { color: theme.text, fontSize: 15 * fontScale }]}>
                Coaching Milestones
              </Text>
            </View>

            <Card style={styles.milestonesCard} highContrast={highContrast}>
              {(progress?.milestones || []).map((m) => (
                <View key={m.id} style={styles.milestoneRow}>
                  {m.completed ? (
                    <CheckCircle2 size={20} color="#16A34A" />
                  ) : (
                    <Circle size={20} color="#94A3B8" />
                  )}
                  <View style={styles.milestoneInfo}>
                    <Text
                      style={[
                        styles.milestoneTitle,
                        {
                          color: m.completed ? theme.text : theme.textSecondary,
                          textDecorationLine: m.completed ? 'none' : 'none',
                          fontSize: 14 * fontScale,
                        },
                      ]}
                    >
                      {m.title}
                    </Text>
                    {m.date && (
                      <Text style={[styles.milestoneDate, { color: theme.textSecondary }]}>
                        Completed on {m.date}
                      </Text>
                    )}
                  </View>
                </View>
              ))}
            </Card>

            {/* Session Timeline Header with Action */}
            <View style={[styles.sectionHeaderRow, { marginTop: Spacing.md }]}>
              <View style={styles.sectionHeader}>
                <Calendar size={18} color="#2457A6" />
                <Text style={[styles.sectionTitle, { color: theme.text, fontSize: 15 * fontScale }]}>
                  Session Timeline ({sessions.length})
                </Text>
              </View>

              <TouchableOpacity
                style={styles.addSessionBtn}
                onPress={() => setModalVisible(true)}
                accessibilityRole="button"
                accessibilityLabel="Log a new session"
              >
                <PlusCircle size={15} color="#2457A6" />
                <Text style={styles.addSessionBtnText}>Log Session</Text>
              </TouchableOpacity>
            </View>

            {/* Sessions List */}
            {sessions.map((s) => {
              const isDone = s.status === 'completed';
              return (
                <Card key={s.id} style={styles.sessionCard} highContrast={highContrast}>
                  <View style={styles.sessionCardHeader}>
                    <View style={styles.sessionTypeWrap}>
                      <Text style={[styles.sessionTypeTitle, { color: theme.text, fontSize: 15 * fontScale }]}>
                        {s.session_type}
                      </Text>
                      <Text style={[styles.sessionDateTime, { color: theme.textSecondary }]}>
                        {s.session_date} • {s.session_time || '11:00 AM'} ({s.duration_minutes || 45} mins)
                      </Text>
                    </View>
                    <View
                      style={[
                        styles.statusPill,
                        { backgroundColor: isDone ? '#DCFCE7' : '#EDE9FE' },
                      ]}
                    >
                      <Text
                        style={[
                          styles.statusPillText,
                          { color: isDone ? '#15803D' : '#6D28D9' },
                        ]}
                      >
                        {isDone ? 'Completed' : 'Scheduled'}
                      </Text>
                    </View>
                  </View>

                  {s.topics_covered ? (
                    <View style={styles.sessionSection}>
                      <Text style={[styles.sessionSubHeader, { color: theme.textSecondary }]}>
                        Topics Covered:
                      </Text>
                      <Text style={[styles.sessionText, { color: theme.text, fontSize: 13 * fontScale }]}>
                        {s.topics_covered}
                      </Text>
                    </View>
                  ) : null}

                  {s.coach_notes ? (
                    <View style={styles.coachNotesBox}>
                      <Text style={styles.coachNotesHeader}>Coach Notes (Dr. Sundaram Rao):</Text>
                      <Text style={styles.coachNotesText}>{s.coach_notes}</Text>
                    </View>
                  ) : null}

                  {s.skills_practised && s.skills_practised.length > 0 && (
                    <View style={styles.sessionSkillsRow}>
                      {s.skills_practised.map((sk, idx) => (
                        <View key={idx} style={styles.miniSkillPill}>
                          <Text style={styles.miniSkillText}>{sk}</Text>
                        </View>
                      ))}
                    </View>
                  )}
                </Card>
              );
            })}
          </>
        )}
      </ScrollView>

      {/* Log Session Modal */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: theme.cardBackground }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: theme.text, fontSize: 16 * fontScale }]}>
                Log Coaching Session
              </Text>
              <TouchableOpacity
                onPress={() => setModalVisible(false)}
                style={styles.closeBtn}
                accessibilityRole="button"
                accessibilityLabel="Close dialog"
              >
                <X size={20} color={theme.text} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>Session Type</Text>
              <TextInput
                style={[styles.input, { borderColor: theme.border, color: theme.text }]}
                value={sessionType}
                onChangeText={setSessionType}
                placeholder="e.g. Mock Interview, Exam Strategy"
              />

              <Text style={[styles.fieldLabel, { color: theme.textSecondary, marginTop: Spacing.sm }]}>
                Topics Covered / Discussion Notes *
              </Text>
              <TextInput
                style={[styles.textArea, { borderColor: theme.border, color: theme.text }]}
                value={topicsCovered}
                onChangeText={setTopicsCovered}
                placeholder="Key topics discussed with coach..."
                multiline
                numberOfLines={3}
                textAlignVertical="top"
              />

              <Text style={[styles.fieldLabel, { color: theme.textSecondary, marginTop: Spacing.sm }]}>
                Skills Practiced (Comma separated)
              </Text>
              <TextInput
                style={[styles.input, { borderColor: theme.border, color: theme.text }]}
                value={skillsText}
                onChangeText={setSkillsText}
                placeholder="e.g. Typing, Reading Instructions, Self Intro"
              />

              <Text style={[styles.fieldLabel, { color: theme.textSecondary, marginTop: Spacing.sm }]}>
                Candidate Feedback / Reflections
              </Text>
              <TextInput
                style={[styles.textArea, { borderColor: theme.border, color: theme.text }]}
                value={feedback}
                onChangeText={setFeedback}
                placeholder="How did this session help you?"
                multiline
                numberOfLines={2}
                textAlignVertical="top"
              />

              <TouchableOpacity
                style={[styles.saveBtn, savingSession && styles.saveBtnDisabled]}
                onPress={handleSaveSession}
                disabled={savingSession}
              >
                {savingSession ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.saveBtnText}>Save Session Log</Text>
                )}
              </TouchableOpacity>
            </ScrollView>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
  },
  backButton: {
    padding: Spacing.xs,
    marginRight: Spacing.sm,
  },
  headerTitleContainer: {
    flex: 1,
  },
  headerTitle: {
    fontWeight: '700',
  },
  headerSubtitle: {
    marginTop: 2,
  },
  speechBtn: {
    padding: 8,
    borderRadius: BorderRadius.full,
    backgroundColor: '#EBF3FF',
  },
  speechBtnActive: {
    backgroundColor: '#2457A6',
  },
  scrollContent: {
    padding: Spacing.md,
    paddingBottom: Spacing.xl * 2,
  },
  loadingContainer: {
    paddingVertical: Spacing.xl * 2,
    alignItems: 'center',
  },
  loadingText: {
    marginTop: Spacing.md,
    fontSize: 14,
  },
  kpiRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  kpiCard: {
    flex: 1,
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    alignItems: 'center',
  },
  kpiValue: {
    fontSize: 20,
    fontWeight: '800',
    color: '#2457A6',
    marginTop: 4,
  },
  kpiLabel: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
    fontWeight: '500',
  },
  nextStepsCard: {
    padding: Spacing.md,
    backgroundColor: '#FFFBEB',
    borderColor: '#FDE68A',
    marginBottom: Spacing.md,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: Spacing.xs,
  },
  nextStepsTitle: {
    fontWeight: '700',
    color: '#B45309',
  },
  stepItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 6,
  },
  stepBullet: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#D97706',
  },
  stepText: {
    color: '#92400E',
    flex: 1,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: Spacing.xs,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  sectionTitle: {
    fontWeight: '700',
  },
  addSessionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: BorderRadius.md,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  addSessionBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#2457A6',
  },
  skillsCard: {
    padding: Spacing.md,
    marginBottom: Spacing.xs,
  },
  skillsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  skillPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#F0FDF4',
    borderColor: '#BBF7D0',
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: BorderRadius.full,
  },
  skillPillText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#166534',
  },
  emptyText: {
    fontSize: 13,
  },
  milestonesCard: {
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  milestoneRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  milestoneInfo: {
    flex: 1,
  },
  milestoneTitle: {
    fontWeight: '600',
  },
  milestoneDate: {
    fontSize: 11,
    marginTop: 2,
  },
  sessionCard: {
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  sessionCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.xs,
  },
  sessionTypeWrap: {
    flex: 1,
  },
  sessionTypeTitle: {
    fontWeight: '700',
  },
  sessionDateTime: {
    fontSize: 12,
    marginTop: 2,
  },
  statusPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: BorderRadius.full,
  },
  statusPillText: {
    fontSize: 11,
    fontWeight: '600',
  },
  sessionSection: {
    marginTop: 6,
  },
  sessionSubHeader: {
    fontSize: 11,
    fontWeight: '600',
  },
  sessionText: {
    marginTop: 2,
    lineHeight: 18,
  },
  coachNotesBox: {
    marginTop: 8,
    backgroundColor: '#F8FAFC',
    borderLeftWidth: 3,
    borderLeftColor: '#2457A6',
    padding: Spacing.sm,
    borderRadius: BorderRadius.sm,
  },
  coachNotesHeader: {
    fontSize: 11,
    fontWeight: '700',
    color: '#2457A6',
    marginBottom: 2,
  },
  coachNotesText: {
    fontSize: 12,
    color: '#334155',
    lineHeight: 18,
  },
  sessionSkillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 8,
  },
  miniSkillPill: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: BorderRadius.sm,
  },
  miniSkillText: {
    fontSize: 11,
    color: '#475569',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    padding: Spacing.lg,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  modalTitle: {
    fontWeight: '700',
  },
  closeBtn: {
    padding: 4,
  },
  fieldLabel: {
    fontSize: 12,
    marginBottom: 4,
  },
  input: {
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    padding: Spacing.sm,
    fontSize: 14,
  },
  textArea: {
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    padding: Spacing.sm,
    fontSize: 14,
    height: 70,
  },
  saveBtn: {
    backgroundColor: '#2457A6',
    paddingVertical: 12,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    marginTop: Spacing.md,
    marginBottom: Spacing.lg,
  },
  saveBtnDisabled: {
    opacity: 0.7,
  },
  saveBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
});
