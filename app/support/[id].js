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
  AlertCircle,
  Building,
  ShieldCheck,
  FileText,
  XCircle,
  Sparkles,
} from 'lucide-react-native';
import { Colors, Spacing, BorderRadius } from '../../src/constants/Colors';
import { useAccessibility } from '../../src/context/AccessibilityContext';
import supportService from '../../src/services/supportService';
import Card from '../../src/components/common/Card';

export default function AccommodationDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { highContrast, fontScale } = useAccessibility();
  const theme = highContrast ? Colors.highContrast : Colors.light;

  const [loading, setLoading] = useState(true);
  const [request, setRequest] = useState(null);
  const [updating, setUpdating] = useState(false);

  const loadDetail = useCallback(async () => {
    try {
      const res = await supportService.getSupportRequestById(id);
      if (res.success && res.data) {
        setRequest(res.data);
      } else {
        Alert.alert('Not Found', 'Workplace accommodation details not found.');
      }
    } catch (err) {
      console.warn('Error loading support detail:', err);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadDetail();
  }, [loadDetail]);

  const handleWithdraw = () => {
    Alert.alert(
      'Withdraw Request',
      'Are you sure you want to withdraw this accommodation request?',
      [
        { text: 'Keep Active', style: 'cancel' },
        {
          text: 'Withdraw',
          style: 'destructive',
          onPress: async () => {
            setUpdating(true);
            try {
              const res = await supportService.updateSupportRequest(id, {
                status: 'rejected',
                resolutionNotes: 'Withdrawn by candidate.',
              });
              if (res.success) {
                Alert.alert('Withdrawn', 'Accommodation request has been withdrawn.');
                loadDetail();
              } else {
                Alert.alert('Error', res.error || 'Failed to withdraw');
              }
            } catch (err) {
              Alert.alert('Error', err.message || 'Error occurred');
            } finally {
              setUpdating(false);
            }
          },
        },
      ]
    );
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'approved':
      case 'resolved':
        return { label: 'Approved & Resolved', bg: '#DCFCE7', text: '#15803D', icon: CheckCircle2 };
      case 'in_progress':
        return { label: 'Action In Progress', bg: '#EDE9FE', text: '#6D28D9', icon: Clock };
      case 'under_review':
        return { label: 'Under Review', bg: '#E0F2FE', text: '#0369A1', icon: Clock };
      case 'rejected':
        return { label: 'Rejected / Withdrawn', bg: '#FEE2E2', text: '#DC2626', icon: AlertCircle };
      default:
        return { label: 'Submitted', bg: '#FEF3C7', text: '#B45309', icon: Clock };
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
            Accommodation request not found.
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
            Accommodation Details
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
            <Text style={[styles.statusLabel, { color: theme.textSecondary }]}>Request Status:</Text>
            <View style={[styles.statusBadge, { backgroundColor: badge.bg }]}>
              <BadgeIcon size={14} color={badge.text} />
              <Text style={[styles.statusBadgeText, { color: badge.text }]}>{badge.label}</Text>
            </View>
          </View>
          <Text style={[styles.requestTitle, { color: theme.text, fontSize: 17 * fontScale }]}>
            {request.title}
          </Text>
          <View style={styles.metaRow}>
            <Building size={14} color="#64748B" />
            <Text style={[styles.metaText, { color: theme.textSecondary }]}>
              {request.employer_name}
            </Text>
          </View>
          <Text style={[styles.dateText, { color: theme.textSecondary }]}>
            Submitted on{' '}
            {new Date(request.created_at).toLocaleDateString('en-IN', {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            })}
          </Text>
        </Card>

        {/* Resolution Notes if available */}
        {request.resolution_notes ? (
          <Card style={[styles.card, styles.resolutionCard]} highContrast={highContrast}>
            <View style={styles.resolutionHeader}>
              <Sparkles size={18} color="#15803D" />
              <Text style={styles.resolutionTitle}>Employer Resolution / IT Provision</Text>
            </View>
            <Text style={styles.resolutionText}>{request.resolution_notes}</Text>
          </Card>
        ) : null}

        {/* Accommodation Description */}
        <Card style={styles.card} highContrast={highContrast}>
          <Text style={[styles.cardHeading, { color: theme.text, fontSize: 15 * fontScale }]}>
            Accommodation Description:
          </Text>
          <View style={styles.categoryPill}>
            <Text style={styles.categoryPillText}>{request.category}</Text>
          </View>
          <Text style={[styles.descriptionText, { color: theme.text, fontSize: 14 * fontScale }]}>
            {request.description}
          </Text>
        </Card>

        {/* Legal Justification */}
        <Card style={styles.card} highContrast={highContrast}>
          <View style={styles.justificationHeader}>
            <ShieldCheck size={18} color="#0D9488" />
            <Text style={[styles.cardHeading, { color: theme.text, fontSize: 15 * fontScale, marginBottom: 0 }]}>
              Legal Justification
            </Text>
          </View>
          <Text style={[styles.justificationText, { color: theme.textSecondary, fontSize: 13 * fontScale }]}>
            {request.justification}
          </Text>
        </Card>

        {/* Actions */}
        {request.status === 'submitted' || request.status === 'under_review' ? (
          <TouchableOpacity
            style={styles.withdrawBtn}
            onPress={handleWithdraw}
            disabled={updating}
            accessibilityRole="button"
            accessibilityLabel="Withdraw accommodation request"
          >
            {updating ? (
              <ActivityIndicator color="#DC2626" />
            ) : (
              <Text style={styles.withdrawBtnText}>Withdraw Request</Text>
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
    marginBottom: Spacing.sm,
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
  requestTitle: {
    fontWeight: '700',
    marginBottom: 6,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  metaText: {
    fontSize: 13,
  },
  dateText: {
    fontSize: 12,
  },
  resolutionCard: {
    backgroundColor: '#F0FDF4',
    borderColor: '#BBF7D0',
  },
  resolutionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  resolutionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#15803D',
  },
  resolutionText: {
    fontSize: 13,
    color: '#14532D',
    lineHeight: 18,
  },
  cardHeading: {
    fontWeight: '700',
    marginBottom: Spacing.xs,
  },
  categoryPill: {
    backgroundColor: '#F1F5F9',
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: BorderRadius.sm,
    marginBottom: Spacing.sm,
  },
  categoryPillText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#475569',
  },
  descriptionText: {
    lineHeight: 20,
  },
  justificationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  justificationText: {
    lineHeight: 18,
  },
  withdrawBtn: {
    paddingVertical: 12,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: '#FECACA',
    backgroundColor: '#FEF2F2',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing.xs,
  },
  withdrawBtnText: {
    color: '#DC2626',
    fontWeight: '600',
    fontSize: 13,
  },
});
