import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  UserCheck,
  AlertCircle,
  Calendar,
  MessageSquare,
  ShieldCheck,
  XCircle,
} from 'lucide-react-native';
import { Colors, Spacing, BorderRadius } from '../../src/constants/Colors';
import { useAccessibility } from '../../src/context/AccessibilityContext';
import coachingService from '../../src/services/coachingService';
import Card from '../../src/components/common/Card';

export default function CoachingRequestDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { highContrast, fontScale } = useAccessibility();
  const theme = highContrast ? Colors.highContrast : Colors.light;

  const [loading, setLoading] = useState(true);
  const [request, setRequest] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const loadDetail = useCallback(async () => {
    try {
      const res = await coachingService.getCoachingRequestById(id);
      if (res.success && res.data) {
        setRequest(res.data);
      } else {
        Alert.alert('Not Found', 'Coaching request details could not be found.');
      }
    } catch (err) {
      console.warn('Error fetching request detail:', err);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadDetail();
  }, [loadDetail]);

  const handleCancelRequest = () => {
    Alert.alert(
      'Cancel Request',
      'Are you sure you want to cancel this assistance request?',
      [
        { text: 'Keep Active', style: 'cancel' },
        {
          text: 'Yes, Cancel',
          style: 'destructive',
          onPress: async () => {
            setCancelling(true);
            try {
              const res = await coachingService.updateCoachingRequest(id, { status: 'cancelled' });
              if (res.success) {
                Alert.alert('Request Cancelled', 'This assistance request has been marked as cancelled.');
                loadDetail();
              } else {
                Alert.alert('Error', res.error || 'Failed to cancel request');
              }
            } catch (err) {
              Alert.alert('Error', err.message || 'Error occurred');
            } finally {
              setCancelling(false);
            }
          },
        },
      ]
    );
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'completed':
        return { label: 'Completed', bg: '#DCFCE7', text: '#15803D', icon: CheckCircle2 };
      case 'in_progress':
        return { label: 'In Progress', bg: '#EDE9FE', text: '#6D28D9', icon: Clock };
      case 'assigned':
        return { label: 'Assigned to Coach', bg: '#E0F2FE', text: '#0369A1', icon: UserCheck };
      case 'cancelled':
        return { label: 'Cancelled', bg: '#FEE2E2', text: '#DC2626', icon: XCircle };
      default:
        return { label: 'Pending Review', bg: '#FEF3C7', text: '#B45309', icon: AlertCircle };
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#2457A6" />
        </View>
      </SafeAreaView>
    );
  }

  if (!request) {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <ArrowLeft size={22} color={theme.text} />
          </TouchableOpacity>
        </View>
        <View style={styles.notFoundContainer}>
          <Text style={[styles.notFoundText, { color: theme.textSecondary }]}>
            Coaching request not found.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  const badge = getStatusBadge(request.status);
  const BadgeIcon = badge.icon;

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
            Request Details
          </Text>
          <Text style={[styles.headerSubtitle, { color: theme.textSecondary, fontSize: 12 * fontScale }]}>
            ID: {request.id}
          </Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Status Card */}
        <Card style={styles.card} highContrast={highContrast}>
          <View style={styles.statusRow}>
            <Text style={[styles.statusLabel, { color: theme.textSecondary }]}>Current Status:</Text>
            <View style={[styles.statusBadge, { backgroundColor: badge.bg }]}>
              <BadgeIcon size={14} color={badge.text} />
              <Text style={[styles.statusBadgeText, { color: badge.text }]}>{badge.label}</Text>
            </View>
          </View>
          <Text style={[styles.dateText, { color: theme.textSecondary }]}>
            Submitted on:{' '}
            {new Date(request.created_at).toLocaleDateString('en-IN', {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            })}
          </Text>
        </Card>

        {/* Coach Response / Assignment */}
        {request.coach_response ? (
          <Card style={[styles.card, styles.coachResponseCard]} highContrast={highContrast}>
            <View style={styles.coachResponseHeader}>
              <ShieldCheck size={18} color="#0369A1" />
              <Text style={styles.coachResponseTitle}>Job Coach Feedback</Text>
            </View>
            <Text style={styles.coachResponseText}>{request.coach_response}</Text>
          </Card>
        ) : null}

        {/* Assistance Areas */}
        <Card style={styles.card} highContrast={highContrast}>
          <Text style={[styles.cardTitle, { color: theme.text, fontSize: 15 * fontScale }]}>
            Areas of Assistance Requested:
          </Text>
          <View style={styles.chipsContainer}>
            {(request.assistance_types || []).map((type, i) => (
              <View key={i} style={styles.chip}>
                <Text style={styles.chipText}>{type}</Text>
              </View>
            ))}
          </View>
        </Card>

        {/* Details & Communication Preference */}
        <Card style={styles.card} highContrast={highContrast}>
          <Text style={[styles.cardTitle, { color: theme.text, fontSize: 15 * fontScale }]}>
            Communication & Preferences:
          </Text>
          <View style={styles.detailRow}>
            <Text style={[styles.detailKey, { color: theme.textSecondary }]}>Preferred Mode:</Text>
            <Text style={[styles.detailVal, { color: theme.text }]}>
              {request.communication_preference?.replace(/_/g, ' ')}
            </Text>
          </View>

          {request.preferred_date ? (
            <View style={styles.detailRow}>
              <Text style={[styles.detailKey, { color: theme.textSecondary }]}>Preferred Date:</Text>
              <Text style={[styles.detailVal, { color: theme.text }]}>{request.preferred_date}</Text>
            </View>
          ) : null}

          {request.preferred_time ? (
            <View style={styles.detailRow}>
              <Text style={[styles.detailKey, { color: theme.textSecondary }]}>Preferred Time:</Text>
              <Text style={[styles.detailVal, { color: theme.text }]}>{request.preferred_time}</Text>
            </View>
          ) : null}

          {request.notes ? (
            <View style={styles.notesBox}>
              <Text style={[styles.detailKey, { color: theme.textSecondary }]}>Candidate Notes:</Text>
              <Text style={[styles.notesText, { color: theme.text, fontSize: 13 * fontScale }]}>
                {request.notes}
              </Text>
            </View>
          ) : null}
        </Card>

        {/* Cancel Action if pending */}
        {request.status === 'pending' || request.status === 'assigned' ? (
          <TouchableOpacity
            style={styles.cancelBtn}
            onPress={handleCancelRequest}
            disabled={cancelling}
            accessibilityRole="button"
            accessibilityLabel="Cancel this request"
          >
            {cancelling ? (
              <ActivityIndicator color="#DC2626" />
            ) : (
              <Text style={styles.cancelBtnText}>Cancel This Request</Text>
            )}
          </TouchableOpacity>
        ) : null}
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
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notFoundContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notFoundText: {
    fontSize: 14,
  },
  card: {
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  statusLabel: {
    fontSize: 13,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
  },
  statusBadgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  dateText: {
    fontSize: 12,
    marginTop: 4,
  },
  coachResponseCard: {
    backgroundColor: '#F0F9FF',
    borderColor: '#BAE6FD',
  },
  coachResponseHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  coachResponseTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0369A1',
  },
  coachResponseText: {
    fontSize: 13,
    color: '#0C4A6E',
    lineHeight: 18,
  },
  cardTitle: {
    fontWeight: '700',
    marginBottom: Spacing.sm,
  },
  chipsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    backgroundColor: '#EFF6FF',
    borderColor: '#BFDBFE',
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: BorderRadius.md,
  },
  chipText: {
    color: '#1E40AF',
    fontSize: 12,
    fontWeight: '500',
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  detailKey: {
    fontSize: 13,
  },
  detailVal: {
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  notesBox: {
    marginTop: Spacing.sm,
  },
  notesText: {
    marginTop: 4,
    lineHeight: 18,
  },
  cancelBtn: {
    paddingVertical: 12,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: '#FECACA',
    backgroundColor: '#FEF2F2',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing.sm,
  },
  cancelBtnText: {
    color: '#DC2626',
    fontWeight: '600',
    fontSize: 13,
  },
});
