import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Linking,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  BookOpen,
  Clock,
  CheckCircle2,
  Volume2,
  VolumeX,
  ExternalLink,
  Award,
  Sparkles,
  ArrowRight,
  AlertCircle,
} from 'lucide-react-native';
import Header from '../../src/components/common/Header';
import Card from '../../src/components/common/Card';
import Button from '../../src/components/common/Button';
import { useAccessibility } from '../../src/context/AccessibilityContext';
import learningService from '../../src/services/learningService';
import { Colors, BorderRadius, Spacing } from '../../src/constants/Colors';

export default function LessonDetailsScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { fontScale, highContrast, soundAssistance, speak, stopSpeaking } = useAccessibility();
  const theme = highContrast ? Colors.highContrast : Colors.light;

  const [resource, setResource] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [completing, setCompleting] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;
    const fetchResource = async () => {
      try {
        setLoading(true);
        const res = await learningService.getResourceById(id);
        if (isMounted) {
          if (res.success && res.data) {
            setResource(res.data);
          } else {
            setError(res.error || 'Lesson not found');
          }
        }
      } catch (err) {
        if (isMounted) setError(err.message || 'Error loading lesson');
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    if (id) fetchResource();
    return () => {
      isMounted = false;
      stopSpeaking();
    };
  }, [id]);

  // Toggle Read Aloud
  const handleToggleSpeak = () => {
    if (isSpeaking) {
      stopSpeaking();
      setIsSpeaking(false);
    } else if (resource) {
      const cleanContent = resource.content.replace(/###/g, '').replace(/•/g, '').trim();
      const textToRead = `${resource.title}. Category: ${resource.category}. ${resource.description}. ${cleanContent}`;
      speak(textToRead);
      setIsSpeaking(true);
    }
  };

  // Mark Completed
  const handleMarkCompleted = async () => {
    if (!resource || resource.is_completed) return;
    try {
      setCompleting(true);
      const res = await learningService.markCompleted(resource.id);
      if (res.success) {
        setResource((prev) => ({ ...prev, is_completed: true }));
        if (soundAssistance) speak('Congratulations! Lesson marked as completed.');
        Alert.alert(
          'Lesson Completed! 🌟',
          'Great job completing this lesson. Keep building your skills for the examination!',
          [{ text: 'Continue Learning' }]
        );
      } else {
        Alert.alert('Error', res.error || 'Failed to update progress');
      }
    } catch (err) {
      Alert.alert('Error', err.message);
    } finally {
      setCompleting(false);
    }
  };

  const handleOpenExternal = async () => {
    if (!resource?.resource_url) return;
    try {
      const supported = await Linking.canOpenURL(resource.resource_url);
      if (supported) await Linking.openURL(resource.resource_url);
      else Alert.alert('Unable to open link', resource.resource_url);
    } catch (err) {
      Alert.alert('Error', err.message);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]}>
        <Header title="Learning Resource" showBack onBack={() => router.back()} />
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={theme.primary} />
          <Text style={styles.loadingText}>Loading lesson...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error || !resource) {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]}>
        <Header title="Lesson Details" showBack onBack={() => router.back()} />
        <View style={styles.centerContainer}>
          <AlertCircle size={44} color="#DC2626" />
          <Text style={styles.errorTitle}>Lesson Not Found</Text>
          <Text style={styles.errorSub}>{error || 'The requested lesson could not be loaded.'}</Text>
          <Button
            title="Back to Learning Center"
            variant="outline"
            size="md"
            onPress={() => router.back()}
            style={{ marginTop: 16 }}
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]}>
      <Header
        title={resource.category}
        subtitle={`${resource.estimated_duration} min • ${resource.difficulty}`}
        showBack
        onBack={() => {
          stopSpeaking();
          router.back();
        }}
        highContrast={highContrast}
        fontScale={fontScale}
        rightAction={
          <TouchableOpacity
            onPress={handleToggleSpeak}
            accessible={true}
            accessibilityRole="button"
            accessibilityLabel={isSpeaking ? 'Stop reading lesson aloud' : 'Read lesson aloud with voice assistant'}
            style={styles.headerBtn}
          >
            {isSpeaking ? (
              <VolumeX size={22} color="#DC2626" />
            ) : (
              <Volume2 size={22} color={theme.primary} />
            )}
          </TouchableOpacity>
        }
      />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Lesson Hero Card */}
        <Card style={styles.heroCard}>
          <View style={styles.badgeRow}>
            <View style={styles.catPill}>
              <Text style={styles.catPillText}>{resource.category}</Text>
            </View>
            {resource.is_completed ? (
              <View style={styles.completedPill}>
                <CheckCircle2 size={13} color="#059669" />
                <Text style={styles.completedPillText}>Completed</Text>
              </View>
            ) : null}
          </View>

          <Text style={[styles.lessonTitle, { color: theme.text, fontSize: 19 * fontScale }]}>
            {resource.title}
          </Text>

          <Text style={[styles.lessonDescription, { fontSize: 13 * fontScale }]}>
            {resource.description}
          </Text>

          {/* Audio Read-Aloud Banner Bar */}
          <TouchableOpacity
            onPress={handleToggleSpeak}
            style={[styles.audioBanner, isSpeaking && styles.audioBannerActive]}
            accessible={true}
            accessibilityRole="button"
            accessibilityLabel={isSpeaking ? 'Stop voice reading' : 'Listen to this lesson aloud'}
          >
            {isSpeaking ? (
              <>
                <VolumeX size={18} color="#DC2626" />
                <Text style={[styles.audioBannerText, { color: '#DC2626' }]}>
                  Reading Aloud Active... Tap to Stop
                </Text>
              </>
            ) : (
              <>
                <Volume2 size={18} color="#2457A6" />
                <Text style={styles.audioBannerText}>
                  Listen to this Lesson Aloud (Voice Assisted)
                </Text>
              </>
            )}
          </TouchableOpacity>
        </Card>

        {/* Structured Lesson Content Card */}
        <Card style={styles.contentCard}>
          <Text style={[styles.bodyContent, { fontSize: 14 * fontScale, lineHeight: 24 * fontScale }]}>
            {resource.content}
          </Text>
        </Card>

        {/* External Study Reference */}
        {resource.resource_url && (
          <TouchableOpacity
            onPress={handleOpenExternal}
            style={styles.externalLinkCard}
            accessible={true}
            accessibilityRole="button"
            accessibilityLabel="Open official syllabus reference link"
          >
            <View style={{ flex: 1 }}>
              <Text style={styles.externalLinkTitle}>Official Study Reference & Material</Text>
              <Text style={styles.externalLinkSub} numberOfLines={1}>{resource.resource_url}</Text>
            </View>
            <ExternalLink size={16} color="#2457A6" />
          </TouchableOpacity>
        )}

        {/* Practice Test Recommendation Card */}
        <Card style={styles.quizPromoCard}>
          <View style={styles.quizPromoHeader}>
            <Sparkles size={20} color="#0E635C" />
            <Text style={[styles.quizPromoTitle, { fontSize: 15 * fontScale }]}>
              Ready to Test Your Knowledge?
            </Text>
          </View>
          <Text style={styles.quizPromoSub}>
            Take our accessible mock tests to practice competitive questions under real timed conditions.
          </Text>
          <Button
            title="Attempt Mock Tests"
            variant="outline"
            size="md"
            icon={<Award size={16} color="#0E635C" />}
            onPress={() => router.push('/(tabs)/learn')}
            style={{ marginTop: 10, borderColor: '#99F6E4' }}
          />
        </Card>
      </ScrollView>

      {/* Floating Bottom Completion Bar */}
      <View style={styles.bottomBar}>
        <Button
          title={resource.is_completed ? 'Completed ✓' : completing ? 'Saving...' : 'Mark as Completed'}
          variant={resource.is_completed ? 'outline' : 'primary'}
          size="md"
          icon={<CheckCircle2 size={18} color={resource.is_completed ? '#059669' : '#FFFFFF'} />}
          onPress={handleMarkCompleted}
          disabled={resource.is_completed || completing}
          style={styles.completeBtn}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.md,
    paddingBottom: 90,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#172033',
    marginTop: 12,
  },
  errorSub: {
    color: '#64748B',
    fontSize: 13,
    textAlign: 'center',
    marginTop: 4,
  },
  headerBtn: {
    padding: 8,
    minWidth: 44,
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  heroCard: {
    marginBottom: Spacing.md,
    padding: Spacing.md,
  },
  badgeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  catPill: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  catPillText: {
    color: '#1D4ED8',
    fontSize: 11,
    fontWeight: '700',
  },
  completedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  completedPillText: {
    color: '#059669',
    fontSize: 11,
    fontWeight: '700',
  },
  lessonTitle: {
    fontWeight: '800',
    marginBottom: 6,
    lineHeight: 26,
  },
  lessonDescription: {
    color: '#475569',
    lineHeight: 18,
    marginBottom: 12,
  },
  audioBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingVertical: 10,
    borderRadius: 8,
  },
  audioBannerActive: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
  },
  audioBannerText: {
    color: '#2457A6',
    fontWeight: '700',
    fontSize: 13,
  },
  contentCard: {
    marginBottom: Spacing.md,
    padding: Spacing.lg,
  },
  bodyContent: {
    color: '#172033',
  },
  externalLinkCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: Spacing.md,
    borderRadius: 12,
    marginBottom: Spacing.md,
    gap: 10,
  },
  externalLinkTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#172033',
    marginBottom: 2,
  },
  externalLinkSub: {
    fontSize: 11,
    color: '#2457A6',
  },
  quizPromoCard: {
    marginBottom: Spacing.md,
    padding: Spacing.md,
    backgroundColor: '#F0FDFA',
    borderColor: '#99F6E4',
    borderWidth: 1.5,
  },
  quizPromoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  quizPromoTitle: {
    fontWeight: '800',
    color: '#0E635C',
  },
  quizPromoSub: {
    color: '#334155',
    fontSize: 12,
    lineHeight: 17,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 8,
  },
  completeBtn: {
    width: '100%',
  },
});
