import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { BookOpen, Clock, CheckCircle2, ArrowRight } from 'lucide-react-native';
import Card from '../common/Card';
import { Colors, BorderRadius, Spacing } from '../../constants/Colors';

export default function LearningResourceCard({
  resource,
  fontScale = 1,
  highContrast = false,
}) {
  const router = useRouter();
  const theme = highContrast ? Colors.highContrast : Colors.light;

  const handlePress = () => {
    router.push(`/learning/${resource.id}`);
  };

  const getDifficultyColor = (diff) => {
    switch ((diff || '').toLowerCase()) {
      case 'beginner':
        return { bg: '#ECFDF5', text: '#065F46', border: '#A7F3D0' };
      case 'intermediate':
        return { bg: '#EFF6FF', text: '#1D4ED8', border: '#BFDBFE' };
      case 'advanced':
        return { bg: '#FEF3C7', text: '#B45309', border: '#FDE68A' };
      default:
        return { bg: '#F1F5F9', text: '#475569', border: '#CBD5E1' };
    }
  };

  const diffBadge = getDifficultyColor(resource.difficulty);

  return (
    <Card
      style={[styles.card, resource.is_completed && styles.cardCompleted]}
      highContrast={highContrast}
      onPress={handlePress}
      accessibilityLabel={`${resource.title}. Category: ${resource.category}. Difficulty: ${resource.difficulty}. Duration: ${resource.estimated_duration} minutes. ${resource.is_completed ? 'Completed' : 'Not yet completed'}`}
    >
      {/* Top Meta Row */}
      <View style={styles.topRow}>
        <View style={styles.catPill}>
          <Text style={styles.catText}>{resource.category}</Text>
        </View>

        <View style={styles.rightCluster}>
          <View
            style={[
              styles.diffPill,
              { backgroundColor: diffBadge.bg, borderColor: diffBadge.border },
            ]}
          >
            <Text style={[styles.diffText, { color: diffBadge.text }]}>
              {resource.difficulty}
            </Text>
          </View>

          {resource.is_completed && (
            <View style={styles.completedBadge}>
              <CheckCircle2 size={14} color="#059669" />
              <Text style={styles.completedText}>Completed</Text>
            </View>
          )}
        </View>
      </View>

      {/* Lesson Title */}
      <Text
        style={[
          styles.title,
          { color: theme.text, fontSize: 16 * fontScale },
        ]}
      >
        {resource.title}
      </Text>

      {/* Short Description */}
      <Text
        numberOfLines={2}
        style={[
          styles.description,
          { color: theme.textSecondary, fontSize: 13 * fontScale },
        ]}
      >
        {resource.description}
      </Text>

      {/* Footer Meta Row */}
      <View style={styles.footerRow}>
        <View style={styles.durationRow}>
          <Clock size={13} color="#64748B" />
          <Text style={styles.durationText}>
            {resource.estimated_duration} min read
          </Text>
        </View>

        <View style={styles.startBtn}>
          <Text style={[styles.startBtnText, { color: theme.primary }]}>
            {resource.is_completed ? 'Review Lesson' : 'Start Lesson'}
          </Text>
          <ArrowRight size={14} color={theme.primary} />
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: Spacing.md,
    padding: Spacing.md,
  },
  cardCompleted: {
    borderColor: '#A7F3D0',
    backgroundColor: '#FCFDFD',
  },
  topRow: {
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
  catText: {
    color: '#1D4ED8',
    fontSize: 11,
    fontWeight: '700',
  },
  rightCluster: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  diffPill: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
  },
  diffText: {
    fontSize: 10,
    fontWeight: '700',
  },
  completedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  completedText: {
    color: '#059669',
    fontSize: 10,
    fontWeight: '700',
  },
  title: {
    fontWeight: '700',
    marginBottom: 4,
    lineHeight: 22,
  },
  description: {
    lineHeight: 18,
    marginBottom: 10,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingTop: 8,
  },
  durationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  durationText: {
    color: '#64748B',
    fontSize: 12,
    fontWeight: '500',
  },
  startBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  startBtnText: {
    fontWeight: '700',
    fontSize: 12,
  },
});
