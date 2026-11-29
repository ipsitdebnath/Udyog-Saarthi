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
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  ArrowLeft,
  Award,
  Users,
  CheckCircle2,
  Clock,
  UserCheck,
  Building,
  Phone,
  Mail,
  X,
  UserPlus,
} from 'lucide-react-native';
import { Colors, Spacing, BorderRadius } from '../../src/constants/Colors';
import { useAccessibility } from '../../src/context/AccessibilityContext';
import adminService from '../../src/services/adminService';
import Card from '../../src/components/common/Card';

export default function AdminCoachesScreen() {
  const router = useRouter();
  const { highContrast, fontScale } = useAccessibility();
  const theme = highContrast ? Colors.highContrast : Colors.light;

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [coaches, setCoaches] = useState([]);
  const [candidates, setCandidates] = useState([]);

  // Assignment modal
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedCoach, setSelectedCoach] = useState(null);
  const [selectedCandidateId, setSelectedCandidateId] = useState('');
  const [assigning, setAssigning] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [coachRes, candRes] = await Promise.all([
        adminService.getCoaches(),
        adminService.getCandidates(),
      ]);

      if (coachRes.success && coachRes.data) {
        setCoaches(coachRes.data);
      }
      if (candRes.success && candRes.data) {
        setCandidates(candRes.data);
      }
    } catch (err) {
      console.warn('Error loading coaches data:', err);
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

  const handleOpenAssignModal = (coach) => {
    setSelectedCoach(coach);
    setSelectedCandidateId(candidates[0]?.id || '');
    setModalVisible(true);
  };

  const handleConfirmAssignment = async () => {
    if (!selectedCoach || !selectedCandidateId) return;

    setAssigning(true);
    try {
      const res = await adminService.assignCoach(selectedCandidateId, selectedCoach.id);
      if (res.success) {
        Alert.alert('Assignment Confirmed', res.message || 'Coach assigned successfully.');
        setModalVisible(false);
        loadData();
      } else {
        Alert.alert('Error', res.error || 'Failed to assign coach');
      }
    } catch (err) {
      Alert.alert('Error', err.message || 'Something went wrong');
    } finally {
      setAssigning(false);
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
            Coach Management
          </Text>
          <Text style={[styles.headerSubtitle, { color: theme.textSecondary, fontSize: 12 * fontScale }]}>
            Workload Distribution & Regional Assignments
          </Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#2457A6']} />}
      >
        <Text style={[styles.countHeading, { color: theme.textSecondary }]}>
          {coaches.length} certified job coaches available
        </Text>

        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#2457A6" />
          </View>
        ) : coaches.length === 0 ? (
          <Card style={styles.emptyCard} highContrast={highContrast}>
            <Award size={32} color="#94A3B8" />
            <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
              No certified job coaches registered yet.
            </Text>
          </Card>
        ) : (
          coaches.map((c) => (
            <Card key={c.id} style={styles.coachCard} highContrast={highContrast}>
              <View style={styles.cardHeaderRow}>
                <View style={styles.avatarBox}>
                  <Award size={24} color="#D97706" />
                </View>
                <View style={styles.coachInfo}>
                  <Text style={[styles.coachName, { color: theme.text, fontSize: 16 * fontScale }]}>
                    {c.full_name}
                  </Text>
                  <Text style={[styles.coachOrg, { color: theme.textSecondary, fontSize: 12 * fontScale }]}>
                    {c.organization}
                  </Text>
                </View>
              </View>

              {/* Workload Stats */}
              <View style={styles.workloadRow}>
                <View style={styles.workloadItem}>
                  <Users size={16} color="#2457A6" />
                  <Text style={styles.workloadNum}>{c.activeCandidatesCount}</Text>
                  <Text style={styles.workloadLabel}>Active Candidates</Text>
                </View>
                <View style={styles.workloadDivider} />
                <View style={styles.workloadItem}>
                  <CheckCircle2 size={16} color="#15803D" />
                  <Text style={[styles.workloadNum, { color: '#15803D' }]}>
                    {c.completedSessionsCount}
                  </Text>
                  <Text style={styles.workloadLabel}>Completed Sessions</Text>
                </View>
              </View>

              {/* Specializations */}
              <View style={styles.specSection}>
                <Text style={[styles.specHeader, { color: theme.textSecondary }]}>
                  Specialized Areas:
                </Text>
                <View style={styles.chipsWrap}>
                  {(c.specializations || []).map((s, i) => (
                    <View key={i} style={styles.specChip}>
                      <Text style={styles.specChipText}>{s}</Text>
                    </View>
                  ))}
                </View>
              </View>

              {/* Contact info */}
              <View style={styles.contactRow}>
                <Text style={[styles.langText, { color: theme.textSecondary }]}>
                  Languages: {(c.languages || []).join(', ')}
                </Text>
              </View>

              {/* Action Button */}
              <TouchableOpacity
                style={styles.assignBtn}
                onPress={() => handleOpenAssignModal(c)}
                accessibilityRole="button"
                accessibilityLabel={`Assign candidate to ${c.full_name}`}
              >
                <UserPlus size={16} color="#FFFFFF" />
                <Text style={styles.assignBtnText}>Assign / Reassign Candidate</Text>
              </TouchableOpacity>
            </Card>
          ))
        )}
      </ScrollView>

      {/* Assignment Modal */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { backgroundColor: theme.cardBackground }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: theme.text, fontSize: 16 * fontScale }]}>
                Assign Candidate to {selectedCoach?.full_name}
              </Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <X size={20} color={theme.text} />
              </TouchableOpacity>
            </View>

            <Text style={[styles.modalSub, { color: theme.textSecondary }]}>
              Select an active candidate to assign under {selectedCoach?.organization}:
            </Text>

            <ScrollView style={{ maxHeight: 250 }} showsVerticalScrollIndicator={false}>
              {candidates.map((cand) => {
                const isSelected = selectedCandidateId === cand.id;
                return (
                  <TouchableOpacity
                    key={cand.id}
                    style={[
                      styles.candidateOption,
                      {
                        borderColor: isSelected ? '#2457A6' : '#E2E8F0',
                        backgroundColor: isSelected ? '#EFF6FF' : '#FFFFFF',
                      },
                    ]}
                    onPress={() => setSelectedCandidateId(cand.id)}
                  >
                    <View style={styles.candidateOptionRow}>
                      <Text style={[styles.candidateName, { fontWeight: isSelected ? '700' : '500' }]}>
                        {cand.full_name}
                      </Text>
                      <Text style={styles.candidateCoach}>
                        Current: {cand.assignedCoachName || 'Unassigned'}
                      </Text>
                    </View>
                    <Text style={styles.candidateEdu}>{cand.education} • {cand.preferred_sector}</Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            <TouchableOpacity
              style={[styles.confirmBtn, assigning && styles.confirmBtnDisabled]}
              onPress={handleConfirmAssignment}
              disabled={assigning}
            >
              {assigning ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.confirmBtnText}>Confirm Assignment</Text>
              )}
            </TouchableOpacity>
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
  scrollContent: {
    padding: Spacing.md,
    paddingBottom: Spacing.xl * 2,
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
  coachCard: {
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  avatarBox: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FEF3C7',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.sm,
  },
  coachInfo: {
    flex: 1,
  },
  coachName: {
    fontWeight: '700',
  },
  coachOrg: {
    marginTop: 2,
  },
  workloadRow: {
    flexDirection: 'row',
    backgroundColor: '#F8FAFC',
    borderRadius: BorderRadius.md,
    paddingVertical: 10,
    paddingHorizontal: Spacing.md,
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  workloadItem: {
    flex: 1,
    alignItems: 'center',
  },
  workloadNum: {
    fontSize: 18,
    fontWeight: '800',
    color: '#2457A6',
    marginTop: 2,
  },
  workloadLabel: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 1,
  },
  workloadDivider: {
    width: 1,
    height: 30,
    backgroundColor: '#E2E8F0',
  },
  specSection: {
    marginBottom: 6,
  },
  specHeader: {
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 4,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  specChip: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: BorderRadius.xs,
  },
  specChipText: {
    fontSize: 11,
    color: '#1E40AF',
  },
  contactRow: {
    marginTop: 4,
    marginBottom: Spacing.sm,
  },
  langText: {
    fontSize: 11,
    fontStyle: 'italic',
  },
  assignBtn: {
    backgroundColor: '#2457A6',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: BorderRadius.md,
    gap: 6,
  },
  assignBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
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
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  modalTitle: {
    fontWeight: '700',
  },
  modalSub: {
    fontSize: 12,
    marginBottom: Spacing.sm,
  },
  candidateOption: {
    padding: Spacing.sm + 2,
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    marginBottom: 6,
  },
  candidateOptionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  candidateName: {
    fontSize: 14,
    color: '#1E293B',
  },
  candidateCoach: {
    fontSize: 11,
    color: '#64748B',
  },
  candidateEdu: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },
  confirmBtn: {
    backgroundColor: '#2457A6',
    paddingVertical: 12,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    marginTop: Spacing.md,
    marginBottom: Spacing.md,
  },
  confirmBtnDisabled: {
    opacity: 0.7,
  },
  confirmBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
});
