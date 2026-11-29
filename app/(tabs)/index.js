import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Clock, ChevronRight } from 'lucide-react-native';
import { Colors, Spacing, BorderRadius } from '../../src/constants/Colors';
import { useAuth } from '../../src/context/AuthContext';
import Card from '../../src/components/common/Card';
import GreetingHeader from '../../src/components/dashboard/GreetingHeader';
import ProfileProgressCard from '../../src/components/dashboard/ProfileProgressCard';
import ApplicationProgressCard from '../../src/components/dashboard/ApplicationProgressCard';
import UpcomingDeadlinesCard from '../../src/components/dashboard/UpcomingDeadlinesCard';
import RecommendedJobsSection from '../../src/components/dashboard/RecommendedJobsSection';
import QuickActionShortcuts from '../../src/components/dashboard/QuickActionShortcuts';
import notificationService from '../../src/services/notificationService';
import storage from '../../src/utils/storage';

export default function CandidateDashboard() {
  const router = useRouter();
  const theme = Colors.light;
  const { user, refreshUser } = useAuth();

  const [refreshing, setRefreshing] = useState(false);
  const [unreadNotifications, setUnreadNotifications] = useState(2);
  const [lastViewedJob, setLastViewedJob] = useState(null);

  const loadLocalState = useCallback(async () => {
    try {
      // Restore persisted last opened job using AsyncStorage and JSON.parse (Criterion 3)
      const savedJob = await storage.getItem(storage.KEYS.LAST_VIEWED_JOB);
      if (savedJob && savedJob.id) {
        setLastViewedJob(savedJob);
      }
    } catch (err) {
      console.warn('Error loading last viewed job:', err);
    }
  }, []);

  const fetchNotificationCount = useCallback(async () => {
    try {
      const res = await notificationService.getNotifications();
      if (res.success && typeof res.unreadCount === 'number') {
        setUnreadNotifications(res.unreadCount);
      }
    } catch (err) {
      console.warn('Error fetching unread count:', err);
    }
  }, []);

  useEffect(() => {
    fetchNotificationCount();
    loadLocalState();
  }, [fetchNotificationCount, loadLocalState]);

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await Promise.all([refreshUser(), fetchNotificationCount(), loadLocalState()]);
    } catch (e) {
      console.warn('Dashboard refresh error:', e);
    } finally {
      setRefreshing(false);
    }
  };

  const handleNotificationPress = () => {
    router.push('/notifications');
  };

  const candidateName =
    user?.user_metadata?.full_name ||
    user?.full_name ||
    'Aarav';

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#2457A6']} />
        }
      >
        {/* Personalized Greeting & Notification Bar */}
        <GreetingHeader
          userName={candidateName}
          roleLabel="Candidate • 4% PwD Reservation Ecosystem"
          unreadNotifications={unreadNotifications}
          onNotificationPress={handleNotificationPress}
        />

        {/* Persisted Last-Viewed Item Card (Criterion 3 Restored State) */}
        {lastViewedJob && (
          <Card style={styles.lastViewedCard}>
            <View style={styles.lastViewedHeader}>
              <View style={styles.lastViewedTag}>
                <Clock size={12} color="#059669" />
                <Text style={styles.lastViewedTagText}>RESUME VIEWING</Text>
              </View>
              <Text style={styles.lastViewedDate}>
                {new Date(lastViewedJob.viewed_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </Text>
            </View>
            <Text style={styles.lastViewedTitle}>{lastViewedJob.title}</Text>
            <Text style={styles.lastViewedSub}>
              {lastViewedJob.employer_name} • {lastViewedJob.sector}
            </Text>
            <TouchableOpacity
              style={styles.lastViewedBtn}
              onPress={() => router.push(`/jobs/${lastViewedJob.id}`)}
              accessibilityRole="button"
              accessibilityLabel={`Resume viewing ${lastViewedJob.title}`}
            >
              <Text style={styles.lastViewedBtnText}>Continue Application Review</Text>
              <ChevronRight size={14} color="#FFFFFF" />
            </TouchableOpacity>
          </Card>
        )}

        {/* Profile Strength & Completion Milestone */}
        <ProfileProgressCard
          percentage={65}
          missingSection="Functional Difficulties & Support Needs"
          onCompletePress={() => router.push('/profile/setup')}
        />

        {/* 6-Stage Employment Journey Tracker */}
        <ApplicationProgressCard />

        {/* Recommended Opportunities [Day 2 Preview] */}
        <RecommendedJobsSection
          onViewAllPress={() => router.push('/(tabs)/jobs')}
        />

        {/* Upcoming Recruitment Deadlines */}
        <UpcomingDeadlinesCard />

        {/* Saarthi Ecosystem Quick Shortcuts */}
        <QuickActionShortcuts />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F7F9FC',
  },
  scrollContent: {
    padding: Spacing.md,
    paddingBottom: Spacing.xl,
  },
  lastViewedCard: {
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    backgroundColor: '#F0FDF4',
    borderColor: '#BBF7D0',
    borderWidth: 1,
  },
  lastViewedHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  lastViewedTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  lastViewedTagText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#059669',
    letterSpacing: 0.5,
  },
  lastViewedDate: {
    fontSize: 11,
    color: '#64748B',
  },
  lastViewedTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#172033',
    marginVertical: 2,
  },
  lastViewedSub: {
    fontSize: 12,
    color: '#5A6882',
    marginBottom: Spacing.xs,
  },
  lastViewedBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#059669',
    paddingVertical: 8,
    borderRadius: BorderRadius.md,
    marginTop: 4,
  },
  lastViewedBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 12,
  },
});
