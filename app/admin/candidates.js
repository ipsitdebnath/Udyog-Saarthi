import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  ArrowLeft,
  GraduationCap,
  Briefcase,
  Users,
  Award,
  CheckCircle2,
  Clock,
  Building,
  ShieldCheck,
} from 'lucide-react-native';
import { Colors, Spacing, BorderRadius } from '../../src/constants/Colors';
import { useAccessibility } from '../../src/context/AccessibilityContext';
import adminService from '../../src/services/adminService';
import Card from '../../src/components/common/Card';

export default function AdminCandidatesScreen() {
  const router = useRouter();
  const { highContrast, fontScale } = useAccessibility();
  const theme = highContrast ? Colors.highContrast : Colors.light;

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [candidates, setCandidates] = useState([]);

  const loadCandidates = useCallback(async () => {
    try {
      const res = await adminService.getCandidates();
      if (res.success && res.data) {
        setCandidates(res.data);
      }
    } catch (err) {
      console.warn('Error loading candidates:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadCandidates();
  }, [loadCandidates]);

  const onRefresh = () => {
    setRefreshing(true);
    loadCandidates();
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'placed':
        return { label: 'Confirmed Placed ✓', bg: '#DCFCE7', text: '#15803D' };
      case 'interview':
        return { label: 'Interview Stage', bg: '#FEF3C7', text: '#B45309' };
      case 'applied':
        return { label: 'Application Submitted', bg: '#E0F2FE', text: '#0369A1' };
      default:
        return { label: 'Active Jobseeker', bg: '#F1F5F9', text: '#475569' };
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
            Candidate Overview
          </Text>
          <Text style={[styles.headerSubtitle, { color: theme.textSecondary, fontSize: 12 * fontScale }]}>
            Vocational Profiles, Employment Status & Placements
          </Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#2457A6']} />}
      >
        {/* Privacy Note Banner */}
        <View style={styles.privacyBanner}>
          <ShieldCheck size={18} color="#0D9488" />
          <Text style={styles.privacyBannerText}>
            Data Protection: Medical diagnoses & UDID numbers are protected from administrative view. Only vocational qualifications, employment preferences, and applications are displayed.
          </Text>
        </View>

        <Text style={[styles.countHeading, { color: theme.textSecondary }]}>
          {candidates.length} registered candidates
        </Text>

        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#2457A6" />
          </View>
        ) : candidates.length === 0 ? (
          <Card style={styles.emptyCard} highContrast={highContrast}>
            <GraduationCap size={32} color="#94A3B8" />
            <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
              No candidates registered yet.
            </Text>
          </Card>
        ) : (
          candidates.map((c) => {
            const badge = getStatusBadge(c.placementStatus);
            return (
              <Card key={c.id} style={styles.candidateCard} highContrast={highContrast}>
                <View style={styles.cardHeaderRow}>
                  <View style={styles.titleCol}>
                    <Text style={[styles.candidateName, { color: theme.text, fontSize: 16 * fontScale }]}>
                      {c.full_name}
                    </Text>
                    <Text style={[styles.candidateEmail, { color: theme.textSecondary }]}>
                      {c.email} • {c.phone}
                    </Text>
                  </View>
                  <View style={[styles.statusBadge, { backgroundColor: badge.bg }]}>
                    <Text style={[styles.statusBadgeText, { color: badge.text }]}>{badge.label}</Text>
                  </View>
                </View>

                {c.confirmedEmployer && (
                  <View style={styles.placementBox}>
                    <Building size={14} color="#15803D" />
                    <Text style={styles.placementText}>
                      Confirmed Placement: {c.confirmedEmployer}
                    </Text>
                  </View>
                )}

                <View style={styles.detailRow}>
                  <Text style={[styles.detailKey, { color: theme.textSecondary }]}>Education:</Text>
                  <Text style={[styles.detailVal, { color: theme.text }]}>{c.education}</Text>
                </View>

                <View style={styles.detailRow}>
                  <Text style={[styles.detailKey, { color: theme.textSecondary }]}>Skills:</Text>
                  <Text style={[styles.detailVal, { color: theme.text }]} numberOfLines={1}>
                    {c.skills}
                  </Text>
                </View>

                <View style={styles.detailRow}>
                  <Text style={[styles.detailKey, { color: theme.textSecondary }]}>Sector:</Text>
                  <Text style={[styles.detailVal, { color: theme.text }]}>{c.preferred_sector}</Text>
                </View>

                <View style={styles.cardFooter}>
                  <View style={styles.coachTag}>
                    <Award size={13} color="#2457A6" />
                    <Text style={styles.coachTagText}>Coach: {c.assignedCoachName}</Text>
                  </View>
                  <Text style={styles.appsCount}>
                    {c.applicationCount} {c.applicationCount === 1 ? 'Application' : 'Applications'}
                  </Text>
                </View>
              </Card>
            );
          })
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
    paddingBottom: Spacing.xl * 2,
  },
  privacyBanner: {
    flexDirection: 'row',
    gap: Spacing.xs + 2,
    backgroundColor: '#F0FDFA',
    borderWidth: 1,
    borderColor: '#99F6E4',
    borderRadius: BorderRadius.md,
    padding: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  privacyBannerText: {
    flex: 1,
    fontSize: 11,
    color: '#0F766E',
    lineHeight: 16,
  },
  countHeading: {
    fontSize: 12,
    marginBottom: Spacing.sm,
  },
  loadingContainer: {
    paddingVertical: Spacing.xl * 2,
    alignItems: 'center',
  },
  emptyCard: {
    padding: Spacing.xl,
    alignItems: 'center',
  },
  emptyText: {
    marginTop: Spacing.sm,
    fontSize: 13,
  },
  candidateCard: {
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 6,
  },
  titleCol: {
    flex: 1,
  },
  candidateName: {
    fontWeight: '700',
  },
  candidateEmail: {
    fontSize: 12,
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: BorderRadius.full,
  },
  statusBadgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  placementBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F0FDF4',
    borderLeftWidth: 3,
    borderLeftColor: '#16A34A',
    padding: 6,
    borderRadius: BorderRadius.xs,
    marginVertical: 6,
  },
  placementText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#15803D',
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 3,
  },
  detailKey: {
    fontSize: 12,
  },
  detailVal: {
    fontSize: 12,
    fontWeight: '600',
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  coachTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: BorderRadius.xs,
  },
  coachTagText: {
    fontSize: 11,
    color: '#2457A6',
    fontWeight: '600',
  },
  appsCount: {
    fontSize: 11,
    color: '#64748B',
  },
});
