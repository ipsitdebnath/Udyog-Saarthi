import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  ArrowLeft,
  HeartHandshake,
  ShieldCheck,
  User,
  Briefcase,
  Award,
  Phone,
  Mail,
  Calendar,
  CheckCircle2,
  Clock,
  Info,
  HelpCircle,
  FileCheck,
} from 'lucide-react-native';
import { Colors, Spacing, BorderRadius } from '../../src/constants/Colors';
import { useAccessibility } from '../../src/context/AccessibilityContext';
import coachingService from '../../src/services/coachingService';
import Card from '../../src/components/common/Card';
import Button from '../../src/components/common/Button';

export default function GuardianPortalScreen() {
  const router = useRouter();
  const { highContrast, fontScale } = useAccessibility();
  const theme = highContrast ? Colors.highContrast : Colors.light;

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [wardData, setWardData] = useState(null);

  const loadWardInfo = useCallback(async () => {
    try {
      const res = await coachingService.getWardProgress();
      if (res.success && res.data) {
        setWardData(res.data);
      }
    } catch (err) {
      console.warn('Error loading ward progress:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadWardInfo();
  }, [loadWardInfo]);

  const onRefresh = () => {
    setRefreshing(true);
    loadWardInfo();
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
            Parent & Guardian Portal
          </Text>
          <Text style={[styles.headerSubtitle, { color: theme.textSecondary, fontSize: 12 * fontScale }]}>
            Family support • Career milestones & coaching
          </Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[Colors.primary]} />}
      >
        {/* Guardian Identity Card */}
        <Card style={styles.guardianCard}>
          <View style={styles.guardianRow}>
            <View style={styles.guardianAvatar}>
              <HeartHandshake size={24} color="#059669" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.guardianName, { color: theme.text, fontSize: 16 * fontScale }]}>
                Smt. Sunita Sharma
              </Text>
              <Text style={[styles.guardianRole, { color: Colors.primary, fontSize: 12 * fontScale }]}>
                Authorized Parent & Legal Representative
              </Text>
              <Text style={[styles.wardLinkText, { color: theme.textSecondary, fontSize: 11 * fontScale }]}>
                Ward: <Text style={{ fontWeight: '700', color: theme.text }}>Aarav Sharma</Text> (Candidate)
              </Text>
            </View>
          </View>
        </Card>

        {/* RPwD Act Privacy & Confidentiality Notice */}
        <View style={styles.privacyBox}>
          <Info size={18} color="#1D4ED8" />
          <Text style={[styles.privacyText, { fontSize: 11 * fontScale }]}>
            {wardData?.privacyNotice ||
              'Under the RPwD Act 2016, detailed medical diagnosis and UDID records remain confidential to the candidate. Authorized guardians have real-time visibility into employment applications, examination schedules, vocational coaching updates, and reasonable accommodation approvals.'}
          </Text>
        </View>

        {loading ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator size="large" color={Colors.primary} />
            <Text style={[styles.loadingText, { color: theme.textSecondary }]}>
              Loading ward career summary...
            </Text>
          </View>
        ) : (
          <>
            {/* Ward Vocational Overview */}
            <Card style={styles.sectionCard}>
              <View style={styles.sectionHeader}>
                <User size={18} color={Colors.primary} />
                <Text style={[styles.sectionTitle, { color: theme.text, fontSize: 15 * fontScale }]}>
                  Ward Vocational Profile
                </Text>
              </View>

              <View style={styles.infoRow}>
                <Text style={[styles.infoLabel, { color: theme.textSecondary, fontSize: 12 * fontScale }]}>
                  Education:
                </Text>
                <Text style={[styles.infoVal, { color: theme.text, fontSize: 13 * fontScale }]}>
                  {wardData?.ward?.education || 'Higher Secondary (12th Pass)'}
                </Text>
              </View>

              <View style={styles.infoRow}>
                <Text style={[styles.infoLabel, { color: theme.textSecondary, fontSize: 12 * fontScale }]}>
                  Core Skills:
                </Text>
                <Text style={[styles.infoVal, { color: theme.text, fontSize: 13 * fontScale }]}>
                  {wardData?.ward?.skills || 'Data Entry, Document Scanning, Digital Archiving'}
                </Text>
              </View>

              <View style={styles.infoRow}>
                <Text style={[styles.infoLabel, { color: theme.textSecondary, fontSize: 12 * fontScale }]}>
                  Career Goals:
                </Text>
                <Text style={[styles.infoVal, { color: theme.text, fontSize: 13 * fontScale }]}>
                  {wardData?.ward?.career_interests || 'Junior Secretariat Assistant, Office Support'}
                </Text>
              </View>

              <View style={styles.infoRow}>
                <Text style={[styles.infoLabel, { color: theme.textSecondary, fontSize: 12 * fontScale }]}>
                  Preferred Sector:
                </Text>
                <Text style={[styles.infoVal, { color: theme.text, fontSize: 13 * fontScale }]}>
                  {wardData?.ward?.preferred_sector || 'Central Government / PSU (4% PwD Quota)'}
                </Text>
              </View>
            </Card>

            {/* Application Milestones */}
            <Card style={styles.sectionCard}>
              <View style={styles.sectionHeader}>
                <Briefcase size={18} color="#2563EB" />
                <Text style={[styles.sectionTitle, { color: theme.text, fontSize: 15 * fontScale }]}>
                  Active Job Applications ({wardData?.applications?.length || 0})
                </Text>
              </View>

              {wardData?.applications && wardData.applications.length > 0 ? (
                wardData.applications.map((app) => (
                  <View key={app.id} style={styles.appItem}>
                    <View style={styles.appHeader}>
                      <Text style={[styles.appTitle, { color: theme.text, fontSize: 14 * fontScale }]}>
                        {app.job_title}
                      </Text>
                      <View style={styles.appBadge}>
                        <Text style={styles.appBadgeText}>{(app.status || 'applied').toUpperCase()}</Text>
                      </View>
                    </View>
                    <Text style={[styles.appEmployer, { color: Colors.primary, fontSize: 12 * fontScale }]}>
                      {app.employer_name}
                    </Text>
                    <Text style={[styles.appDate, { color: theme.textSecondary, fontSize: 11 * fontScale }]}>
                      Submitted on: {new Date(app.applied_at).toLocaleDateString('en-IN')}
                    </Text>
                  </View>
                ))
              ) : (
                <View style={styles.emptyCard}>
                  <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
                    No applications submitted yet.
                  </Text>
                </View>
              )}
            </Card>

            {/* Assigned Job Coach Contact & Notes */}
            {wardData?.coach && (
              <Card style={styles.sectionCard}>
                <View style={styles.sectionHeader}>
                  <Award size={18} color="#7C3AED" />
                  <Text style={[styles.sectionTitle, { color: theme.text, fontSize: 15 * fontScale }]}>
                    Assigned Job Coach
                  </Text>
                </View>

                <View style={styles.coachDetailsBox}>
                  <Text style={[styles.coachNameText, { color: theme.text, fontSize: 15 * fontScale }]}>
                    {wardData.coach.name}
                  </Text>
                  <Text style={[styles.coachTitleText, { color: Colors.primary, fontSize: 12 * fontScale }]}>
                    {wardData.coach.title}
                  </Text>
                  <Text style={[styles.coachInstText, { color: theme.textSecondary, fontSize: 11 * fontScale }]}>
                    {wardData.coach.institution}
                  </Text>

                  <View style={styles.coachContactRow}>
                    <TouchableOpacity
                      style={styles.coachContactBtn}
                      onPress={() => Linking.openURL(`tel:${wardData.coach.phone || '9876543211'}`)}
                      accessibilityLabel="Call coach"
                    >
                      <Phone size={14} color="#FFFFFF" />
                      <Text style={styles.coachContactBtnText}>Call Coach</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[styles.coachContactBtn, { backgroundColor: '#475569' }]}
                      onPress={() => Linking.openURL(`mailto:${wardData.coach.email}`)}
                      accessibilityLabel="Email coach"
                    >
                      <Mail size={14} color="#FFFFFF" />
                      <Text style={styles.coachContactBtnText}>Email</Text>
                    </TouchableOpacity>
                  </View>
                </View>

                {/* Recent Coach Feedback */}
                {wardData.recentCoachingSessions && wardData.recentCoachingSessions.length > 0 && (
                  <View style={styles.coachNotesBox}>
                    <Text style={[styles.notesHeader, { color: theme.textSecondary, fontSize: 11 * fontScale }]}>
                      Latest Feedback from Coach:
                    </Text>
                    <Text style={[styles.notesBody, { color: theme.text, fontSize: 12 * fontScale }]}>
                      "{wardData.recentCoachingSessions[0].coach_notes || 'Candidate is making excellent progress on typing accuracy and computer proficiency.'}"
                    </Text>
                  </View>
                )}
              </Card>
            )}

            {/* Approved Exam Accommodations */}
            <Card style={styles.sectionCard}>
              <View style={styles.sectionHeader}>
                <ShieldCheck size={18} color="#059669" />
                <Text style={[styles.sectionTitle, { color: theme.text, fontSize: 15 * fontScale }]}>
                  Approved Accommodations & Support
                </Text>
              </View>

              {wardData?.supportAccommodations && wardData.supportAccommodations.length > 0 ? (
                wardData.supportAccommodations.map((item) => (
                  <View key={item.id} style={styles.supportItem}>
                    <View style={styles.supportHeader}>
                      <Text style={[styles.supportTitle, { color: theme.text, fontSize: 13 * fontScale }]}>
                        {item.title}
                      </Text>
                      <View style={styles.approvedPill}>
                        <CheckCircle2 size={12} color="#059669" />
                        <Text style={styles.approvedPillText}>APPROVED</Text>
                      </View>
                    </View>
                    <Text style={[styles.supportNotes, { color: theme.textSecondary, fontSize: 12 * fontScale }]}>
                      {item.resolution_notes || 'Approved for exam workstation setup.'}
                    </Text>
                  </View>
                ))
              ) : (
                <View style={styles.supportItem}>
                  <Text style={[styles.supportTitle, { color: theme.text, fontSize: 13 * fontScale }]}>
                    Compensatory Examination Time
                  </Text>
                  <Text style={[styles.supportNotes, { color: theme.textSecondary, fontSize: 12 * fontScale }]}>
                    Guaranteed 20 minutes additional time per hour under Ministry of Social Justice guidelines.
                  </Text>
                </View>
              )}
            </Card>

            {/* Helpline Assistance */}
            <View style={styles.helplineBox}>
              <HelpCircle size={18} color="#D97706" />
              <View style={{ flex: 1 }}>
                <Text style={[styles.helplineTitle, { color: '#92400E', fontSize: 13 * fontScale }]}>
                  National Disability Helpline (DEPwD)
                </Text>
                <Text style={[styles.helplineSub, { color: '#B45309', fontSize: 11 * fontScale }]}>
                  Toll-Free Assistance: 1800-11-2001 (Mon-Sat, 9 AM - 6 PM)
                </Text>
              </View>
            </View>
          </>
        )}
      </ScrollView>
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
    gap: Spacing.sm,
  },
  guardianCard: {
    padding: Spacing.md,
  },
  guardianRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  guardianAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#ECFDF5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  guardianName: {
    fontWeight: '700',
  },
  guardianRole: {
    fontWeight: '600',
    marginTop: 2,
  },
  wardLinkText: {
    marginTop: 2,
  },
  privacyBox: {
    flexDirection: 'row',
    backgroundColor: '#EFF6FF',
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: '#BFDBFE',
    gap: 8,
    alignItems: 'flex-start',
  },
  privacyText: {
    flex: 1,
    color: '#1E40AF',
    lineHeight: 16,
  },
  sectionCard: {
    padding: Spacing.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: Spacing.sm,
    paddingBottom: Spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  sectionTitle: {
    fontWeight: '700',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  infoLabel: {
    fontWeight: '600',
    flex: 1,
  },
  infoVal: {
    fontWeight: '500',
    flex: 2,
    textAlign: 'right',
  },
  appItem: {
    paddingVertical: Spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: '#F8FAFC',
  },
  appHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  appTitle: {
    fontWeight: '600',
    flex: 1,
  },
  appBadge: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  appBadgeText: {
    color: '#1D4ED8',
    fontSize: 10,
    fontWeight: '700',
  },
  appEmployer: {
    fontWeight: '500',
    marginTop: 2,
  },
  appDate: {
    marginTop: 2,
  },
  coachDetailsBox: {
    backgroundColor: '#F8FAFC',
    padding: Spacing.sm,
    borderRadius: BorderRadius.sm,
  },
  coachNameText: {
    fontWeight: '700',
  },
  coachTitleText: {
    fontWeight: '600',
    marginTop: 2,
  },
  coachInstText: {
    marginTop: 2,
  },
  coachContactRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
  coachContactBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: BorderRadius.md,
  },
  coachContactBtnText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 12,
  },
  coachNotesBox: {
    marginTop: Spacing.sm,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },
  notesHeader: {
    fontWeight: '600',
    marginBottom: 4,
  },
  notesBody: {
    fontStyle: 'italic',
    lineHeight: 18,
  },
  supportItem: {
    paddingVertical: Spacing.xs,
  },
  supportHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  supportTitle: {
    fontWeight: '600',
  },
  approvedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    gap: 4,
  },
  approvedPillText: {
    color: '#059669',
    fontSize: 10,
    fontWeight: '800',
  },
  supportNotes: {
    marginTop: 2,
    lineHeight: 16,
  },
  helplineBox: {
    flexDirection: 'row',
    backgroundColor: '#FFFBEB',
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: '#FDE68A',
    gap: 8,
    alignItems: 'center',
  },
  helplineTitle: {
    fontWeight: '700',
  },
  helplineSub: {
    marginTop: 2,
  },
  loadingBox: {
    padding: Spacing.xxl,
    alignItems: 'center',
  },
  loadingText: {
    marginTop: Spacing.sm,
  },
  emptyCard: {
    padding: Spacing.md,
    alignItems: 'center',
  },
  emptyText: {},
});
