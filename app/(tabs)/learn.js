import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ScrollView,
  TextInput,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  BookOpen,
  Search,
  X,
  Award,
  Sparkles,
  CheckCircle2,
  Clock,
  ArrowRight,
  GraduationCap,
} from 'lucide-react-native';
import Header from '../../src/components/common/Header';
import Card from '../../src/components/common/Card';
import LearningResourceCard from '../../src/components/learning/LearningResourceCard';
import EmptyState from '../../src/components/jobs/EmptyState';
import { useAccessibility } from '../../src/context/AccessibilityContext';
import learningService from '../../src/services/learningService';
import { Colors, BorderRadius, Spacing } from '../../src/constants/Colors';

const CATEGORIES = [
  'All',
  'Basic Computer Skills',
  'English Communication',
  'Basic Mathematics',
  'Logical Reasoning',
  'General Awareness',
  'Government Examination Preparation',
  'Workplace Readiness',
  'Interview Preparation',
];

export default function LearnScreen() {
  const router = useRouter();
  const { fontScale, highContrast } = useAccessibility();
  const theme = highContrast ? Colors.highContrast : Colors.light;

  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [resources, setResources] = useState([]);
  const [progress, setProgress] = useState({ total: 8, completed: 0, percentage: 0 });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Fetch learning resources and progress metrics
  const loadData = useCallback(async (cat = activeCategory, query = searchQuery) => {
    try {
      const [resList, resProgress] = await Promise.all([
        learningService.getResources({
          category: cat !== 'All' ? cat : undefined,
          search: query.trim() || undefined,
        }),
        learningService.getProgress(),
      ]);

      if (resList.success && Array.isArray(resList.data)) {
        setResources(resList.data);
      }
      if (resProgress.success && resProgress.data) {
        setProgress(resProgress.data);
      }
    } catch (err) {
      console.warn('Error loading learning data:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [activeCategory, searchQuery]);

  useEffect(() => {
    loadData(activeCategory, searchQuery);
  }, []);

  const handleCategorySelect = (cat) => {
    setActiveCategory(cat);
    loadData(cat, searchQuery);
  };

  const handleSearchChange = (text) => {
    setSearchQuery(text);
    loadData(activeCategory, text);
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadData(activeCategory, searchQuery);
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]}>
      <Header
        title="Saarthi Learning"
        subtitle="Accessible Skill Development & Competitive Exam Prep"
        highContrast={highContrast}
        fontScale={fontScale}
      />

      <View style={styles.container}>
        {/* Progress & Quick Stats Card */}
        <Card style={styles.progressCard} highContrast={highContrast}>
          <View style={styles.progressTopRow}>
            <View style={styles.progressTitleCluster}>
              <GraduationCap size={20} color={theme.primary} />
              <Text style={[styles.progressTitle, { fontSize: 15 * fontScale }]}>
                Your Learning Progress
              </Text>
            </View>
            <Text style={styles.progressPercentageText}>{progress.percentage}%</Text>
          </View>

          {/* Progress Bar */}
          <View style={styles.progressBarTrack}>
            <View
              style={[
                styles.progressBarFill,
                { width: `${Math.max(5, progress.percentage)}%`, backgroundColor: theme.primary },
              ]}
            />
          </View>

          <View style={styles.progressMetaRow}>
            <Text style={styles.progressMetaText}>
              {progress.completed} of {progress.total} lessons completed
            </Text>
            <Text style={styles.progressEncouragement}>
              {progress.percentage >= 100
                ? 'All lessons mastered! 🏆'
                : 'Keep practicing daily! 🚀'}
            </Text>
          </View>
        </Card>

        {/* Mock Tests Shortcut Banner */}
        <TouchableOpacity
          onPress={() => router.push('/learning/mock-tests')}
          activeOpacity={0.88}
          accessible={true}
          accessibilityRole="button"
          accessibilityLabel="Competitive Mock Tests. Practice real timed questions"
          style={styles.mockTestBanner}
        >
          <View style={styles.mockTestIconBox}>
            <Award size={22} color="#FFFFFF" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.mockTestTitle, { fontSize: 14 * fontScale }]}>
              Competitive Examination Mock Tests
            </Text>
            <Text style={[styles.mockTestSub, { fontSize: 12 * fontScale }]}>
              Timed multiple-choice tests with answer explanations & scoring.
            </Text>
          </View>
          <ArrowRight size={18} color="#059669" />
        </TouchableOpacity>

        {/* Search Input Bar */}
        <View style={styles.searchBar}>
          <Search size={16} color="#64748B" style={{ marginRight: 8 }} />
          <TextInput
            value={searchQuery}
            onChangeText={handleSearchChange}
            placeholder="Search lessons by topic or keyword..."
            placeholderTextColor="#94A3B8"
            style={[styles.searchInput, { fontSize: 13 * fontScale }]}
            accessible={true}
            accessibilityLabel="Search learning lessons"
          />
          {searchQuery ? (
            <TouchableOpacity onPress={() => handleSearchChange('')} style={{ padding: 4 }}>
              <X size={15} color="#64748B" />
            </TouchableOpacity>
          ) : null}
        </View>

        {/* Category Selector Chips */}
        <View style={styles.categoriesSection}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoryScroll}
          >
            {CATEGORIES.map((cat) => {
              const selected = activeCategory === cat;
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

        {/* Learning Resources FlatList */}
        {loading && !refreshing ? (
          <View style={styles.centerLoading}>
            <ActivityIndicator size="large" color={theme.primary} />
            <Text style={styles.loadingText}>Loading learning resources...</Text>
          </View>
        ) : (
          <FlatList
            data={resources}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <LearningResourceCard
                resource={item}
                fontScale={fontScale}
                highContrast={highContrast}
              />
            )}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[theme.primary]} />
            }
            ListEmptyComponent={
              <EmptyState
                title="No Lessons Found"
                message="Try adjusting your category selection or clear your search text to see all resources."
                onReset={() => {
                  setActiveCategory('All');
                  setSearchQuery('');
                  loadData('All', '');
                }}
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
    paddingTop: Spacing.xs,
  },
  progressCard: {
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    backgroundColor: '#FFFFFF',
  },
  progressTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  progressTitleCluster: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  progressTitle: {
    fontWeight: '700',
    color: '#172033',
  },
  progressPercentageText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#2457A6',
  },
  progressBarTrack: {
    height: 8,
    backgroundColor: '#EDF2F7',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  progressMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressMetaText: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '500',
  },
  progressEncouragement: {
    fontSize: 11,
    color: '#059669',
    fontWeight: '700',
  },
  mockTestBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ECFDF5',
    borderWidth: 1.5,
    borderColor: '#A7F3D0',
    borderRadius: BorderRadius.md,
    padding: 12,
    gap: 12,
    marginBottom: Spacing.sm,
  },
  mockTestIconBox: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#059669',
    justifyContent: 'center',
    alignItems: 'center',
  },
  mockTestTitle: {
    fontWeight: '800',
    color: '#065F46',
    marginBottom: 2,
  },
  mockTestSub: {
    color: '#047857',
    lineHeight: 16,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    borderRadius: BorderRadius.md,
    paddingHorizontal: 12,
    minHeight: 44,
    marginBottom: Spacing.xs,
  },
  searchInput: {
    flex: 1,
    color: '#172033',
    paddingVertical: 6,
  },
  categoriesSection: {
    marginBottom: Spacing.xs,
  },
  categoryScroll: {
    paddingVertical: 6,
    gap: 6,
  },
  catChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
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
    fontSize: 11,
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
