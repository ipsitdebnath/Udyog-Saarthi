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
  ShieldCheck,
  Users,
  Briefcase,
  GraduationCap,
  Award,
  CheckCircle2,
  Clock,
  TrendingUp,
  FileCheck,
  ChevronRight,
  Settings,
  BarChart2,
  FileText,
} from 'lucide-react-native';
import { Colors, Spacing, BorderRadius } from '../../src/constants/Colors';
import { useAccessibility } from '../../src/context/AccessibilityContext';
import adminService from '../../src/services/adminService';
import Card from '../../src/components/common/Card';

export default function AdminDashboardScreen() {
  const router = useRouter();
  const { highContrast, fontScale } = useAccessibility();
  const theme = highContrast ? Colors.highContrast : Colors.light;

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState(null);

  const loadDashboard = useCallback(async () => {
    try {
      const res = await adminService.getDashboardOverview();
      if (res.success && res.data) {
        setStats(res.data);
      }
    } catch (err) {
      console.warn('Error loading admin overview:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const onRefresh = () => {
    setRefreshing(true);
    loadDashboard();
  };

  const navCards = [
    {
      id: 'users',
      title: 'User Management',
      sub: 'Manage candidates, coaches, parents & roles',
      icon: Users,
      color: '#2457A6',
      bg: '#EBF3FF',
      route: '/admin/users',
    },
    {
      id: 'coaches',
      title: 'Coach Workloads',
      sub: 'Assign candidates, view coaching capacity',
      icon: Award,
      color: '#D97706',
      bg: '#FEF3C7',
      route: '/admin/coaches',
    },
    {
      id: 'candidates',
      title: 'Candidate Overview',
      sub: 'Vocational profiles & application progress',
      icon: GraduationCap,
      color: '#059669',
      bg: '#ECFDF5',
      route: '/admin/candidates',
    },
    {
      id: 'moderation',
      title: 'Content Moderation',
      sub: 'Verify jobs, learning lessons & mock tests',
      icon: FileText,
      color: '#7C3AED',
      bg: '#F5F3FF',
      route: '/admin/moderation',
    },
    {
      id: 'analytics',
      title: 'Platform Analytics',
      sub: 'Placements, exam stats & sector metrics',
      icon: BarChart2,
      color: '#0891B2',
      bg: '#ECFEFF',
      route: '/admin/analytics',
    },
  ];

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
            Administrator Console
          </Text>
          <Text style={[styles.headerSubtitle, { color: theme.textSecondary, fontSize: 12 * fontScale }]}>
            Governance & Ecosystem Management • DEPwD
          </Text>
        </View>
        <View style={styles.govBadge}>
          <ShieldCheck size={14} color="#15803D" />
          <Text style={styles.govBadgeText}>Admin</Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#2457A6']} />}
      >
        {/* Ministry Affiliation Banner */}
        <View style={styles.banner}>
          <ShieldCheck size={20} color="#0F766E" />
          <View style={styles.bannerTextCol}>
            <Text style={styles.bannerTitle}>
              Department of Empowerment of Persons with Disabilities (DEPwD)
            </Text>
            <Text style={styles.bannerSub}>
              Official Monitoring Portal for 4% PwD Reservation Compliance under the Rights of Persons with Disabilities Act 2016.
            </Text>
          </View>
        </View>

        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#2457A6" />
            <Text style={[styles.loadingText, { color: theme.textSecondary }]}>
              Aggregating platform metrics from database...
            </Text>
          </View>
        ) : (
          <>
            {/* KPI Cards Grid */}
            <Text style={[styles.sectionHeading, { color: theme.text, fontSize: 15 * fontScale }]}>
              Platform Live Overview
            </Text>

            <View style={styles.kpiGrid}>
              <View style={[styles.kpiCard, { borderColor: '#BFDBFE', backgroundColor: '#EFF6FF' }]}>
                <Users size={20} color="#2457A6" />
                <Text style={styles.kpiValue}>{stats?.totalCandidates || 0}</Text>
                <Text style={styles.kpiLabel}>Candidates</Text>
              </View>

              <View style={[styles.kpiCard, { borderColor: '#BBF7D0', backgroundColor: '#F0FDF4' }]}>
                <Award size={20} color="#16A34A" />
                <Text style={[styles.kpiValue, { color: '#16A34A' }]}>{stats?.activeCoaches || 0}</Text>
                <Text style={styles.kpiLabel}>Active Coaches</Text>
              </View>

              <View style={[styles.kpiCard, { borderColor: '#FED7AA', backgroundColor: '#FFF7ED' }]}>
                <Briefcase size={20} color="#EA580C" />
                <Text style={[styles.kpiValue, { color: '#EA580C' }]}>{stats?.publishedJobs || 0}</Text>
                <Text style={styles.kpiLabel}>Verified Jobs</Text>
              </View>

              <View style={[styles.kpiCard, { borderColor: '#DDD6FE', backgroundColor: '#FAF5FF' }]}>
                <FileCheck size={20} color="#7C3AED" />
                <Text style={[styles.kpiValue, { color: '#7C3AED' }]}>{stats?.totalApplications || 0}</Text>
                <Text style={styles.kpiLabel}>Applications</Text>
              </View>

              <View style={[styles.kpiCard, { borderColor: '#BAE6FD', backgroundColor: '#F0F9FF' }]}>
                <Clock size={20} color="#0284C7" />
                <Text style={[styles.kpiValue, { color: '#0284C7' }]}>
                  {stats?.completedCoachingSessions || 0}
                </Text>
                <Text style={styles.kpiLabel}>Sessions Done</Text>
              </View>

              <View style={[styles.kpiCard, { borderColor: '#A7F3D0', backgroundColor: '#ECFDF5' }]}>
                <TrendingUp size={20} color="#059669" />
                <Text style={[styles.kpiValue, { color: '#059669' }]}>
                  {stats?.confirmedPlacementsCount || 0}
                </Text>
                <Text style={styles.kpiLabel}>Placed (Verified)</Text>
              </View>
            </View>

            {/* Admin Management Navigation */}
            <Text style={[styles.sectionHeading, { color: theme.text, fontSize: 15 * fontScale, marginTop: Spacing.md }]}>
              Administrative Modules
            </Text>

            {navCards.map((card) => {
              const Icon = card.icon;
              return (
                <Card
                  key={card.id}
                  style={styles.navCard}
                  onPress={() => router.push(card.route)}
                  highContrast={highContrast}
                  accessibilityLabel={`${card.title}: ${card.sub}`}
                >
                  <View style={styles.navCardRow}>
                    <View style={[styles.iconBox, { backgroundColor: card.bg }]}>
                      <Icon size={22} color={card.color} />
                    </View>
                    <View style={styles.navTextCol}>
                      <Text style={[styles.navTitle, { color: theme.text, fontSize: 15 * fontScale }]}>
                        {card.title}
                      </Text>
                      <Text style={[styles.navSub, { color: theme.textSecondary, fontSize: 12 * fontScale }]}>
                        {card.sub}
                      </Text>
                    </View>
                    <ChevronRight size={18} color="#94A3B8" />
                  </View>
                </Card>
              );
            })}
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
  govBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: BorderRadius.full,
  },
  govBadgeText: {
    fontSize: 11,
    color: '#15803D',
    fontWeight: '700',
  },
  scrollContent: {
    padding: Spacing.md,
    paddingBottom: Spacing.xl * 2,
  },
  banner: {
    flexDirection: 'row',
    gap: Spacing.sm,
    backgroundColor: '#F0FDFA',
    borderWidth: 1,
    borderColor: '#99F6E4',
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  bannerTextCol: {
    flex: 1,
  },
  bannerTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0F766E',
    marginBottom: 2,
  },
  bannerSub: {
    fontSize: 11,
    color: '#134E4A',
    lineHeight: 16,
  },
  loadingContainer: {
    paddingVertical: Spacing.xl * 2,
    alignItems: 'center',
  },
  loadingText: {
    marginTop: Spacing.sm,
    fontSize: 14,
  },
  sectionHeading: {
    fontWeight: '700',
    marginBottom: Spacing.sm,
  },
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  kpiCard: {
    width: '31%',
    flexGrow: 1,
    padding: Spacing.sm + 2,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    alignItems: 'center',
  },
  kpiValue: {
    fontSize: 18,
    fontWeight: '800',
    color: '#2457A6',
    marginTop: 4,
  },
  kpiLabel: {
    fontSize: 10,
    color: '#64748B',
    marginTop: 2,
    textAlign: 'center',
    fontWeight: '500',
  },
  navCard: {
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  navCardRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.sm,
  },
  navTextCol: {
    flex: 1,
  },
  navTitle: {
    fontWeight: '700',
    marginBottom: 2,
  },
  navSub: {
    lineHeight: 16,
  },
});
