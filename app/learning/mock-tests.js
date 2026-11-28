import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Award,
  Clock,
  HelpCircle,
  ArrowRight,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  FileText,
  ChevronRight,
} from 'lucide-react-native';
import Header from '../../src/components/common/Header';
import Card from '../../src/components/common/Card';
import Button from '../../src/components/common/Button';
import EmptyState from '../../src/components/jobs/EmptyState';
import { useAccessibility } from '../../src/context/AccessibilityContext';
import mockTestService from '../../src/services/mockTestService';
import { Colors, BorderRadius, Spacing } from '../../src/constants/Colors';

const CATEGORIES = ['All', 'Computer Knowledge', 'Logical Reasoning', 'English', 'Basic Mathematics'];

export default function MockTestsCatalogScreen() {
  const router = useRouter();
  const { fontScale, highContrast } = useAccessibility();
  const theme = highContrast ? Colors.highContrast : Colors.light;

  const [activeTab, setActiveTab] = useState('All');
  const [tests, setTests] = useState([]);
  const [attempts, setAttempts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async (category = activeTab) => {
    try {
      const [resTests, resAttempts] = await Promise.all([
        mockTestService.getMockTests(category !== 'All' ? category : undefined),
        mockTestService.getAttempts(),
      ]);

      if (resTests.success && Array.isArray(resTests.data)) {
        setTests(resTests.data);
      }
      if (resAttempts.success && Array.isArray(resAttempts.data)) {
        setAttempts(resAttempts.data);
      }
    } catch (err) {
      console.warn('Error loading mock tests catalog:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [activeTab]);

  useEffect(() => {
    loadData(activeTab);
  }, []);

  const handleCategorySelect = (cat) => {
    setActiveTab(cat);
    loadData(cat);
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadData(activeTab);
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]}>
      <Header
        title="Mock Examinations"
        subtitle="Timed practice for competitive recruitment tests"
        showBack
        onBack={() => router.back()}
        highContrast={highContrast}
        fontScale={fontScale}
      />

      <View style={styles.container}>
        {/* Category Filter Pills */}
        <View style={styles.categoryBar}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryScroll}>
            {CATEGORIES.map((cat) => {
              const selected = activeTab === cat;
              return (
                <TouchableOpacity
                  key={cat}
                  onPress={() => handleCategorySelect(cat)}
                  style={[styles.catChip, selected && styles.catChipActive]}
                  accessible={true}
                  accessibilityRole="tab"
                  accessibilityState={{ selected }}
                  accessibilityLabel={`Filter by ${cat}`}
                >
                  <Text style={[styles.catChipText, selected && styles.catChipTextActive]}>
                    {cat}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Tests List */}
        {loading && !refreshing ? (
          <View style={styles.centerLoading}>
            <ActivityIndicator size="large" color={theme.primary} />
            <Text style={styles.loadingText}>Loading examination papers...</Text>
          </View>
        ) : (
          <FlatList
            data={tests}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[theme.primary]} />
            }
            ListHeaderComponent={
              attempts.length > 0 ? (
                <View style={styles.recentAttemptsSection}>
                  <Text style={styles.sectionHeading}>Your Recent Attempts</Text>
                  {attempts.slice(0, 2).map((att) => (
                    <TouchableOpacity
                      key={att.id}
                      onPress={() => router.push(`/learning/results/${att.id}`)}
                      style={styles.attemptCard}
                      accessible={true}
                      accessibilityRole="button"
                      accessibilityLabel={`Review attempt: ${att.test?.title || 'Test'}. Score: ${att.percentage}%`}
                    >
                      <View style={{ flex: 1 }}>
                        <Text style={styles.attemptTitle} numberOfLines={1}>
                          {att.test?.title || att.test_title || 'Mock Examination'}
                        </Text>
                        <Text style={styles.attemptSub}>
                          Score: {att.score}/{att.total_questions} ({att.percentage}%) • {new Date(att.completed_at).toLocaleDateString()}
                        </Text>
                      </View>
                      <View style={styles.attemptBadge}>
                        <Text style={styles.attemptBadgeText}>{att.percentage}%</Text>
                      </View>
                      <ChevronRight size={16} color="#64748B" />
                    </TouchableOpacity>
                  ))}
                  <Text style={[styles.sectionHeading, { marginTop: 14 }]}>Available Tests</Text>
                </View>
              ) : null
            }
            renderItem={({ item }) => (
              <Card style={styles.testCard} highContrast={highContrast}>
                <View style={styles.topRow}>
                  <View style={styles.catBadge}>
                    <Text style={styles.catBadgeText}>{item.category}</Text>
                  </View>
                  <View style={styles.diffBadge}>
                    <Text style={styles.diffBadgeText}>{item.difficulty}</Text>
                  </View>
                </View>

                <Text style={[styles.testTitle, { color: theme.text, fontSize: 16 * fontScale }]}>
                  {item.title}
                </Text>

                <Text numberOfLines={2} style={[styles.testDesc, { fontSize: 13 * fontScale }]}>
                  {item.description}
                </Text>

                {/* Exam Meta Specs */}
                <View style={styles.metaRow}>
                  <View style={styles.metaItem}>
                    <HelpCircle size={14} color="#64748B" />
                    <Text style={styles.metaText}>{item.total_questions} Questions</Text>
                  </View>
                  <View style={styles.metaItem}>
                    <Clock size={14} color="#64748B" />
                    <Text style={styles.metaText}>{item.duration_minutes} Minutes</Text>
                  </View>
                </View>

                <Button
                  title="Start Mock Test"
                  variant="primary"
                  size="md"
                  icon={<Award size={16} color="#FFFFFF" />}
                  onPress={() => router.push(`/learning/test/${item.id}`)}
                  style={{ marginTop: 10 }}
                />
              </Card>
            )}
            ListEmptyComponent={
              <EmptyState
                title="No Tests in this Category"
                message="Choose 'All' to see all practice tests or check back soon for additional question papers."
                onReset={() => handleCategorySelect('All')}
                fontScale={fontScale}
              />
            }
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
    paddingHorizontal: Spacing.md,
  },
  categoryBar: {
    paddingVertical: 8,
  },
  categoryScroll: {
    gap: 8,
  },
  catChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: BorderRadius.full,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  catChipActive: {
    backgroundColor: '#2457A6',
    borderColor: '#2457A6',
  },
  catChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
  },
  catChipTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  listContent: {
    paddingBottom: Spacing.xl,
  },
  recentAttemptsSection: {
    marginBottom: Spacing.sm,
  },
  sectionHeading: {
    fontSize: 14,
    fontWeight: '700',
    color: '#172033',
    marginBottom: 8,
  },
  attemptCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 12,
    borderRadius: 10,
    marginBottom: 6,
    gap: 10,
  },
  attemptTitle: {
    fontWeight: '700',
    color: '#172033',
    fontSize: 13,
  },
  attemptSub: {
    color: '#64748B',
    fontSize: 11,
    marginTop: 2,
  },
  attemptBadge: {
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  attemptBadgeText: {
    color: '#059669',
    fontWeight: '800',
    fontSize: 12,
  },
  testCard: {
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  catBadge: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  catBadgeText: {
    color: '#1D4ED8',
    fontSize: 11,
    fontWeight: '700',
  },
  diffBadge: {
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  diffBadgeText: {
    color: '#475569',
    fontSize: 11,
    fontWeight: '600',
  },
  testTitle: {
    fontWeight: '700',
    marginBottom: 4,
    lineHeight: 22,
  },
  testDesc: {
    color: '#64748B',
    lineHeight: 18,
    marginBottom: 10,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingTop: 8,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  metaText: {
    color: '#64748B',
    fontSize: 12,
    fontWeight: '500',
  },
  centerLoading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  loadingText: {
    marginTop: 10,
    color: '#64748B',
    fontSize: 13,
  },
});
