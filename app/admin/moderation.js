import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  RefreshControl,
  Modal,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  ArrowLeft,
  Briefcase,
  BookOpen,
  FileQuestion,
  CheckCircle2,
  Clock,
  AlertCircle,
  PlusCircle,
  Eye,
  EyeOff,
  ShieldCheck,
  Building,
  X,
  ExternalLink,
} from 'lucide-react-native';
import { Colors, Spacing, BorderRadius } from '../../src/constants/Colors';
import { useAccessibility } from '../../src/context/AccessibilityContext';
import moderationService from '../../src/services/moderationService';
import Card from '../../src/components/common/Card';

const TABS = [
  { id: 'jobs', label: 'Job Vacancies', icon: Briefcase },
  { id: 'learning', label: 'Learning Lessons', icon: BookOpen },
  { id: 'mock_tests', label: 'Mock Exams', icon: FileQuestion },
];

export default function ContentModerationScreen() {
  const router = useRouter();
  const { highContrast, fontScale } = useAccessibility();
  const theme = highContrast ? Colors.highContrast : Colors.light;

  const [activeTab, setActiveTab] = useState('jobs');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Data states
  const [jobs, setJobs] = useState([]);
  const [learning, setLearning] = useState([]);
  const [mockTests, setMockTests] = useState([]);

  // Job modal state
  const [jobModalVisible, setJobModalVisible] = useState(false);
  const [jobTitle, setJobTitle] = useState('');
  const [jobOrg, setJobOrg] = useState('');
  const [jobSector, setJobSector] = useState('Government');
  const [jobDesc, setJobDesc] = useState('');
  const [jobUrl, setJobUrl] = useState('');
  const [submittingJob, setSubmittingJob] = useState(false);

  // Learning modal state
  const [learnModalVisible, setLearnModalVisible] = useState(false);
  const [learnTitle, setLearnTitle] = useState('');
  const [learnCategory, setLearnCategory] = useState('Basic Computer Skills');
  const [learnContent, setLearnContent] = useState('');
  const [submittingLearn, setSubmittingLearn] = useState(false);

  const loadData = useCallback(async () => {
    try {
      if (activeTab === 'jobs') {
        const res = await moderationService.getJobs();
        if (res.success && res.data) setJobs(res.data);
      } else if (activeTab === 'learning') {
        const res = await moderationService.getLearningResources();
        if (res.success && res.data) setLearning(res.data);
      } else if (activeTab === 'mock_tests') {
        const res = await moderationService.getMockTests();
        if (res.success && res.data) setMockTests(res.data);
      }
    } catch (err) {
      console.warn('Moderation load error:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [activeTab]);

  useEffect(() => {
    setLoading(true);
    loadData();
  }, [loadData]);

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  // Job actions
  const handleToggleJobPublish = async (j) => {
    const newPub = !j.is_published;
    const res = await moderationService.updateJob(j.id, { is_published: newPub });
    if (res.success) {
      loadData();
    } else {
      Alert.alert('Error', res.error || 'Failed to update publication status');
    }
  };

  const handleVerifyJob = async (j) => {
    const res = await moderationService.updateJob(j.id, {
      is_verified: true,
      verification_status: 'verified',
    });
    if (res.success) {
      Alert.alert('Verified', `Job listing "${j.title}" is officially verified.`);
      loadData();
    } else {
      Alert.alert('Error', res.error || 'Failed to verify job');
    }
  };

  const handleCreateJob = async () => {
    if (!jobTitle.trim() || !jobOrg.trim()) {
      Alert.alert('Required', 'Please fill in job title and organization.');
      return;
    }
    setSubmittingJob(true);
    try {
      const res = await moderationService.createJob({
        title: jobTitle.trim(),
        organization: jobOrg.trim(),
        sector: jobSector,
        description: jobDesc.trim(),
        notification_url: jobUrl.trim(),
        is_verified: true,
      });
      if (res.success) {
        Alert.alert('Success', 'Job opportunity published under 4% PwD reservation.');
        setJobModalVisible(false);
        setJobTitle('');
        setJobOrg('');
        setJobDesc('');
        setJobUrl('');
        loadData();
      } else {
        Alert.alert('Error', res.error || 'Failed to create job');
      }
    } catch (err) {
      Alert.alert('Error', err.message || 'Something went wrong');
    } finally {
      setSubmittingJob(false);
    }
  };

  // Learning actions
  const handleToggleLearningPublish = async (l) => {
    const newPub = l.is_published === false ? true : false;
    const res = await moderationService.updateLearningResource(l.id, { is_published: newPub });
    if (res.success) loadData();
  };

  const handleCreateLearning = async () => {
    if (!learnTitle.trim() || !learnContent.trim()) {
      Alert.alert('Required', 'Please fill in title and lesson content.');
      return;
    }
    setSubmittingLearn(true);
    try {
      const res = await moderationService.createLearningResource({
        title: learnTitle.trim(),
        category: learnCategory,
        content: learnContent.trim(),
      });
      if (res.success) {
        Alert.alert('Success', 'Learning resource published.');
        setLearnModalVisible(false);
        setLearnTitle('');
        setLearnContent('');
        loadData();
      } else {
        Alert.alert('Error', res.error || 'Failed to publish lesson');
      }
    } catch (err) {
      Alert.alert('Error', err.message || 'Something went wrong');
    } finally {
      setSubmittingLearn(false);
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
            Content Moderation
          </Text>
          <Text style={[styles.headerSubtitle, { color: theme.textSecondary, fontSize: 12 * fontScale }]}>
            Verify Circulars, Educational Materials & Exams
          </Text>
        </View>
      </View>

      {/* Tabs Switcher */}
      <View style={styles.tabsRow}>
        {TABS.map((t) => {
          const isSelected = activeTab === t.id;
          const Icon = t.icon;
          return (
            <TouchableOpacity
              key={t.id}
              style={[
                styles.tabBtn,
                {
                  backgroundColor: isSelected ? '#2457A6' : '#FFFFFF',
                  borderColor: isSelected ? '#2457A6' : '#E2E8F0',
                },
              ]}
              onPress={() => setActiveTab(t.id)}
            >
              <Icon size={16} color={isSelected ? '#FFFFFF' : '#64748B'} />
              <Text
                style={[
                  styles.tabBtnText,
                  { color: isSelected ? '#FFFFFF' : '#334155', fontWeight: isSelected ? '700' : '500' },
                ]}
              >
                {t.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#2457A6']} />}
      >
        {/* TAB 1: JOBS MODERATION */}
        {activeTab === 'jobs' && (
          <>
            <View style={styles.actionHeaderRow}>
              <Text style={[styles.countText, { color: theme.textSecondary }]}>
                {jobs.length} Job Opportunities in Registry
              </Text>
              <TouchableOpacity
                style={styles.newBtn}
                onPress={() => setJobModalVisible(true)}
                accessibilityRole="button"
                accessibilityLabel="Add New Job Opportunity"
              >
                <PlusCircle size={15} color="#FFFFFF" />
                <Text style={styles.newBtnText}>Add Opportunity</Text>
              </TouchableOpacity>
            </View>

            {loading ? (
              <ActivityIndicator size="large" color="#2457A6" style={{ marginTop: 40 }} />
            ) : (
              jobs.map((j) => {
                const isVerified = j.verification_status === 'verified' || j.is_verified;
                const isPub = j.is_published !== false;
                return (
                  <Card key={j.id} style={styles.itemCard} highContrast={highContrast}>
                    <View style={styles.cardHeader}>
                      <View style={styles.titleWrap}>
                        <Text style={[styles.itemTitle, { color: theme.text, fontSize: 15 * fontScale }]}>
                          {j.title}
                        </Text>
                        <Text style={[styles.itemSub, { color: theme.textSecondary }]}>
                          {j.organization} • {j.sector}
                        </Text>
                      </View>
                      <View
                        style={[
                          styles.verifyBadge,
                          { backgroundColor: isVerified ? '#DCFCE7' : '#FEF3C7' },
                        ]}
                      >
                        <Text
                          style={[
                            styles.verifyBadgeText,
                            { color: isVerified ? '#15803D' : '#B45309' },
                          ]}
                        >
                          {isVerified ? 'Verified' : 'Pending'}
                        </Text>
                      </View>
                    </View>

                    <Text
                      style={[styles.itemDesc, { color: theme.textSecondary, fontSize: 12 * fontScale }]}
                      numberOfLines={2}
                    >
                      {j.description}
                    </Text>

                    <View style={styles.actionsBar}>
                      {!isVerified && (
                        <TouchableOpacity
                          style={[styles.smallBtn, { backgroundColor: '#F0FDF4', borderColor: '#BBF7D0' }]}
                          onPress={() => handleVerifyJob(j)}
                        >
                          <ShieldCheck size={14} color="#15803D" />
                          <Text style={[styles.smallBtnText, { color: '#15803D' }]}>Verify</Text>
                        </TouchableOpacity>
                      )}

                      <TouchableOpacity
                        style={[
                          styles.smallBtn,
                          { backgroundColor: isPub ? '#EFF6FF' : '#F1F5F9', borderColor: isPub ? '#BFDBFE' : '#CBD5E1' },
                        ]}
                        onPress={() => handleToggleJobPublish(j)}
                      >
                        {isPub ? <Eye size={14} color="#2457A6" /> : <EyeOff size={14} color="#64748B" />}
                        <Text style={[styles.smallBtnText, { color: isPub ? '#2457A6' : '#64748B' }]}>
                          {isPub ? 'Published' : 'Hidden'}
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </Card>
                );
              })
            )}
          </>
        )}

        {/* TAB 2: LEARNING MODERATION */}
        {activeTab === 'learning' && (
          <>
            <View style={styles.actionHeaderRow}>
              <Text style={[styles.countText, { color: theme.textSecondary }]}>
                {learning.length} Curriculum Lessons
              </Text>
              <TouchableOpacity
                style={styles.newBtn}
                onPress={() => setLearnModalVisible(true)}
                accessibilityRole="button"
                accessibilityLabel="Add New Learning Resource"
              >
                <PlusCircle size={15} color="#FFFFFF" />
                <Text style={styles.newBtnText}>Add Lesson</Text>
              </TouchableOpacity>
            </View>

            {loading ? (
              <ActivityIndicator size="large" color="#2457A6" style={{ marginTop: 40 }} />
            ) : (
              learning.map((l) => (
                <Card key={l.id} style={styles.itemCard} highContrast={highContrast}>
                  <View style={styles.cardHeader}>
                    <View style={styles.titleWrap}>
                      <Text style={[styles.itemTitle, { color: theme.text, fontSize: 15 * fontScale }]}>
                        {l.title}
                      </Text>
                      <Text style={[styles.itemSub, { color: theme.textSecondary }]}>
                        Category: {l.category} • {l.estimated_duration || 15} mins
                      </Text>
                    </View>
                  </View>

                  <Text
                    style={[styles.itemDesc, { color: theme.textSecondary, fontSize: 12 * fontScale }]}
                    numberOfLines={2}
                  >
                    {l.description}
                  </Text>

                  <View style={styles.actionsBar}>
                    <TouchableOpacity
                      style={[
                        styles.smallBtn,
                        {
                          backgroundColor: l.is_published !== false ? '#EFF6FF' : '#F1F5F9',
                          borderColor: l.is_published !== false ? '#BFDBFE' : '#CBD5E1',
                        },
                      ]}
                      onPress={() => handleToggleLearningPublish(l)}
                    >
                      <Text
                        style={[
                          styles.smallBtnText,
                          { color: l.is_published !== false ? '#2457A6' : '#64748B' },
                        ]}
                      >
                        {l.is_published !== false ? 'Published ✓' : 'Draft / Hidden'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                </Card>
              ))
            )}
          </>
        )}

        {/* TAB 3: MOCK TEST MODERATION */}
        {activeTab === 'mock_tests' && (
          <>
            <View style={styles.actionHeaderRow}>
              <Text style={[styles.countText, { color: theme.textSecondary }]}>
                {mockTests.length} Active Competitive Mock Exams
              </Text>
            </View>

            {loading ? (
              <ActivityIndicator size="large" color="#2457A6" style={{ marginTop: 40 }} />
            ) : (
              mockTests.map((t) => (
                <Card key={t.id} style={styles.itemCard} highContrast={highContrast}>
                  <View style={styles.cardHeader}>
                    <View style={styles.titleWrap}>
                      <Text style={[styles.itemTitle, { color: theme.text, fontSize: 15 * fontScale }]}>
                        {t.title}
                      </Text>
                      <Text style={[styles.itemSub, { color: theme.textSecondary }]}>
                        Category: {t.category} • {t.duration_minutes} Minutes
                      </Text>
                    </View>
                    <View style={styles.qCountBadge}>
                      <Text style={styles.qCountText}>{t.questionsCount || t.total_questions || 0} Questions</Text>
                    </View>
                  </View>

                  <Text
                    style={[styles.itemDesc, { color: theme.textSecondary, fontSize: 12 * fontScale }]}
                    numberOfLines={2}
                  >
                    {t.description}
                  </Text>

                  <View style={styles.actionsBar}>
                    <View style={styles.secNotice}>
                      <ShieldCheck size={14} color="#059669" />
                      <Text style={styles.secNoticeText}>Answer keys locked server-side</Text>
                    </View>
                  </View>
                </Card>
              ))
            )}
          </>
        )}
      </ScrollView>

      {/* Add Job Modal */}
      <Modal
        visible={jobModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setJobModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { backgroundColor: theme.cardBackground }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: theme.text, fontSize: 16 * fontScale }]}>
                Add 4% PwD Job Opportunity
              </Text>
              <TouchableOpacity onPress={() => setJobModalVisible(false)}>
                <X size={20} color={theme.text} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.label}>Job Title *</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Junior Assistant (Clerical)"
                value={jobTitle}
                onChangeText={setJobTitle}
              />

              <Text style={styles.label}>Organization *</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. National Institute for Empowerment of Persons with Multiple Disabilities"
                value={jobOrg}
                onChangeText={setJobOrg}
              />

              <Text style={styles.label}>Sector</Text>
              <TextInput
                style={styles.input}
                placeholder="Government / PSU / Private Sector"
                value={jobSector}
                onChangeText={setJobSector}
              />

              <Text style={styles.label}>Job Description</Text>
              <TextInput
                style={[styles.input, { height: 70 }]}
                placeholder="Key responsibilities and qualifications..."
                multiline
                numberOfLines={3}
                value={jobDesc}
                onChangeText={setJobDesc}
              />

              <Text style={styles.label}>Official Notification / Gazette URL</Text>
              <TextInput
                style={styles.input}
                placeholder="https://..."
                value={jobUrl}
                onChangeText={setJobUrl}
              />

              <TouchableOpacity
                style={[styles.submitBtn, submittingJob && styles.submitBtnDisabled]}
                onPress={handleCreateJob}
                disabled={submittingJob}
              >
                {submittingJob ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.submitBtnText}>Publish Opportunity</Text>
                )}
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Add Learning Modal */}
      <Modal
        visible={learnModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setLearnModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { backgroundColor: theme.cardBackground }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: theme.text, fontSize: 16 * fontScale }]}>
                Add Learning Lesson
              </Text>
              <TouchableOpacity onPress={() => setLearnModalVisible(false)}>
                <X size={20} color={theme.text} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.label}>Lesson Title *</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Basic Spreadsheets & Excel Navigation"
                value={learnTitle}
                onChangeText={setLearnTitle}
              />

              <Text style={styles.label}>Category</Text>
              <TextInput
                style={styles.input}
                placeholder="Basic Computer Skills / English / Etiquette"
                value={learnCategory}
                onChangeText={setLearnCategory}
              />

              <Text style={styles.label}>Lesson Content (Markdown / Text) *</Text>
              <TextInput
                style={[styles.input, { height: 120 }]}
                placeholder="Type educational content here..."
                multiline
                numberOfLines={6}
                value={learnContent}
                onChangeText={setLearnContent}
              />

              <TouchableOpacity
                style={[styles.submitBtn, submittingLearn && styles.submitBtnDisabled]}
                onPress={handleCreateLearning}
                disabled={submittingLearn}
              >
                {submittingLearn ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.submitBtnText}>Publish Lesson</Text>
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
  tabsRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    gap: 8,
  },
  tabBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 9,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    gap: 6,
  },
  tabBtnText: {
    fontSize: 12,
  },
  scrollContent: {
    padding: Spacing.md,
    paddingBottom: Spacing.xl * 2,
  },
  actionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  countText: {
    fontSize: 12,
  },
  newBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#2457A6',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: BorderRadius.md,
  },
  newBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 12,
  },
  itemCard: {
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  titleWrap: {
    flex: 1,
    paddingRight: 6,
  },
  itemTitle: {
    fontWeight: '700',
  },
  itemSub: {
    fontSize: 12,
    marginTop: 2,
  },
  verifyBadge: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: BorderRadius.full,
  },
  verifyBadgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  qCountBadge: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: BorderRadius.xs,
  },
  qCountText: {
    color: '#2457A6',
    fontSize: 11,
    fontWeight: '700',
  },
  itemDesc: {
    lineHeight: 18,
    marginTop: 4,
  },
  actionsBar: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.sm,
    paddingTop: Spacing.xs,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  smallBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
  },
  smallBtnText: {
    fontSize: 12,
    fontWeight: '600',
  },
  secNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  secNoticeText: {
    fontSize: 11,
    color: '#059669',
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    padding: Spacing.lg,
    maxHeight: '85%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  modalTitle: {
    fontWeight: '700',
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: Spacing.xs,
    marginBottom: 4,
    color: '#334155',
  },
  input: {
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 8,
    fontSize: 13,
    backgroundColor: '#FFFFFF',
  },
  submitBtn: {
    backgroundColor: '#2457A6',
    paddingVertical: 12,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    marginTop: Spacing.md,
    marginBottom: Spacing.lg,
  },
  submitBtnDisabled: {
    opacity: 0.7,
  },
  submitBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
});
