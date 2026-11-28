import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  ArrowLeft,
  CheckSquare,
  Square,
  MessageSquare,
  Calendar,
  Send,
  HelpCircle,
} from 'lucide-react-native';
import { Colors, Spacing, BorderRadius } from '../../src/constants/Colors';
import { useAccessibility } from '../../src/context/AccessibilityContext';
import coachingService from '../../src/services/coachingService';

const ASSISTANCE_OPTIONS = [
  'Examination preparation',
  'Interview preparation',
  'Workplace readiness',
  'Travel orientation',
  'Scribe / accommodation guidance',
  'Document verification support',
];

const COMMUNICATION_OPTIONS = [
  { id: 'plain_language', label: 'Plain Language Communication' },
  { id: 'sign_language', label: 'Sign Language Support (ISL)' },
  { id: 'written', label: 'Written / Text Messages' },
  { id: 'in_person', label: 'In-person Physical Meeting' },
  { id: 'audio_call', label: 'Phone / Audio Call' },
  { id: 'video_call', label: 'Online Video Call' },
];

export default function RequestCoachingScreen() {
  const router = useRouter();
  const { highContrast, fontScale } = useAccessibility();
  const theme = highContrast ? Colors.highContrast : Colors.light;

  const [selectedTypes, setSelectedTypes] = useState(['Examination preparation']);
  const [communicationPref, setCommunicationPref] = useState('plain_language');
  const [preferredDate, setPreferredDate] = useState('');
  const [preferredTime, setPreferredTime] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const toggleAssistanceType = (type) => {
    if (selectedTypes.includes(type)) {
      if (selectedTypes.length === 1) {
        Alert.alert('Required', 'Please select at least one area of assistance.');
        return;
      }
      setSelectedTypes(selectedTypes.filter((t) => t !== type));
    } else {
      setSelectedTypes([...selectedTypes, type]);
    }
  };

  const handleSubmit = async () => {
    if (selectedTypes.length === 0) {
      Alert.alert('Error', 'Please select at least one area of assistance.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        assistanceTypes: selectedTypes,
        communicationPreference: communicationPref,
        preferredDate: preferredDate || null,
        preferredTime: preferredTime || null,
        notes: notes.trim(),
      };

      const result = await coachingService.createCoachingRequest(payload);
      if (result.success) {
        Alert.alert(
          'Request Submitted',
          'Your coaching assistance request has been received. Your assigned coach will review it and contact you.',
          [
            {
              text: 'OK',
              onPress: () => router.replace('/coaching'),
            },
          ]
        );
      } else {
        Alert.alert('Submission Error', result.error || 'Failed to submit request.');
      }
    } catch (err) {
      Alert.alert('Error', err.message || 'Something went wrong.');
    } finally {
      setSubmitting(false);
    }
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
            Request Job Coach
          </Text>
          <Text style={[styles.headerSubtitle, { color: theme.textSecondary, fontSize: 12 * fontScale }]}>
            Personalized guidance and workplace accommodations
          </Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Step 1: Assistance Areas */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text, fontSize: 15 * fontScale }]}>
            1. Select Areas of Assistance Needed:
          </Text>
          <Text style={[styles.sectionSubtitle, { color: theme.textSecondary, fontSize: 12 * fontScale }]}>
            Select all that apply to your current employment preparation.
          </Text>

          <View style={styles.optionsList}>
            {ASSISTANCE_OPTIONS.map((option) => {
              const isChecked = selectedTypes.includes(option);
              return (
                <TouchableOpacity
                  key={option}
                  style={[
                    styles.checkboxRow,
                    {
                      borderColor: isChecked ? '#2457A6' : '#E2E8F0',
                      backgroundColor: isChecked ? '#F0F5FF' : '#FFFFFF',
                    },
                  ]}
                  onPress={() => toggleAssistanceType(option)}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: isChecked }}
                  accessibilityLabel={option}
                >
                  {isChecked ? (
                    <CheckSquare size={20} color="#2457A6" />
                  ) : (
                    <Square size={20} color="#94A3B8" />
                  )}
                  <Text
                    style={[
                      styles.optionLabel,
                      {
                        color: isChecked ? '#1E3A8A' : theme.text,
                        fontWeight: isChecked ? '600' : '400',
                        fontSize: 14 * fontScale,
                      },
                    ]}
                  >
                    {option}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Step 2: Preferred Communication Method */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text, fontSize: 15 * fontScale }]}>
            2. Preferred Communication Method:
          </Text>
          <Text style={[styles.sectionSubtitle, { color: theme.textSecondary, fontSize: 12 * fontScale }]}>
            How would you like your coach to communicate with you?
          </Text>

          <View style={styles.optionsList}>
            {COMMUNICATION_OPTIONS.map((item) => {
              const isSelected = communicationPref === item.id;
              return (
                <TouchableOpacity
                  key={item.id}
                  style={[
                    styles.radioRow,
                    {
                      borderColor: isSelected ? '#2457A6' : '#E2E8F0',
                      backgroundColor: isSelected ? '#F0F5FF' : '#FFFFFF',
                    },
                  ]}
                  onPress={() => setCommunicationPref(item.id)}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: isSelected }}
                  accessibilityLabel={item.label}
                >
                  <View
                    style={[
                      styles.radioOuter,
                      { borderColor: isSelected ? '#2457A6' : '#94A3B8' },
                    ]}
                  >
                    {isSelected && <View style={styles.radioInner} />}
                  </View>
                  <Text
                    style={[
                      styles.optionLabel,
                      {
                        color: isSelected ? '#1E3A8A' : theme.text,
                        fontWeight: isSelected ? '600' : '400',
                        fontSize: 14 * fontScale,
                      },
                    ]}
                  >
                    {item.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Step 3: Date & Time Preferences */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text, fontSize: 15 * fontScale }]}>
            3. Preferred Date & Time (Optional):
          </Text>
          <View style={styles.inputGroupRow}>
            <View style={styles.inputCol}>
              <Text style={[styles.inputLabel, { color: theme.textSecondary }]}>Preferred Date</Text>
              <TextInput
                style={[styles.input, { borderColor: theme.border, color: theme.text }]}
                placeholder="YYYY-MM-DD"
                placeholderTextColor="#94A3B8"
                value={preferredDate}
                onChangeText={setPreferredDate}
              />
            </View>
            <View style={styles.inputCol}>
              <Text style={[styles.inputLabel, { color: theme.textSecondary }]}>Preferred Time</Text>
              <TextInput
                style={[styles.input, { borderColor: theme.border, color: theme.text }]}
                placeholder="e.g. 10:30 AM"
                placeholderTextColor="#94A3B8"
                value={preferredTime}
                onChangeText={setPreferredTime}
              />
            </View>
          </View>
        </View>

        {/* Step 4: Notes & Details */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text, fontSize: 15 * fontScale }]}>
            4. Details & Special Requirements:
          </Text>
          <TextInput
            style={[styles.textArea, { borderColor: theme.border, color: theme.text }]}
            placeholder="Describe what specific assistance you need (e.g. upcoming exam name, scribe request letter help, or travel directions)..."
            placeholderTextColor="#94A3B8"
            multiline
            numberOfLines={4}
            value={notes}
            onChangeText={setNotes}
            textAlignVertical="top"
          />
        </View>

        {/* Submit Action */}
        <TouchableOpacity
          style={[styles.submitButton, submitting && styles.submitButtonDisabled]}
          onPress={handleSubmit}
          disabled={submitting}
          accessibilityRole="button"
          accessibilityLabel="Submit Coaching Request"
        >
          {submitting ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <>
              <Send size={18} color="#FFFFFF" />
              <Text style={styles.submitButtonText}>Submit Assistance Request</Text>
            </>
          )}
        </TouchableOpacity>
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
  section: {
    marginBottom: Spacing.lg,
  },
  sectionTitle: {
    fontWeight: '700',
    marginBottom: 4,
  },
  sectionSubtitle: {
    marginBottom: Spacing.sm,
  },
  optionsList: {
    gap: 8,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.sm + 2,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    gap: Spacing.sm,
  },
  radioRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.sm + 2,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    gap: Spacing.sm,
  },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#2457A6',
  },
  optionLabel: {
    flex: 1,
  },
  inputGroupRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  inputCol: {
    flex: 1,
  },
  inputLabel: {
    fontSize: 12,
    marginBottom: 4,
  },
  input: {
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 10,
    fontSize: 14,
    backgroundColor: '#FFFFFF',
  },
  textArea: {
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    padding: Spacing.sm,
    fontSize: 14,
    height: 100,
    backgroundColor: '#FFFFFF',
  },
  submitButton: {
    backgroundColor: '#2457A6',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: BorderRadius.md,
    gap: 8,
    marginTop: Spacing.xs,
  },
  submitButtonDisabled: {
    opacity: 0.7,
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 15,
  },
});
