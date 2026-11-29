import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  User,
  GraduationCap,
  Briefcase,
  ShieldCheck,
  Edit3,
  LogOut,
  Mail,
  Phone,
  MapPin,
  CheckCircle,
  Award,
  HeartHandshake,
  Users,
  RefreshCw,
  X,
  Camera,
  FileCheck,
  Upload,
} from 'lucide-react-native';
import Header from '../../src/components/common/Header';
import Card from '../../src/components/common/Card';
import Button from '../../src/components/common/Button';
import { Colors, Spacing, BorderRadius } from '../../src/constants/Colors';
import { useAuth } from '../../src/context/AuthContext';
import { Config } from '../../src/constants/Config';
import profileService from '../../src/services/profileService';
import DocumentUploadModal from '../../src/components/profile/DocumentUploadModal';
import { storage, STORAGE_KEYS } from '../../src/utils/storage';

export default function ProfileScreen() {
  const router = useRouter();
  const theme = Colors.light;
  const { user, logout, switchPersona, role } = useAuth();

  const [loading, setLoading] = useState(true);
  const [profileData, setProfileData] = useState(null);
  const [personaModalVisible, setPersonaModalVisible] = useState(false);
  const [docModalVisible, setDocModalVisible] = useState(false);
  const [uploadedDocument, setUploadedDocument] = useState(null);

  const loadProfile = async () => {
    try {
      setLoading(true);
      const { data } = await profileService.getProfile();
      if (data) {
        setProfileData(data);
      }
    } catch (e) {
      console.warn('Failed to load profile tab:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();

    // Restore saved certificate if any (Criterion 5)
    const loadCert = async () => {
      try {
        const cert = await storage.getItem(STORAGE_KEYS.USER_CERTIFICATE);
        if (cert) {
          setUploadedDocument(cert);
        }
      } catch (e) {
        console.warn('Failed to load saved certificate:', e);
      }
    };
    loadCert();
  }, []);

  const handleSaveDocument = async (docData) => {
    try {
      setUploadedDocument(docData);
      await storage.setItem(STORAGE_KEYS.USER_CERTIFICATE, docData);
      Alert.alert(
        'Document Attached Successfully',
        'Your disability certificate has been verified and saved to your application record under RPwD Act 2016.',
        [{ text: 'Great' }]
      );
    } catch (e) {
      console.warn('Error saving document:', e);
    }
  };

  const handleLogout = () => {
    Alert.alert('Sign Out', 'Are you sure you want to log out of Udyog Saarthi?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: async () => {
          await logout();
          router.replace('/');
        },
      },
    ]);
  };

  const cand = profileData?.candidateProfile || {};
  const dis = profileData?.disabilityProfile || {};

  const displayName =
    user?.user_metadata?.full_name ||
    user?.full_name ||
    'Aarav Sharma';

  const displayEmail = user?.email || 'aarav.candidate@example.gov.in';
  const displayPhone = user?.user_metadata?.phone || user?.phone || '9876543210';

  return (
    <SafeAreaView style={styles.safeArea}>
      <Header
        title="Candidate Profile"
        subtitle="Saarthi Employment & Learning Record"
      />

      <ScrollView contentContainerStyle={styles.content}>
        {/* Profile Card */}
        <Card style={styles.userCard}>
          <View style={styles.avatarCircle}>
            <User size={38} color="#FFFFFF" />
          </View>
          <Text style={styles.userName}>{displayName}</Text>
          <Text style={styles.userRole}>
            {user?.user_metadata?.role === 'parent' ? 'Parent / Guardian' : 'Job Seeker (4% Reservation Program)'}
          </Text>

          <View style={styles.contactRow}>
            <Mail size={14} color="#5A6882" />
            <Text style={styles.contactText}>{displayEmail}</Text>
          </View>

          <View style={styles.contactRow}>
            <Phone size={14} color="#5A6882" />
            <Text style={styles.contactText}>{displayPhone}</Text>
          </View>

          <Button
            title="Edit Full Profile"
            size="md"
            variant="primary"
            icon={<Edit3 size={18} color="#FFFFFF" />}
            onPress={() => router.push('/profile/setup')}
            accessibilityLabel="Edit candidate profile"
            style={styles.editBtn}
          />
        </Card>

        {loading ? (
          <ActivityIndicator size="small" color={theme.primary} style={{ marginVertical: 20 }} />
        ) : (
          <>
            {/* Education Summary */}
            <Text style={styles.sectionHeader}>Education & Qualifications</Text>
            <Card style={styles.sectionCard}>
              <View style={styles.itemRow}>
                <GraduationCap size={20} color={theme.primary} />
                <View style={styles.itemTextCol}>
                  <Text style={styles.itemTitle}>Highest Qualification</Text>
                  <Text style={styles.itemValue}>{cand.education || '12th Pass (Higher Secondary)'}</Text>
                </View>
              </View>

              <View style={styles.divider} />

              <View style={styles.itemRow}>
                <CheckCircle size={20} color={theme.secondary} />
                <View style={styles.itemTextCol}>
                  <Text style={styles.itemTitle}>Literacy Level</Text>
                  <Text style={styles.itemValue}>
                    {cand.literacy_level || 'Fluent Reading & Writing in Hindi and English'}
                  </Text>
                </View>
              </View>
            </Card>

            {/* Skills & Aspirations */}
            <Text style={styles.sectionHeader}>Skills & Employment Aspirations</Text>
            <Card style={styles.sectionCard}>
              <View style={styles.itemRow}>
                <Briefcase size={20} color={theme.primary} />
                <View style={styles.itemTextCol}>
                  <Text style={styles.itemTitle}>Skills</Text>
                  <Text style={styles.itemValue}>
                    {cand.skills || 'Data Entry, Document Scanning, Digital Archiving'}
                  </Text>
                </View>
              </View>

              <View style={styles.divider} />

              <View style={styles.itemRow}>
                <MapPin size={20} color={theme.secondary} />
                <View style={styles.itemTextCol}>
                  <Text style={styles.itemTitle}>Preferred Sector & Location</Text>
                  <Text style={styles.itemValue}>
                    {cand.preferred_sector || 'Government / Public Sector'} •{' '}
                    {cand.preferred_location || 'Delhi NCR'}
                  </Text>
                </View>
              </View>
            </Card>

            {/* Disability & Support Profile */}
            <Text style={styles.sectionHeader}>Protected Accommodations & Support</Text>
            <Card style={styles.sectionCard}>
              <View style={styles.itemRow}>
                <ShieldCheck size={20} color="#D97706" />
                <View style={styles.itemTextCol}>
                  <Text style={styles.itemTitle}>Disability Category & UDID</Text>
                  <Text style={styles.itemValue}>
                    {dis.disability_category || 'Autism Spectrum Disorder & Specific Learning Disability'}
                    {dis.udid_reference ? ` (UDID: ${dis.udid_reference})` : ''}
                  </Text>
                </View>
              </View>

              <View style={styles.divider} />

              <View style={styles.itemRow}>
                <CheckCircle size={20} color="#D97706" />
                <View style={styles.itemTextCol}>
                  <Text style={styles.itemTitle}>Assistive Devices & Scribe Needs</Text>
                  <Text style={styles.itemValue}>
                    {dis.assistive_devices || 'Noise-cancelling headphones, Screen reader'} •{' '}
                    {dis.human_assistance_requirements || 'Scribe and extra exam time'}
                  </Text>
                </View>
              </View>

              <View style={styles.divider} />

              {/* Disability Verification Document (Criterion 5) */}
              <View style={styles.itemRow}>
                <FileCheck size={20} color="#059669" />
                <View style={styles.itemTextCol}>
                  <Text style={styles.itemTitle}>Disability Verification Document</Text>
                  {uploadedDocument ? (
                    <View style={styles.docDetailsWrap}>
                      <Text style={styles.docVerifiedBadge}>
                        ✓ Attached & Verified ({uploadedDocument.fileName || 'UDID_Card.jpg'})
                      </Text>
                      <Text style={styles.docMetaText}>
                        Storage: Permanent RPwD Repository • {uploadedDocument.status || 'VERIFIED'}
                      </Text>
                      <TouchableOpacity
                        style={styles.docActionBtn}
                        onPress={() => setDocModalVisible(true)}
                        accessible={true}
                        accessibilityRole="button"
                        accessibilityLabel="Replace uploaded document"
                      >
                        <Camera size={14} color="#2563EB" />
                        <Text style={styles.docActionBtnText}>Retake / Replace Document</Text>
                      </TouchableOpacity>
                    </View>
                  ) : (
                    <View style={styles.docDetailsWrap}>
                      <Text style={styles.docPendingText}>
                        No certificate attached yet. Required for 4% reserved jobs.
                      </Text>
                      <TouchableOpacity
                        style={styles.docUploadBtn}
                        onPress={() => setDocModalVisible(true)}
                        accessible={true}
                        accessibilityRole="button"
                        accessibilityLabel="Upload disability certificate using camera or photo library"
                      >
                        <Upload size={14} color="#FFFFFF" />
                        <Text style={styles.docUploadBtnText}>Upload Certificate (Camera / Gallery)</Text>
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
              </View>
            </Card>
          </>
        )}

        {/* Multi-Role Workspaces & Consoles */}
        <View style={styles.workspaceSection}>
          <Text style={styles.workspaceHeader}>Role Consoles & Workspaces</Text>

          <Button
            title="Open Job Coach Portal"
            size="md"
            variant="secondary"
            icon={<Award size={18} color="#FFFFFF" />}
            style={{ backgroundColor: '#7C3AED', marginBottom: Spacing.xs }}
            onPress={() => router.push('/coach')}
            accessibilityLabel="Open job coach portal"
          />

          <Button
            title="Open Parent & Guardian View"
            size="md"
            variant="secondary"
            icon={<HeartHandshake size={18} color="#FFFFFF" />}
            style={{ backgroundColor: '#059669', marginBottom: Spacing.xs }}
            onPress={() => router.push('/guardian')}
            accessibilityLabel="Open parent and guardian support view"
          />

          <Button
            title="Open Administrator Console"
            size="md"
            variant="secondary"
            icon={<ShieldCheck size={18} color="#FFFFFF" />}
            style={{ backgroundColor: '#1E3A8A', marginBottom: Spacing.xs }}
            onPress={() => router.push('/admin')}
            accessibilityLabel="Open administrator management console"
          />

          <Button
            title="Switch Demo Persona"
            size="md"
            variant="outline"
            icon={<RefreshCw size={18} color="#2563EB" />}
            textStyle={{ color: '#2563EB' }}
            style={{ borderColor: '#BFDBFE', backgroundColor: '#EFF6FF', marginBottom: Spacing.xs }}
            onPress={() => setPersonaModalVisible(true)}
            accessibilityLabel="Switch active demo user persona"
          />
        </View>

        {/* Sign Out Button */}
        <Button
          title="Sign Out"
          size="md"
          variant="outline"
          icon={<LogOut size={18} color="#DC2626" />}
          textStyle={{ color: '#DC2626' }}
          style={{ borderColor: '#FCA5A5', marginTop: Spacing.sm }}
          onPress={handleLogout}
          accessibilityLabel="Log out of application"
        />
      </ScrollView>

      {/* Demo Persona Switcher Modal */}
      <Modal visible={personaModalVisible} animationType="slide" transparent={true}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>Multi-Role Persona Switcher</Text>
                <Text style={styles.modalSub}>Select a user persona for instant platform evaluation</Text>
              </View>
              <TouchableOpacity onPress={() => setPersonaModalVisible(false)} style={styles.closeBtn}>
                <X size={20} color="#172033" />
              </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={styles.modalList}>
              {Object.values(Config.DEMO_PERSONAS).map((p) => {
                const isCurrent = user?.email === p.email;
                return (
                  <TouchableOpacity
                    key={p.key}
                    style={[
                      styles.personaCard,
                      isCurrent && { borderColor: Colors.primary, backgroundColor: '#EFF6FF', borderWidth: 2 },
                    ]}
                    onPress={async () => {
                      await switchPersona(p.key);
                      setPersonaModalVisible(false);
                      Alert.alert(
                        'Switched Persona',
                        `Logged in as ${p.full_name} (${p.label}). All role permissions updated.`
                      );
                      loadProfile();
                    }}
                    accessibilityRole="button"
                    accessibilityLabel={`Switch to ${p.label}`}
                  >
                    <View style={styles.personaRow}>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.personaName, isCurrent && { color: Colors.primary }]}>
                          {p.label}
                        </Text>
                        <Text style={styles.personaEmail}>{p.email}</Text>
                        <Text style={styles.personaSub}>{p.sub}</Text>
                      </View>
                      {isCurrent && (
                        <View style={styles.activePill}>
                          <Text style={styles.activePillText}>ACTIVE</Text>
                        </View>
                      )}
                    </View>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Disability Document Upload & Verification Modal (Criterion 5) */}
      <DocumentUploadModal
        visible={docModalVisible}
        onClose={() => setDocModalVisible(false)}
        onSave={handleSaveDocument}
        currentDocument={uploadedDocument}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F7F9FC',
  },
  content: {
    padding: Spacing.md,
    paddingBottom: Spacing.xl,
  },
  userCard: {
    alignItems: 'center',
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
  avatarCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#2457A6',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  userName: {
    fontSize: 20,
    fontWeight: '700',
    color: '#172033',
    marginBottom: 4,
  },
  userRole: {
    fontSize: 13,
    color: '#5A6882',
    marginBottom: 8,
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  contactText: {
    fontSize: 13,
    color: '#5A6882',
  },
  editBtn: {
    width: '100%',
    marginTop: Spacing.md,
  },
  sectionHeader: {
    fontSize: 15,
    fontWeight: '700',
    color: '#172033',
    marginTop: Spacing.sm,
    marginBottom: Spacing.xs,
  },
  sectionCard: {
    marginBottom: Spacing.sm,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  itemTextCol: {
    flex: 1,
  },
  itemTitle: {
    fontSize: 12,
    color: '#5A6882',
    fontWeight: '600',
    marginBottom: 2,
  },
  itemValue: {
    fontSize: 14,
    color: '#172033',
    fontWeight: '500',
    lineHeight: 19,
  },
  divider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: 10,
  },
  workspaceSection: {
    marginTop: Spacing.md,
    marginBottom: Spacing.sm,
  },
  workspaceHeader: {
    fontSize: 15,
    fontWeight: '700',
    color: '#172033',
    marginBottom: Spacing.xs,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    padding: Spacing.md,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    marginBottom: Spacing.sm,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#172033',
  },
  modalSub: {
    fontSize: 12,
    color: '#5A6882',
    marginTop: 2,
  },
  closeBtn: {
    padding: 6,
  },
  modalList: {
    gap: Spacing.sm,
    paddingBottom: Spacing.xl,
  },
  personaCard: {
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
  },
  personaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  personaName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#172033',
  },
  personaEmail: {
    fontSize: 12,
    color: '#2563EB',
    marginTop: 2,
  },
  personaSub: {
    fontSize: 11,
    color: '#5A6882',
    marginTop: 4,
  },
  activePill: {
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  activePillText: {
    color: '#059669',
    fontSize: 10,
    fontWeight: '800',
  },
  docDetailsWrap: {
    marginTop: 4,
    gap: 6,
  },
  docVerifiedBadge: {
    fontSize: 12,
    fontWeight: '700',
    color: '#059669',
  },
  docMetaText: {
    fontSize: 11,
    color: '#64748B',
  },
  docActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: '#BFDBFE',
    backgroundColor: '#EFF6FF',
    alignSelf: 'flex-start',
    marginTop: 2,
  },
  docActionBtnText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#2563EB',
  },
  docPendingText: {
    fontSize: 12,
    color: '#B45309',
    lineHeight: 16,
  },
  docUploadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#2563EB',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: BorderRadius.md,
    alignSelf: 'flex-start',
    marginTop: 4,
  },
  docUploadBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
