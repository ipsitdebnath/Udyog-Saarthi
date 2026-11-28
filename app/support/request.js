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
import { useRouter, useLocalSearchParams } from 'expo-router';
import {
  ArrowLeft,
  ShieldCheck,
  Send,
  HelpCircle,
  Building,
} from 'lucide-react-native';
import { Colors, Spacing, BorderRadius } from '../../src/constants/Colors';
import { useAccessibility } from '../../src/context/AccessibilityContext';
import supportService from '../../src/services/supportService';

const CATEGORIES = [
  'Assistive Technology',
  'Physical Accessibility',
  'Communication Support',
  'Travel & Transit',
  'Flexible Schedule',
  'Other',
];

export default function RequestAccommodationScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { highContrast, fontScale } = useAccessibility();
  const theme = highContrast ? Colors.highContrast : Colors.light;

  const [category, setCategory] = useState('Assistive Technology');
  const [title, setTitle] = useState('');
  const [employerName, setEmployerName] = useState(params.employer ? String(params.employer) : '');
  const [description, setDescription] = useState('');
  const [justification, setJustification] = useState(
    'Reasonable accommodation requested in accordance with Section 20 of the Rights of Persons with Disabilities Act 2016.'
  );
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!title.trim()) {
      Alert.alert('Required', 'Please enter a title for your accommodation request.');
      return;
    }
    if (!description.trim()) {
      Alert.alert('Required', 'Please describe the accommodation needed.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        jobId: params.jobId ? String(params.jobId) : null,
        jobTitle: params.jobTitle ? String(params.jobTitle) : null,
        employerName: employerName.trim() || 'Designated Employer / Department',
        category,
        title: title.trim(),
        description: description.trim(),
        justification: justification.trim(),
      };

      const res = await supportService.createSupportRequest(payload);
      if (res.success) {
        Alert.alert(
          'Accommodation Request Submitted',
          'Your workplace support request has been logged. Under RPwD Act guidelines, employers review accommodations to ensure a barrier-free work environment.',
          [
            {
              text: 'View Requests',
              onPress: () => router.replace('/support'),
            },
          ]
        );
      } else {
        Alert.alert('Error', res.error || 'Failed to submit accommodation request.');
      }
    } catch (err) {
      Alert.alert('Error', err.message || 'Something went wrong.');
    } finally {
      setSubmitting(false);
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
            Request Accommodation
          </Text>
          <Text style={[styles.headerSubtitle, { color: theme.textSecondary, fontSize: 12 * fontScale }]}>
            Section 20 • RPwD Act 2016
          </Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Step 1: Category */}
        <View style={styles.formGroup}>
          <Text style={[styles.label, { color: theme.text, fontSize: 14 * fontScale }]}>
            1. Accommodation Category *
          </Text>
          <View style={styles.categoryGrid}>
            {CATEGORIES.map((cat) => {
              const isSelected = category === cat;
              return (
                <TouchableOpacity
                  key={cat}
                  style={[
                    styles.categoryCard,
                    {
                      borderColor: isSelected ? '#2457A6' : '#CBD5E1',
                      backgroundColor: isSelected ? '#EFF6FF' : '#FFFFFF',
                    },
                  ]}
                  onPress={() => setCategory(cat)}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: isSelected }}
                  accessibilityLabel={cat}
                >
                  <Text
                    style={[
                      styles.categoryCardText,
                      {
                        color: isSelected ? '#1E3A8A' : '#334155',
                        fontWeight: isSelected ? '700' : '500',
                      },
                    ]}
                  >
                    {cat}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Step 2: Title */}
        <View style={styles.formGroup}>
          <Text style={[styles.label, { color: theme.text, fontSize: 14 * fontScale }]}>
            2. Request Title *
          </Text>
          <TextInput
            style={[styles.input, { borderColor: theme.border, color: theme.text }]}
            placeholder="e.g. NVDA Screen Reader & Ergonomic Keyboard"
            placeholderTextColor="#94A3B8"
            value={title}
            onChangeText={setTitle}
          />
        </View>

        {/* Step 3: Employer / Organization */}
        <View style={styles.formGroup}>
          <Text style={[styles.label, { color: theme.text, fontSize: 14 * fontScale }]}>
            3. Employer / Recruitment Organization
          </Text>
          <TextInput
            style={[styles.input, { borderColor: theme.border, color: theme.text }]}
            placeholder="e.g. NIEPMD / Staff Selection Commission"
            placeholderTextColor="#94A3B8"
            value={employerName}
            onChangeText={setEmployerName}
          />
        </View>

        {/* Step 4: Description */}
        <View style={styles.formGroup}>
          <Text style={[styles.label, { color: theme.text, fontSize: 14 * fontScale }]}>
            4. Detailed Accommodation Description *
          </Text>
          <Text style={[styles.subLabel, { color: theme.textSecondary }]}>
            Explain what physical changes, hardware, software, or scheduling adjustments are required.
          </Text>
          <TextInput
            style={[styles.textArea, { borderColor: theme.border, color: theme.text }]}
            placeholder="Describe the exact assistive device, screen magnifier, ramp access, or interpreter needed at the examination center or workplace..."
            placeholderTextColor="#94A3B8"
            multiline
            numberOfLines={4}
            value={description}
            onChangeText={setDescription}
            textAlignVertical="top"
          />
        </View>

        {/* Step 5: Justification / Legal Reference */}
        <View style={styles.formGroup}>
          <Text style={[styles.label, { color: theme.text, fontSize: 14 * fontScale }]}>
            5. Legal Justification (RPwD Act 2016)
          </Text>
          <TextInput
            style={[styles.textArea, { borderColor: theme.border, color: theme.text, height: 75 }]}
            multiline
            numberOfLines={3}
            value={justification}
            onChangeText={setJustification}
            textAlignVertical="top"
          />
        </View>

        {/* Submit Button */}
        <TouchableOpacity
          style={[styles.submitButton, submitting && styles.submitButtonDisabled]}
          onPress={handleSubmit}
          disabled={submitting}
          accessibilityRole="button"
          accessibilityLabel="Submit Workplace Accommodation Request"
        >
          {submitting ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <>
              <Send size={18} color="#FFFFFF" />
              <Text style={styles.submitButtonText}>Submit Accommodation Request</Text>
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
  formGroup: {
    marginBottom: Spacing.md,
  },
  label: {
    fontWeight: '700',
    marginBottom: 6,
  },
  subLabel: {
    fontSize: 12,
    marginBottom: 6,
    lineHeight: 16,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryCard: {
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
  },
  categoryCardText: {
    fontSize: 12,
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
    height: 95,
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
