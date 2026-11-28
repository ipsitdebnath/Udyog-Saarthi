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
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  Users,
  UserCheck,
  Calendar,
  Phone,
  Mail,
  PlusCircle,
  TrendingUp,
  Clock,
  CheckCircle2,
  AlertCircle,
  ChevronRight,
  ShieldCheck,
  ArrowLeft,
} from 'lucide-react-native';
import { Colors, Spacing, BorderRadius } from '../../src/constants/Colors';
import { useAccessibility } from '../../src/context/AccessibilityContext';
import coachingService from '../../src/services/coachingService';
import Card from '../../src/components/common/Card';

export default function JobCoachHubScreen() {
  const router = useRouter();
  const { highContrast, fontScale } = useAccessibility();
  const theme = highContrast ? Colors.highContrast : Colors.light;

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [assignedCoach, setAssignedCoach] = useState(null);
  const [requests, setRequests] = useState([]);

  const loadData = useCallback(async () => {
    try {
      const [coachRes, reqRes] = await Promise.all([
        coachingService.getAssignedCoach(),
        coachingService.getCoachingRequests(),
      ]);

      if (coachRes.success && coachRes.data) {
        setAssignedCoach(coachRes.data);
      }
      if (reqRes.success && reqRes.data) {
        setRequests(reqRes.data);
      }
    } catch (err) {
      console.warn('Error loading coaching hub data:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'completed':
        return { label: 'Completed', bg: '#DCFCE7', text: '#15803D', icon: CheckCircle2 };
      case 'in_progress':
        return { label: 'In Progress', bg: '#EDE9FE', text: '#6D28D9', icon: Clock };
      case 'assigned':
        return { label: 'Assigned', bg: '#E0F2FE', text: '#0369A1', icon: UserCheck };
      default:
        return { label: 'Pending Review', bg: '#FEF3C7', text: '#B45309', icon: AlertCircle };
    }
  };

  const handleCall = (phone) => {
    if (!phone) return;
    Linking.openURL(`tel:${phone.replace(/\s+/g, '')}`).catch(() => {
      Alert.alert('Unable to place call', `Please dial: ${phone}`);
    });
  };

  const handleEmail = (email) => {
    if (!email) return;
    Linking.openURL(`mailto:${email}`).catch(() => {
      Alert.alert('Unable to open mail client', `Please write to: ${email}`);
    });
  };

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
            Job Coach Connect
          </Text>
          <Text style={[styles.headerSubtitle, { color: theme.textSecondary, fontSize: 12 * fontScale }]}>
            Mentorship, Scribe Support & Travel Assistance
          </Text>
        </View>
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
              Loading Job Coach details...
            </Text>
          </View>
        ) : (
          <>
            {/* Assigned Job Coach Card */}
            <View style={styles.sectionHeader}>
              <Users size={20} color="#2457A6" />
              <Text style={[styles.sectionTitle, { color: theme.text, fontSize: 16 * fontScale }]}>
                Your Assigned Job Coach
              </Text>
            </View>

            {assignedCoach ? (
              <Card style={styles.coachCard} highContrast={highContrast}>
                <View style={styles.coachHeader}>
                  <View style={styles.avatarBox}>
                    <UserCheck size={28} color="#2457A6" />
                  </View>
                  <View style={styles.coachInfo}>
                    <View style={styles.nameRow}>
                      <Text style={[styles.coachName, { color: theme.text, fontSize: 16 * fontScale }]}>
                        {assignedCoach.coach_name}
                      </Text>
                      <View style={styles.activePill}>
                        <ShieldCheck size={12} color="#15803D" />
                        <Text style={styles.activePillText}>Verified</Text>
                      </View>
                    </View>
                    <Text style={[styles.coachOrg, { color: theme.textSecondary, fontSize: 12 * fontScale }]}>
                      {assignedCoach.coach_organization}
                    </Text>
                  </View>
                </View>

                {/* Specializations */}
                <View style={styles.specContainer}>
                  <Text style={[styles.specLabel, { color: theme.textSecondary }]}>Expertise & Support:</Text>
                  <View style={styles.chipsRow}>
                    {(assignedCoach.coach_specialization || []).map((spec, i) => (
                      <View key={i} style={styles.specChip}>
                        <Text style={styles.specChipText}>{spec}</Text>
                      </View>
                    ))}
                  </View>
                </View>

                {/* Supported Languages */}
                {assignedCoach.languages_supported && (
                  <Text style={[styles.langText, { color: theme.textSecondary, fontSize: 12 * fontScale }]}>
                    Languages: {assignedCoach.languages_supported.join(', ')}
                  </Text>
                )}

                {/* Quick Action Contact Buttons */}
                <View style={styles.contactActions}>
                  {assignedCoach.coach_phone && (
                    <TouchableOpacity
                      style={[styles.contactButton, styles.callButton]}
                      onPress={() => handleCall(assignedCoach.coach_phone)}
                      accessibilityRole="button"
                      accessibilityLabel={`Call ${assignedCoach.coach_name}`}
                    >
                      <Phone size={16} color="#FFFFFF" />
                      <Text style={styles.callButtonText}>Call Coach</Text>
                    </TouchableOpacity>
                  )}
                  {assignedCoach.coach_email && (
                    <TouchableOpacity
                      style={[styles.contactButton, styles.emailButton]}
                      onPress={() => handleEmail(assignedCoach.coach_email)}
                      accessibilityRole="button"
                      accessibilityLabel={`Email ${assignedCoach.coach_name}`}
                    >
                      <Mail size={16} color="#2457A6" />
                      <Text style={styles.emailButtonText}>Email</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </Card>
            ) : (
              <Card style={styles.emptyCoachCard} highContrast={highContrast}>
                <AlertCircle size={28} color="#D97706" />
                <Text style={[styles.emptyCoachTitle, { color: theme.text }]}>No Coach Assigned Yet</Text>
                <Text style={[styles.emptyCoachSub, { color: theme.textSecondary }]}>
                  Submit a request below and our regional vocational cell will connect you with a certified job coach.
                </Text>
              </Card>
            )}

            {/* Quick Hub Navigation Cards */}
            <View style={styles.quickNavRow}>
              <TouchableOpacity
                style={[styles.quickNavCard, { backgroundColor: '#EBF3FF', borderColor: '#BFDBFE' }]}
                onPress={() => router.push('/coaching/request')}
                accessibilityRole="button"
                accessibilityLabel="Request Coach or Assistance"
              >
                <PlusCircle size={24} color="#2457A6" />
                <Text style={styles.quickNavTitle}>Request Assistance</Text>
                <Text style={styles.quickNavSub}>Scribe, interview, or travel orientation</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.quickNavCard, { backgroundColor: '#F0FDF4', borderColor: '#BBF7D0' }]}
                onPress={() => router.push('/coaching/progress')}
                accessibilityRole="button"
                accessibilityLabel="View Coaching Progress"
              >
                <TrendingUp size={24} color="#16A34A" />
                <Text style={[styles.quickNavTitle, { color: '#16A34A' }]}>Track Progress</Text>
                <Text style={styles.quickNavSub}>Sessions, milestones & coach feedback</Text>
              </TouchableOpacity>
            </View>

            {/* Coaching Requests Section */}
            <View style={[styles.sectionHeader, { marginTop: Spacing.lg }]}>
              <Calendar size={20} color="#2457A6" />
              <Text style={[styles.sectionTitle, { color: theme.text, fontSize: 16 * fontScale }]}>
                Your Assistance Requests ({requests.length})
              </Text>
            </View>

            {requests.length === 0 ? (
              <Card style={styles.emptyRequestsCard} highContrast={highContrast}>
                <Text style={[styles.emptyRequestsText, { color: theme.textSecondary }]}>
                  You have not submitted any coaching requests yet.
                </Text>
                <TouchableOpacity
                  style={styles.newRequestBtn}
                  onPress={() => router.push('/coaching/request')}
                >
                  <Text style={styles.newRequestBtnText}>Submit First Request</Text>
                </TouchableOpacity>
              </Card>
            ) : (
              requests.map((item) => {
                const badge = getStatusBadge(item.status);
                const BadgeIcon = badge.icon;
                return (
                  <Card
                    key={item.id}
                    style={styles.requestCard}
                    onPress={() => router.push(`/coaching/${item.id}`)}
                    highContrast={highContrast}
                    accessibilityLabel={`Request ${item.id}: ${item.assistance_types?.join(', ')}. Status: ${badge.label}`}
                  >
                    <View style={styles.requestHeader}>
                      <View style={[styles.statusBadge, { backgroundColor: badge.bg }]}>
                        <BadgeIcon size={12} color={badge.text} />
                        <Text style={[styles.statusBadgeText, { color: badge.text }]}>
                          {badge.label}
                        </Text>
                      </View>
                      <Text style={[styles.requestDate, { color: theme.textSecondary }]}>
                        {new Date(item.created_at).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                        })}
                      </Text>
                    </View>

                    <Text style={[styles.requestTypes, { color: theme.text, fontSize: 14 * fontScale }]}>
                      {(item.assistance_types || []).join(' • ')}
                    </Text>

                    {item.notes ? (
                      <Text
                        style={[styles.requestNotes, { color: theme.textSecondary, fontSize: 12 * fontScale }]}
                        numberOfLines={2}
                      >
                        {item.notes}
                      </Text>
                    ) : null}

                    <View style={styles.requestFooter}>
                      <Text style={styles.prefText}>
                        Mode: {item.communication_preference?.replace(/_/g, ' ')}
                      </Text>
                      <View style={styles.viewDetailLink}>
                        <Text style={styles.viewDetailText}>View Details</Text>
                        <ChevronRight size={14} color="#2457A6" />
                      </View>
                    </View>
                  </Card>
                );
              })
            )}

            {/* Why Work with a Job Coach Info Box */}
            <View style={styles.infoBox}>
              <ShieldCheck size={20} color="#0D9488" />
              <View style={styles.infoTextContainer}>
                <Text style={styles.infoTitle}>About Udyog Saarthi Job Coaches</Text>
                <Text style={styles.infoDesc}>
                  Under the Rights of Persons with Disabilities Act 2016, certified job coaches guide candidates through examination accommodations (compensatory time, scribes), interview simulation, and accessible workplace integration.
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
  loadingContainer: {
    paddingVertical: Spacing.xl * 2,
    alignItems: 'center',
  },
  loadingText: {
    marginTop: Spacing.md,
    fontSize: 14,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginBottom: Spacing.sm,
  },
  sectionTitle: {
    fontWeight: '700',
  },
  coachCard: {
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  coachHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  avatarBox: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#EBF3FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.sm,
  },
  coachInfo: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  coachName: {
    fontWeight: '700',
  },
  activePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: BorderRadius.full,
  },
  activePillText: {
    fontSize: 11,
    color: '#15803D',
    fontWeight: '600',
  },
  coachOrg: {
    marginTop: 2,
  },
  specContainer: {
    marginTop: Spacing.xs,
    marginBottom: Spacing.xs,
  },
  specLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 4,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  specChip: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: BorderRadius.sm,
  },
  specChipText: {
    fontSize: 11,
    color: '#334155',
    fontWeight: '500',
  },
  langText: {
    marginTop: 4,
    fontStyle: 'italic',
  },
  contactActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.md,
  },
  contactButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: BorderRadius.md,
    gap: 6,
  },
  callButton: {
    backgroundColor: '#2457A6',
  },
  callButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 13,
  },
  emailButton: {
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  emailButtonText: {
    color: '#2457A6',
    fontWeight: '600',
    fontSize: 13,
  },
  emptyCoachCard: {
    padding: Spacing.lg,
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  emptyCoachTitle: {
    fontWeight: '700',
    fontSize: 15,
    marginTop: Spacing.xs,
  },
  emptyCoachSub: {
    fontSize: 13,
    textAlign: 'center',
    marginTop: 4,
  },
  quickNavRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  quickNavCard: {
    flex: 1,
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
  },
  quickNavTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#2457A6',
    marginTop: Spacing.xs,
  },
  quickNavSub: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },
  emptyRequestsCard: {
    padding: Spacing.lg,
    alignItems: 'center',
  },
  emptyRequestsText: {
    fontSize: 13,
    textAlign: 'center',
  },
  newRequestBtn: {
    marginTop: Spacing.sm,
    backgroundColor: '#2457A6',
    paddingHorizontal: Spacing.md,
    paddingVertical: 8,
    borderRadius: BorderRadius.md,
  },
  newRequestBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
  requestCard: {
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  requestHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xs,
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
  requestDate: {
    fontSize: 11,
  },
  requestTypes: {
    fontWeight: '600',
    marginBottom: 4,
  },
  requestNotes: {
    lineHeight: 18,
    marginBottom: Spacing.xs,
  },
  requestFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Spacing.xs,
    paddingTop: Spacing.xs,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  prefText: {
    fontSize: 11,
    color: '#64748B',
    textTransform: 'capitalize',
  },
  viewDetailLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  viewDetailText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#2457A6',
  },
  infoBox: {
    flexDirection: 'row',
    gap: Spacing.sm,
    backgroundColor: '#F0FDFA',
    borderWidth: 1,
    borderColor: '#CCFBF1',
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginTop: Spacing.lg,
  },
  infoTextContainer: {
    flex: 1,
  },
  infoTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F766E',
    marginBottom: 4,
  },
  infoDesc: {
    fontSize: 12,
    color: '#115E59',
    lineHeight: 18,
  },
});
