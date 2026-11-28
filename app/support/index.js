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
import * as Speech from 'expo-speech';
import {
  ArrowLeft,
  ShieldCheck,
  PlusCircle,
  Clock,
  CheckCircle2,
  AlertCircle,
  Building,
  Monitor,
  Volume2,
  VolumeX,
  ChevronRight,
  Sparkles,
} from 'lucide-react-native';
import { Colors, Spacing, BorderRadius } from '../../src/constants/Colors';
import { useAccessibility } from '../../src/context/AccessibilityContext';
import supportService from '../../src/services/supportService';
import Card from '../../src/components/common/Card';

const CATEGORIES = [
  'All',
  'Assistive Technology',
  'Physical Accessibility',
  'Communication Support',
  'Travel & Transit',
  'Flexible Schedule',
];

export default function WorkplaceSupportHubScreen() {
  const router = useRouter();
  const { highContrast, fontScale } = useAccessibility();
  const theme = highContrast ? Colors.highContrast : Colors.light;

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [requests, setRequests] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [speaking, setSpeaking] = useState(false);

  const loadRequests = useCallback(async () => {
    try {
      const res = await supportService.getSupportRequests();
      if (res.success && res.data) {
        setRequests(res.data);
      }
    } catch (err) {
      console.warn('Error loading support requests:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadRequests();
    return () => {
      Speech.stop();
    };
  }, [loadRequests]);

  const onRefresh = () => {
    setRefreshing(true);
    loadRequests();
  };

  const handleToggleSpeech = () => {
    if (speaking) {
      Speech.stop();
      setSpeaking(false);
    } else {
      const intro = `Workplace Support and Reasonable Accommodations. Under Section 20 of the Rights of Persons with Disabilities Act 2016, government and private employers are mandated to provide reasonable workplace accommodations including assistive technologies, physical access, and flexible schedules. You have ${requests.length} accommodation requests logged.`;
      setSpeaking(true);
      Speech.speak(intro, {
        language: 'en-IN',
        rate: 0.9,
        onDone: () => setSpeaking(false),
        onError: () => setSpeaking(false),
      });
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'approved':
      case 'resolved':
        return { label: 'Approved', bg: '#DCFCE7', text: '#15803D', icon: CheckCircle2 };
      case 'in_progress':
        return { label: 'In Progress', bg: '#EDE9FE', text: '#6D28D9', icon: Clock };
      case 'under_review':
        return { label: 'Under Review', bg: '#E0F2FE', text: '#0369A1', icon: Clock };
      case 'rejected':
        return { label: 'Rejected', bg: '#FEE2E2', text: '#DC2626', icon: AlertCircle };
      default:
        return { label: 'Submitted', bg: '#FEF3C7', text: '#B45309', icon: Clock };
    }
  };

  const filteredRequests = requests.filter((r) => {
    if (selectedCategory === 'All') return true;
    return r.category === selectedCategory;
  });

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]}>
      {/* Top Header */}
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
            Workplace Accommodations
          </Text>
          <Text style={[styles.headerSubtitle, { color: theme.textSecondary, fontSize: 12 * fontScale }]}>
            Section 20 • Rights of Persons with Disabilities Act
          </Text>
        </View>
        <TouchableOpacity
          style={[styles.speechBtn, speaking && styles.speechBtnActive]}
          onPress={handleToggleSpeech}
          accessibilityRole="button"
          accessibilityLabel={speaking ? 'Stop speech' : 'Read legal accommodations guide aloud'}
        >
          {speaking ? <VolumeX size={20} color="#FFFFFF" /> : <Volume2 size={20} color="#2457A6" />}
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#2457A6']} />}
      >
        {/* Legal Rights Banner */}
        <View style={styles.legalBanner}>
          <ShieldCheck size={24} color="#0D9488" />
          <View style={styles.legalBannerTextWrap}>
            <Text style={styles.legalBannerTitle}>Your Right to Reasonable Accommodation</Text>
            <Text style={styles.legalBannerDesc}>
              Under Section 20 of the RPwD Act 2016, no government or private establishment shall discriminate against any person with disability in any matter relating to employment, including appropriate barrier-free environment and necessary assistive support.
            </Text>
          </View>
        </View>

        {/* Action Button */}
        <TouchableOpacity
          style={styles.requestButton}
          onPress={() => router.push('/support/request')}
          accessibilityRole="button"
          accessibilityLabel="Request Workplace Accommodation"
        >
          <PlusCircle size={20} color="#FFFFFF" />
          <Text style={styles.requestButtonText}>Request Workplace Accommodation</Text>
        </TouchableOpacity>

        {/* Category Filter Chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
        >
          {CATEGORIES.map((cat) => {
            const isSelected = selectedCategory === cat;
            return (
              <TouchableOpacity
                key={cat}
                style={[
                  styles.filterChip,
                  {
                    backgroundColor: isSelected ? '#2457A6' : '#FFFFFF',
                    borderColor: isSelected ? '#2457A6' : '#CBD5E1',
                  },
                ]}
                onPress={() => setSelectedCategory(cat)}
                accessibilityRole="button"
                accessibilityLabel={`Filter by ${cat}`}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    { color: isSelected ? '#FFFFFF' : '#334155' },
                  ]}
                >
                  {cat}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Accommodations List */}
        <Text style={[styles.sectionHeading, { color: theme.text, fontSize: 16 * fontScale }]}>
          Your Requests ({filteredRequests.length})
        </Text>

        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#2457A6" />
            <Text style={[styles.loadingText, { color: theme.textSecondary }]}>
              Loading accommodation requests...
            </Text>
          </View>
        ) : filteredRequests.length === 0 ? (
          <Card style={styles.emptyCard} highContrast={highContrast}>
            <Monitor size={32} color="#94A3B8" />
            <Text style={[styles.emptyTitle, { color: theme.text }]}>No Accommodations Logged</Text>
            <Text style={[styles.emptySub, { color: theme.textSecondary }]}>
              {selectedCategory === 'All'
                ? 'You have not submitted any accommodation requests yet. Tap above to request assistive software, ergonomic facilities, or schedule flexibility.'
                : `No requests in category "${selectedCategory}".`}
            </Text>
          </Card>
        ) : (
          filteredRequests.map((item) => {
            const badge = getStatusBadge(item.status);
            const BadgeIcon = badge.icon;
            return (
              <Card
                key={item.id}
                style={styles.requestCard}
                onPress={() => router.push(`/support/${item.id}`)}
                highContrast={highContrast}
                accessibilityLabel={`${item.title}. Status: ${badge.label}. Employer: ${item.employer_name}`}
              >
                <View style={styles.cardHeader}>
                  <View style={styles.categoryBadge}>
                    <Text style={styles.categoryBadgeText}>{item.category}</Text>
                  </View>
                  <View style={[styles.statusBadge, { backgroundColor: badge.bg }]}>
                    <BadgeIcon size={12} color={badge.text} />
                    <Text style={[styles.statusBadgeText, { color: badge.text }]}>
                      {badge.label}
                    </Text>
                  </View>
                </View>

                <Text style={[styles.cardTitle, { color: theme.text, fontSize: 15 * fontScale }]}>
                  {item.title}
                </Text>

                <View style={styles.employerRow}>
                  <Building size={14} color="#64748B" />
                  <Text style={[styles.employerText, { color: theme.textSecondary }]} numberOfLines={1}>
                    {item.employer_name}
                  </Text>
                </View>

                <Text
                  style={[styles.cardDescription, { color: theme.textSecondary, fontSize: 13 * fontScale }]}
                  numberOfLines={2}
                >
                  {item.description}
                </Text>

                {item.resolution_notes ? (
                  <View style={styles.resolutionBox}>
                    <Sparkles size={14} color="#15803D" />
                    <Text style={styles.resolutionText} numberOfLines={2}>
                      Resolution: {item.resolution_notes}
                    </Text>
                  </View>
                ) : null}

                <View style={styles.cardFooter}>
                  <Text style={styles.footerDate}>
                    Logged on {new Date(item.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </Text>
                  <View style={styles.viewLink}>
                    <Text style={styles.viewLinkText}>Details</Text>
                    <ChevronRight size={14} color="#2457A6" />
                  </View>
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
  legalBanner: {
    flexDirection: 'row',
    gap: Spacing.sm,
    backgroundColor: '#F0FDFA',
    borderWidth: 1,
    borderColor: '#99F6E4',
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  legalBannerTextWrap: {
    flex: 1,
  },
  legalBannerTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F766E',
    marginBottom: 4,
  },
  legalBannerDesc: {
    fontSize: 12,
    color: '#134E4A',
    lineHeight: 18,
  },
  requestButton: {
    backgroundColor: '#2457A6',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: BorderRadius.md,
    gap: 8,
    marginBottom: Spacing.md,
  },
  requestButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 15,
  },
  filterRow: {
    gap: 8,
    paddingBottom: Spacing.sm,
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
  },
  filterChipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  sectionHeading: {
    fontWeight: '700',
    marginTop: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  loadingContainer: {
    paddingVertical: Spacing.xl * 2,
    alignItems: 'center',
  },
  loadingText: {
    marginTop: Spacing.sm,
    fontSize: 14,
  },
  emptyCard: {
    padding: Spacing.xl,
    alignItems: 'center',
  },
  emptyTitle: {
    fontWeight: '700',
    fontSize: 16,
    marginTop: Spacing.sm,
  },
  emptySub: {
    fontSize: 13,
    textAlign: 'center',
    marginTop: 4,
    lineHeight: 18,
  },
  requestCard: {
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  categoryBadge: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: BorderRadius.sm,
  },
  categoryBadgeText: {
    fontSize: 11,
    color: '#475569',
    fontWeight: '600',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: BorderRadius.full,
  },
  statusBadgeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  cardTitle: {
    fontWeight: '700',
    marginBottom: 4,
  },
  employerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 6,
  },
  employerText: {
    fontSize: 12,
  },
  cardDescription: {
    lineHeight: 18,
    marginBottom: Spacing.xs,
  },
  resolutionBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F0FDF4',
    borderLeftWidth: 3,
    borderLeftColor: '#16A34A',
    padding: Spacing.xs + 2,
    borderRadius: BorderRadius.xs,
    marginTop: 4,
    marginBottom: 6,
  },
  resolutionText: {
    fontSize: 12,
    color: '#166534',
    flex: 1,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Spacing.xs,
    paddingTop: Spacing.xs,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  footerDate: {
    fontSize: 11,
    color: '#94A3B8',
  },
  viewLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  viewLinkText: {
    fontSize: 12,
    color: '#2457A6',
    fontWeight: '600',
  },
});
