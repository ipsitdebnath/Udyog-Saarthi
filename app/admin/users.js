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
  Search,
  Users,
  ShieldCheck,
  UserCheck,
  UserX,
  Edit2,
  X,
  Mail,
  Phone,
} from 'lucide-react-native';
import { Colors, Spacing, BorderRadius } from '../../src/constants/Colors';
import { useAccessibility } from '../../src/context/AccessibilityContext';
import adminService from '../../src/services/adminService';
import Card from '../../src/components/common/Card';

const ROLE_TABS = [
  { id: 'all', label: 'All Users' },
  { id: 'candidate', label: 'Candidates' },
  { id: 'job_coach', label: 'Coaches' },
  { id: 'parent_guardian', label: 'Parents' },
  { id: 'administrator', label: 'Admins' },
];

export default function AdminUserManagementScreen() {
  const router = useRouter();
  const { highContrast, fontScale } = useAccessibility();
  const theme = highContrast ? Colors.highContrast : Colors.light;

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [users, setUsers] = useState([]);
  const [selectedRole, setSelectedRole] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Role update modal
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [updating, setUpdating] = useState(false);

  const loadUsers = useCallback(async () => {
    try {
      const params = {};
      if (selectedRole !== 'all') params.role = selectedRole;
      if (searchQuery.trim()) params.search = searchQuery.trim();

      const res = await adminService.getUsers(params);
      if (res.success && res.data) {
        setUsers(res.data);
      }
    } catch (err) {
      console.warn('Error loading users:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [selectedRole, searchQuery]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const onRefresh = () => {
    setRefreshing(true);
    loadUsers();
  };

  const handleToggleStatus = (u) => {
    const newStatus = !u.is_active;
    Alert.alert(
      newStatus ? 'Activate User' : 'Deactivate User',
      `Are you sure you want to ${newStatus ? 'activate' : 'deactivate'} account for ${u.full_name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: newStatus ? 'Activate' : 'Deactivate',
          style: newStatus ? 'default' : 'destructive',
          onPress: async () => {
            const res = await adminService.updateUserStatus(u.id, newStatus);
            if (res.success) {
              loadUsers();
            } else {
              Alert.alert('Error', res.error || 'Failed to update status');
            }
          },
        },
      ]
    );
  };

  const handleUpdateRole = async (newRole) => {
    if (!selectedUser) return;
    setUpdating(true);
    try {
      const res = await adminService.updateUserRole(selectedUser.id, newRole);
      if (res.success) {
        setModalVisible(false);
        loadUsers();
      } else {
        Alert.alert('Error', res.error || 'Failed to update role');
      }
    } catch (err) {
      Alert.alert('Error', err.message || 'Something went wrong');
    } finally {
      setUpdating(false);
    }
  };

  const getRoleBadge = (role) => {
    switch (role) {
      case 'administrator':
        return { label: 'Admin', bg: '#DCFCE7', text: '#15803D' };
      case 'job_coach':
        return { label: 'Job Coach', bg: '#FEF3C7', text: '#B45309' };
      case 'parent_guardian':
      case 'parent':
        return { label: 'Parent / Guardian', bg: '#F3E8FF', text: '#7E22CE' };
      default:
        return { label: 'Candidate', bg: '#EFF6FF', text: '#1D4ED8' };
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
            User Governance
          </Text>
          <Text style={[styles.headerSubtitle, { color: theme.textSecondary, fontSize: 12 * fontScale }]}>
            Roles, Access Control & Status
          </Text>
        </View>
      </View>

      {/* Search Input */}
      <View style={styles.searchBarContainer}>
        <Search size={18} color="#94A3B8" />
        <TextInput
          style={[styles.searchInput, { color: theme.text }]}
          placeholder="Search by candidate or coach name/email..."
          placeholderTextColor="#94A3B8"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {/* Role Filter Tabs */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.tabsRow}
      >
        {ROLE_TABS.map((tab) => {
          const isSelected = selectedRole === tab.id;
          return (
            <TouchableOpacity
              key={tab.id}
              style={[
                styles.tabBtn,
                {
                  backgroundColor: isSelected ? '#2457A6' : '#FFFFFF',
                  borderColor: isSelected ? '#2457A6' : '#CBD5E1',
                },
              ]}
              onPress={() => setSelectedRole(tab.id)}
              accessibilityRole="tab"
              accessibilityState={{ selected: isSelected }}
            >
              <Text
                style={[
                  styles.tabBtnText,
                  { color: isSelected ? '#FFFFFF' : '#334155' },
                ]}
              >
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Users List */}
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#2457A6']} />}
      >
        <Text style={[styles.countHeading, { color: theme.textSecondary }]}>
          Showing {users.length} registered accounts
        </Text>

        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#2457A6" />
          </View>
        ) : users.length === 0 ? (
          <Card style={styles.emptyCard} highContrast={highContrast}>
            <Users size={32} color="#94A3B8" />
            <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
              No accounts match the selected criteria.
            </Text>
          </Card>
        ) : (
          users.map((u) => {
            const roleBadge = getRoleBadge(u.role);
            return (
              <Card key={u.id} style={styles.userCard} highContrast={highContrast}>
                <View style={styles.cardHeaderRow}>
                  <View style={styles.nameCol}>
                    <Text style={[styles.userName, { color: theme.text, fontSize: 15 * fontScale }]}>
                      {u.full_name}
                    </Text>
                    <View style={styles.badgeRow}>
                      <View style={[styles.roleBadge, { backgroundColor: roleBadge.bg }]}>
                        <Text style={[styles.roleBadgeText, { color: roleBadge.text }]}>
                          {roleBadge.label}
                        </Text>
                      </View>
                      <View
                        style={[
                          styles.statusBadge,
                          { backgroundColor: u.is_active ? '#DCFCE7' : '#FEE2E2' },
                        ]}
                      >
                        <Text
                          style={[
                            styles.statusBadgeText,
                            { color: u.is_active ? '#15803D' : '#DC2626' },
                          ]}
                        >
                          {u.is_active ? 'Active' : 'Inactive'}
                        </Text>
                      </View>
                    </View>
                  </View>
                </View>

                <View style={styles.metaRow}>
                  <Mail size={13} color="#64748B" />
                  <Text style={[styles.metaText, { color: theme.textSecondary }]}>{u.email}</Text>
                </View>

                {u.phone && (
                  <View style={styles.metaRow}>
                    <Phone size={13} color="#64748B" />
                    <Text style={[styles.metaText, { color: theme.textSecondary }]}>{u.phone}</Text>
                  </View>
                )}

                <View style={styles.cardActionsRow}>
                  <TouchableOpacity
                    style={[styles.actionBtn, styles.roleBtn]}
                    onPress={() => {
                      setSelectedUser(u);
                      setModalVisible(true);
                    }}
                    accessibilityRole="button"
                    accessibilityLabel={`Change role for ${u.full_name}`}
                  >
                    <Edit2 size={13} color="#2457A6" />
                    <Text style={styles.roleBtnText}>Change Role</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.actionBtn,
                      u.is_active ? styles.deactivateBtn : styles.activateBtn,
                    ]}
                    onPress={() => handleToggleStatus(u)}
                    accessibilityRole="button"
                    accessibilityLabel={`${u.is_active ? 'Deactivate' : 'Activate'} ${u.full_name}`}
                  >
                    {u.is_active ? (
                      <UserX size={13} color="#DC2626" />
                    ) : (
                      <UserCheck size={13} color="#15803D" />
                    )}
                    <Text
                      style={[
                        styles.statusBtnText,
                        { color: u.is_active ? '#DC2626' : '#15803D' },
                      ]}
                    >
                      {u.is_active ? 'Deactivate' : 'Activate'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </Card>
            );
          })
        )}
      </ScrollView>

      {/* Role Change Modal */}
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
                Change Role for {selectedUser?.full_name}
              </Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <X size={20} color={theme.text} />
              </TouchableOpacity>
            </View>

            <Text style={[styles.modalSub, { color: theme.textSecondary }]}>
              Current role: {selectedUser?.role}. Select new administrative role:
            </Text>

            {['candidate', 'job_coach', 'parent_guardian', 'administrator'].map((r) => {
              const isCur = selectedUser?.role === r;
              return (
                <TouchableOpacity
                  key={r}
                  style={[
                    styles.roleOption,
                    {
                      borderColor: isCur ? '#2457A6' : '#E2E8F0',
                      backgroundColor: isCur ? '#EFF6FF' : '#FFFFFF',
                    },
                  ]}
                  onPress={() => handleUpdateRole(r)}
                  disabled={updating}
                >
                  <Text
                    style={[
                      styles.roleOptionText,
                      { color: isCur ? '#1E40AF' : '#1E293B', fontWeight: isCur ? '700' : '500' },
                    ]}
                  >
                    {r === 'candidate'
                      ? 'Candidate (Job Seeker)'
                      : r === 'job_coach'
                      ? 'Job Coach / Vocational Mentor'
                      : r === 'parent_guardian'
                      ? 'Parent / Guardian'
                      : 'Administrator (DEPwD)'}
                  </Text>
                </TouchableOpacity>
              );
            })}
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
  searchBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: BorderRadius.md,
    marginHorizontal: Spacing.md,
    marginTop: Spacing.sm,
    paddingHorizontal: Spacing.sm,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 10,
    fontSize: 14,
  },
  tabsRow: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    gap: 8,
  },
  tabBtn: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
  },
  tabBtnText: {
    fontSize: 12,
    fontWeight: '600',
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
  userCard: {
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 6,
  },
  nameCol: {
    flex: 1,
  },
  userName: {
    fontWeight: '700',
    marginBottom: 4,
  },
  badgeRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 4,
  },
  roleBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: BorderRadius.xs,
  },
  roleBadgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  statusBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: BorderRadius.xs,
  },
  statusBadgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  metaText: {
    fontSize: 12,
  },
  cardActionsRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.sm,
    paddingTop: Spacing.xs,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    gap: 4,
  },
  roleBtn: {
    backgroundColor: '#EFF6FF',
    borderColor: '#BFDBFE',
  },
  roleBtnText: {
    color: '#2457A6',
    fontWeight: '600',
    fontSize: 12,
  },
  deactivateBtn: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
  },
  activateBtn: {
    backgroundColor: '#F0FDF4',
    borderColor: '#BBF7D0',
  },
  statusBtnText: {
    fontWeight: '600',
    fontSize: 12,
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
    marginBottom: Spacing.sm,
  },
  modalTitle: {
    fontWeight: '700',
  },
  modalSub: {
    fontSize: 13,
    marginBottom: Spacing.md,
  },
  roleOption: {
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    marginBottom: Spacing.xs,
  },
  roleOptionText: {
    fontSize: 14,
  },
});
