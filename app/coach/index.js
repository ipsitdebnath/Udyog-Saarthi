import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Modal,
  TextInput,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  ArrowLeft,
  Award,
  Users,
  Calendar,
  CheckCircle2,
  Clock,
  PlusCircle,
  Briefcase,
  BookOpen,
  ChevronRight,
  ShieldCheck,
  X,
} from 'lucide-react-native';
import { Colors, Spacing, BorderRadius } from '../../src/constants/Colors';
import { useAccessibility } from '../../src/context/AccessibilityContext';
import coachingService from '../../src/services/coachingService';
import Card from '../../src/components/common/Card';
import Button from '../../src/components/common/Button';

export default function CoachDashboardScreen() {
  const router = useRouter();
  const { highContrast, fontScale } = useAccessibility();
  const theme = highContrast ? Colors.highContrast : Colors.light;

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState('candidates'); // candidates | requests | sessions

  const [candidates, setCandidates] = useState([]);
  const [requests, setRequests] = useState([]);
  const [sessions, setSessions] = useState([]);

  // Session Logging Modal
  const [logModalVisible, setLogModalVisible] = useState(false);
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [sessionType, setSessionType] = useState('CBT Exam Prep & Scribe Rules');
  const [topicsCovered, setTopicsCovered] = useState('');
  const [coachNotes, setCoachNotes] = useState('');
  const [savingSession, setSavingSession] = useState(false);

  const loadCoachData = useCallback(async () => {
    try {
      const [candRes, reqRes, sessRes] = await Promise.all([
        coachingService.getCoachCandidates(),
        coachingService.getCoachingRequests(),
        coachingService.getCoachingSessions(),
      ]);

      if (candRes.success) setCandidates(candRes.data || []);
      if (reqRes.success) setRequests(reqRes.data || []);
      if (sessRes.success) setSessions(sessRes.data || []);
    } catch (err) {
      console.warn('Error loading coach dashboard:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadCoachData();
  }, [loadCoachData]);

  const onRefresh = () => {
    setRefreshing(true);
    loadCoachData();
  };

  const handleOpenLogModal = (cand) => {
    setSelectedCandidate(cand);
    setTopicsCovered('Reviewed CBT question palette colors and compensatory time guidelines (20 min/hr under RPwD Act 2016).');
    setCoachNotes('Candidate demonstrates good focus and typing aptitude. Recommended practicing full-length mock test.');
    setLogModalVisible(true);
  };

  const handleSaveSession = async () => {
    if (!topicsCovered.trim()) {
      Alert.alert('Required', 'Please enter topics covered in the session.');
      return;
    }

    setSavingSession(true);
    try {
      const payload = {
        candidate_id: selectedCandidate?.id || '00000000-0000-0000-0000-000000000001',
        session_type: sessionType,
        session_date: new Date().toISOString(),
        duration_minutes: 45,
        topics_covered: topicsCovered.trim(),
        coach_notes: coachNotes.trim(),
        action_items: ['Complete CBT Mock Test on Udyog Saarthi portal', 'Review document checklist'],
        status: 'completed',
      };

      const res = await coachingService.createCoachingSession(payload);
      if (res.success) {
        Alert.alert('Success', 'Coaching session successfully recorded and logged.');
        setLogModalVisible(false);
        loadCoachData();
      } else {
        Alert.alert('Error', res.error || 'Failed to record session.');
      }
    } catch (err) {
      Alert.alert('Error', err.message || 'Error saving session.');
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
            Job Coach Portal
          </Text>
          <Text style={[styles.headerSubtitle, { color: theme.textSecondary, fontSize: 12 * fontScale }]}>
            Dr. Sundaram Rao • NIEPMD Vocational Services
          </Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[Colors.primary]} />}
      >
        {/* Coach Profile Card */}
        <Card style={styles.coachProfileCard}>
          <View style={styles.coachCardHeader}>
            <View style={styles.avatarBox}>
              <Award size={24} color="#7C3AED" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.coachName, { color: theme.text, fontSize: 16 * fontScale }]}>
                Dr. Sundaram Rao
              </Text>
              <Text style={[styles.coachRole, { color: Colors.primary, fontSize: 12 * fontScale }]}>
                Senior Vocational Rehabilitation Consultant
              </Text>
              <Text style={[styles.coachDept, { color: theme.textSecondary, fontSize: 11 * fontScale }]}>
                National Institute for Empowerment of Persons with Multiple Disabilities (NIEPMD)
              </Text>
            </View>
          </View>
        </Card>

        {/* Stats Row */}
        <View style={styles.statsRow}>
          <View style={[styles.statBox, { backgroundColor: '#EFF6FF', borderColor: '#BFDBFE' }]}>
            <Users size={18} color="#2563EB" />
            <Text style={[styles.statValue, { color: '#1D4ED8', fontSize: 20 * fontScale }]}>
              {candidates.length}
            </Text>
            <Text style={[styles.statLabel, { color: '#1E40AF', fontSize: 11 * fontScale }]}>
              Assigned Wards
            </Text>
          </View>

          <View style={[styles.statBox, { backgroundColor: '#FEF3C7', borderColor: '#FDE68A' }]}>
            <Clock size={18} color="#D97706" />
            <Text style={[styles.statValue, { color: '#B45309', fontSize: 20 * fontScale }]}>
              {requests.length}
            </Text>
            <Text style={[styles.statLabel, { color: '#92400E', fontSize: 11 * fontScale }]}>
              Active Requests
            </Text>
          </View>

          <View style={[styles.statBox, { backgroundColor: '#ECFDF5', borderColor: '#A7F3D0' }]}>
            <CheckCircle2 size={18} color="#059669" />
            <Text style={[styles.statValue, { color: '#047857', fontSize: 20 * fontScale }]}>
              {sessions.filter((s) => s.status === 'completed').length}
            </Text>
            <Text style={[styles.statLabel, { color: '#065F46', fontSize: 11 * fontScale }]}>
              Completed
            </Text>
          </View>
        </View>

        {/* Tab Switcher */}
        <View style={[styles.tabBar, { backgroundColor: theme.card, borderColor: theme.border }]}>
          {[
            { key: 'candidates', label: `Candidates (${candidates.length})` },
            { key: 'requests', label: `Requests (${requests.length})` },
            { key: 'sessions', label: `Sessions (${sessions.length})` },
          ].map((tab) => {
            const isSelected = activeTab === tab.key;
            return (
              <TouchableOpacity
                key={tab.key}
                style={[
                  styles.tabItem,
                  isSelected && {
                    backgroundColor: Colors.primary,
                    borderRadius: BorderRadius.md,
                  },
                ]}
                onPress={() => setActiveTab(tab.key)}
                accessibilityRole="tab"
                accessibilityState={{ selected: isSelected }}
              >
                <Text
                  style={[
                    styles.tabText,
                    {
                      color: isSelected ? '#FFFFFF' : theme.textSecondary,
                      fontSize: 12 * fontScale,
                      fontWeight: isSelected ? '700' : '500',
                    },
                  ]}
                >
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {loading ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator size="large" color={Colors.primary} />
            <Text style={[styles.loadingText, { color: theme.textSecondary }]}>
              Loading coach workspace...
            </Text>
          </View>
        ) : (
          <>
            {/* TAB 1: ASSIGNED CANDIDATES */}
            {activeTab === 'candidates' && (
              <View style={styles.tabContent}>
                {candidates.map((cand) => (
                  <Card key={cand.id} style={styles.candidateCard}>
                    <View style={styles.candHeader}>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.candName, { color: theme.text, fontSize: 16 * fontScale }]}>
                          {cand.full_name}
                        </Text>
                        <Text style={[styles.candEdu, { color: theme.textSecondary, fontSize: 12 * fontScale }]}>
                          {cand.education} • {cand.preferred_sector}
                        </Text>
                      </View>
                      <View style={styles.statusPill}>
                        <ShieldCheck size={12} color="#059669" />
                        <Text style={styles.statusPillText}>ASSIGNED</Text>
                      </View>
                    </View>

                    <View style={styles.skillsBox}>
                      <Text style={[styles.skillsHeader, { color: theme.textSecondary, fontSize: 11 * fontScale }]}>
                        Vocational Aptitude:
                      </Text>
                      <Text style={[styles.skillsVal, { color: theme.text, fontSize: 13 * fontScale }]}>
                        {cand.skills}
                      </Text>
                    </View>

                    <View style={styles.metricsRow}>
                      <Text style={[styles.metricText, { color: theme.textSecondary, fontSize: 11 * fontScale }]}>
                        Applications: <Text style={{ fontWeight: '700', color: theme.text }}>{cand.totalApplications}</Text>
                      </Text>
                      <Text style={[styles.metricText, { color: theme.textSecondary, fontSize: 11 * fontScale }]}>
                        Sessions Logged: <Text style={{ fontWeight: '700', color: theme.text }}>{cand.completedSessions}</Text>
                      </Text>
                    </View>

                    <Button
                      title="Log Coaching Session"
                      size="sm"
                      variant="primary"
                      icon={<PlusCircle size={16} color="#FFFFFF" />}
                      onPress={() => handleOpenLogModal(cand)}
                      style={{ marginTop: Spacing.sm }}
                      accessibilityLabel={`Log coaching session for ${cand.full_name}`}
                    />
                  </Card>
                ))}
              </View>
            )}

            {/* TAB 2: REQUESTS */}
            {activeTab === 'requests' && (
              <View style={styles.tabContent}>
                {requests.map((req) => (
                  <Card key={req.id} style={styles.requestCard}>
                    <View style={styles.reqHeader}>
                      <Text style={[styles.reqTitle, { color: theme.text, fontSize: 14 * fontScale }]}>
                        {req.support_category || 'Exam Coaching'}
                      </Text>
                      <View style={styles.reqBadge}>
                        <Text style={styles.reqBadgeText}>{(req.status || 'pending').toUpperCase()}</Text>
                      </View>
                    </View>
                    <Text style={[styles.reqDesc, { color: theme.textSecondary, fontSize: 12 * fontScale }]}>
                      {req.message_or_goals || 'Requesting guidance on interview preparation and scribe guidelines.'}
                    </Text>
                    <Text style={[styles.reqDate, { color: theme.textSecondary, fontSize: 11 * fontScale }]}>
                      Submitted: {new Date(req.created_at).toLocaleDateString('en-IN')}
                    </Text>
                  </Card>
                ))}
              </View>
            )}

            {/* TAB 3: SESSIONS HISTORY */}
            {activeTab === 'sessions' && (
              <View style={styles.tabContent}>
                {sessions.map((sess) => (
                  <Card key={sess.id} style={styles.sessionCard}>
                    <View style={styles.sessHeader}>
                      <Text style={[styles.sessType, { color: Colors.primary, fontSize: 14 * fontScale }]}>
                        {sess.session_type}
                      </Text>
                      <Text style={[styles.sessDate, { color: theme.textSecondary, fontSize: 11 * fontScale }]}>
                        {new Date(sess.session_date).toLocaleDateString('en-IN')}
                      </Text>
                    </View>

                    {sess.topics_covered && (
                      <View style={styles.sessSection}>
                        <Text style={[styles.sessSectionTitle, { color: theme.textSecondary, fontSize: 11 * fontScale }]}>
                          Topics Covered:
                        </Text>
                        <Text style={[styles.sessSectionBody, { color: theme.text, fontSize: 12 * fontScale }]}>
                          {sess.topics_covered}
                        </Text>
                      </View>
                    )}

                    {sess.coach_notes && (
                      <View style={styles.sessSection}>
                        <Text style={[styles.sessSectionTitle, { color: theme.textSecondary, fontSize: 11 * fontScale }]}>
                          Coach Observations & Feedback:
                        </Text>
                        <Text style={[styles.sessSectionBody, { color: theme.text, fontSize: 12 * fontScale }]}>
                          {sess.coach_notes}
                        </Text>
                      </View>
                    )}
                  </Card>
                ))}
              </View>
            )}
          </>
        )}
      </ScrollView>

      {/* Log Session Modal */}
      <Modal visible={logModalVisible} animationType="slide" transparent={true}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { backgroundColor: theme.card }]}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={[styles.modalTitle, { color: theme.text, fontSize: 16 * fontScale }]}>
                  Log Coaching Session
                </Text>
                <Text style={[styles.modalSub, { color: Colors.primary, fontSize: 12 * fontScale }]}>
                  Candidate: {selectedCandidate?.full_name || 'Aarav Sharma'}
                </Text>
              </View>
              <TouchableOpacity onPress={() => setLogModalVisible(false)} style={styles.closeBtn}>
                <X size={20} color={theme.text} />
              </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={styles.modalBody}>
              <Text style={[styles.inputLabel, { color: theme.textSecondary, fontSize: 12 * fontScale }]}>
                Session Category / Focus
              </Text>
              <TextInput
                style={[styles.input, { color: theme.text, borderColor: theme.border }]}
                value={sessionType}
                onChangeText={setSessionType}
                placeholder="e.g. CBT Exam Prep & Scribe Rules"
              />

              <Text style={[styles.inputLabel, { color: theme.textSecondary, fontSize: 12 * fontScale }]}>
                Topics Covered & Aptitude Practiced
              </Text>
              <TextInput
                style={[styles.textArea, { color: theme.text, borderColor: theme.border }]}
                value={topicsCovered}
                onChangeText={setTopicsCovered}
                multiline={true}
                numberOfLines={3}
                placeholder="Describe guidance provided..."
              />

              <Text style={[styles.inputLabel, { color: theme.textSecondary, fontSize: 12 * fontScale }]}>
                Coach Observations & Action Plan
              </Text>
              <TextInput
                style={[styles.textArea, { color: theme.text, borderColor: theme.border }]}
                value={coachNotes}
                onChangeText={setCoachNotes}
                multiline={true}
                numberOfLines={3}
                placeholder="Recommended next steps..."
              />

              <Button
                title={savingSession ? 'Saving Session...' : 'Submit Session Record'}
                size="md"
                variant="primary"
                loading={savingSession}
                onPress={handleSaveSession}
                style={{ marginTop: Spacing.md }}
              />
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
    minWidth: 44,
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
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
  scrollContent: {
    padding: Spacing.md,
    paddingBottom: Spacing.xxl,
  },
  coachProfileCard: {
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  coachCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  avatarBox: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#F5F3FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  coachName: {
    fontWeight: '700',
  },
  coachRole: {
    fontWeight: '600',
    marginTop: 2,
  },
  coachDept: {
    marginTop: 2,
  },
  statsRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  statBox: {
    flex: 1,
    borderRadius: BorderRadius.md,
    padding: Spacing.sm,
    alignItems: 'center',
    borderWidth: 1,
  },
  statValue: {
    fontWeight: '800',
    marginVertical: 2,
  },
  statLabel: {
    fontWeight: '600',
    textAlign: 'center',
  },
  tabBar: {
    flexDirection: 'row',
    borderRadius: BorderRadius.lg,
    padding: 4,
    borderWidth: 1,
    marginBottom: Spacing.md,
  },
  tabItem: {
    flex: 1,
    paddingVertical: Spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 40,
  },
  tabText: {},
  tabContent: {
    gap: Spacing.sm,
  },
  candidateCard: {
    padding: Spacing.md,
  },
  candHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.xs,
  },
  candName: {
    fontWeight: '700',
  },
  candEdu: {
    marginTop: 2,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
    gap: 4,
  },
  statusPillText: {
    color: '#059669',
    fontSize: 10,
    fontWeight: '800',
  },
  skillsBox: {
    backgroundColor: '#F8FAFC',
    padding: Spacing.sm,
    borderRadius: BorderRadius.sm,
    marginVertical: Spacing.xs,
  },
  skillsHeader: {
    fontWeight: '600',
    marginBottom: 2,
  },
  skillsVal: {
    fontWeight: '500',
  },
  metricsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  metricText: {},
  requestCard: {
    padding: Spacing.md,
  },
  reqHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  reqTitle: {
    fontWeight: '700',
  },
  reqBadge: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  reqBadgeText: {
    color: '#92400E',
    fontSize: 10,
    fontWeight: '700',
  },
  reqDesc: {
    lineHeight: 18,
    marginVertical: 4,
  },
  reqDate: {
    marginTop: 2,
  },
  sessionCard: {
    padding: Spacing.md,
  },
  sessHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.xs,
  },
  sessType: {
    fontWeight: '700',
  },
  sessDate: {},
  sessSection: {
    marginTop: 6,
  },
  sessSectionTitle: {
    fontWeight: '600',
    marginBottom: 2,
  },
  sessSectionBody: {
    lineHeight: 18,
  },
  loadingBox: {
    padding: Spacing.xxl,
    alignItems: 'center',
  },
  loadingText: {
    marginTop: Spacing.sm,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    padding: Spacing.md,
    maxHeight: '85%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    marginBottom: Spacing.sm,
  },
  modalTitle: {
    fontWeight: '700',
  },
  modalSub: {
    marginTop: 2,
    fontWeight: '600',
  },
  closeBtn: {
    padding: 6,
  },
  modalBody: {
    gap: Spacing.xs,
    paddingBottom: Spacing.xl,
  },
  inputLabel: {
    fontWeight: '600',
    marginTop: 6,
    marginBottom: 2,
  },
  input: {
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    padding: 10,
    fontSize: 14,
  },
  textArea: {
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    padding: 10,
    fontSize: 14,
    minHeight: 65,
    textAlignVertical: 'top',
  },
});
