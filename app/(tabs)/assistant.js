import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  ScrollView,
  Alert,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Bot,
  Send,
  Volume2,
  VolumeX,
  Trash2,
  Sparkles,
  ArrowRight,
  User,
  HelpCircle,
  RotateCcw,
  Clock,
  CheckCheck,
  AlertCircle,
} from 'lucide-react-native';
import Header from '../../src/components/common/Header';
import { useAccessibility } from '../../src/context/AccessibilityContext';
import assistantService from '../../src/services/assistantService';
import { Colors, BorderRadius, Spacing } from '../../src/constants/Colors';

const SUGGESTED_QUESTIONS = [
  'Find jobs suitable for my education',
  'Explain how to apply for a government job',
  'What documents do I need?',
  'Help me prepare for an examination',
  'Explain disability reservation in simple language',
  'How can I request workplace support?',
];

const WELCOME_MESSAGE = {
  id: 'welcome-msg',
  role: 'assistant',
  content:
    'Hello! I am Saarthi, your employment assistant. I can help you understand job opportunities, prepare for examinations and explore career options. What would you like help with today?',
  suggestedActions: [
    'Find jobs suitable for my education',
    'Explain how to apply for a government job',
    'Explain disability reservation in simple language',
  ],
  timestamp: new Date().toISOString(),
};

export default function AssistantScreen() {
  const { fontScale, highContrast, soundAssistance, speak, stopSpeaking } = useAccessibility();
  const theme = highContrast ? Colors.highContrast : Colors.light;

  const [messages, setMessages] = useState([WELCOME_MESSAGE]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [speakingMessageId, setSpeakingMessageId] = useState(null);

  const flatListRef = useRef(null);

  // Load past conversation history
  const fetchHistory = async () => {
    try {
      const res = await assistantService.getHistory();
      if (res.success && Array.isArray(res.data) && res.data.length > 0) {
        setMessages([WELCOME_MESSAGE, ...res.data]);
      }
    } catch (err) {
      console.warn('Error loading assistant history:', err);
    }
  };

  useEffect(() => {
    let isMounted = true;
    fetchHistory();
    return () => {
      isMounted = false;
      stopSpeaking();
    };
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchHistory();
    setRefreshing(false);
  };

  // Send query with in-flight state tracking (Criterion 4: sending -> delivered -> failed)
  const handleSend = async (textToSend, retryMessageId = null) => {
    const query = (textToSend || inputText).trim();
    if (!query || loading) return;

    let msgId = retryMessageId;
    if (!retryMessageId) {
      msgId = 'usr-' + Date.now();
      const userMessage = {
        id: msgId,
        role: 'user',
        content: query,
        status: 'sending',
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, userMessage]);
      setInputText('');
    } else {
      // Retrying existing failed message
      setMessages((prev) =>
        prev.map((m) => (m.id === retryMessageId ? { ...m, status: 'sending' } : m))
      );
    }

    setLoading(true);

    try {
      const res = await assistantService.sendMessage(query);
      if (res.success && res.reply) {
        // Mark user message as delivered
        setMessages((prev) =>
          prev.map((m) => (m.id === msgId ? { ...m, status: 'delivered' } : m))
        );

        const assistantMessage = {
          id: 'asst-' + Date.now(),
          role: 'assistant',
          content: res.reply,
          status: 'delivered',
          suggestedActions: res.suggestedActions || [],
          timestamp: new Date().toISOString(),
        };

        setMessages((prev) => [...prev, assistantMessage]);

        // Auto-read aloud if sound assistance is turned on
        if (soundAssistance) {
          speak(res.reply);
          setSpeakingMessageId(assistantMessage.id);
        }
      } else {
        // Mark user message as failed
        setMessages((prev) =>
          prev.map((m) => (m.id === msgId ? { ...m, status: 'failed' } : m))
        );

        const errorMessage = {
          id: 'err-' + Date.now(),
          role: 'assistant',
          content: res.error || 'I encountered an error connecting to Saarthi AI. Please try again.',
          isError: true,
          suggestedActions: ['Retry Question', 'Find jobs suitable for my education'],
          timestamp: new Date().toISOString(),
        };
        setMessages((prev) => [...prev, errorMessage]);
      }
    } catch (err) {
      // Mark user message as failed
      setMessages((prev) =>
        prev.map((m) => (m.id === msgId ? { ...m, status: 'failed' } : m))
      );

      setMessages((prev) => [
        ...prev,
        {
          id: 'err-' + Date.now(),
          role: 'assistant',
          content: 'Unable to reach the assistant service. Please check your network connection.',
          isError: true,
          timestamp: new Date().toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  // Toggle Read Aloud for a specific message
  const handleToggleSpeak = (msg) => {
    if (speakingMessageId === msg.id) {
      stopSpeaking();
      setSpeakingMessageId(null);
    } else {
      stopSpeaking();
      speak(msg.content);
      setSpeakingMessageId(msg.id);
    }
  };

  // Clear conversation
  const handleClearHistory = () => {
    Alert.alert(
      'Clear Conversation',
      'Are you sure you want to clear your current conversation with Saarthi AI?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: async () => {
            stopSpeaking();
            setSpeakingMessageId(null);
            setMessages([WELCOME_MESSAGE]);
            await assistantService.clearHistory();
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]}>
      <Header
        title="Saarthi AI Assistant"
        subtitle="Accessible Employment Guidance & Career Advisor"
        highContrast={highContrast}
        fontScale={fontScale}
        rightAction={
          messages.length > 1 ? (
            <TouchableOpacity
              onPress={handleClearHistory}
              accessible={true}
              accessibilityRole="button"
              accessibilityLabel="Clear conversation history"
              style={styles.headerBtn}
            >
              <Trash2 size={20} color="#DC2626" />
            </TouchableOpacity>
          ) : null
        }
      />

      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 88 : 0}
      >
        {/* Messages List */}
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.messageList}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={['#2457A6']}
              tintColor="#2457A6"
            />
          }
          renderItem={({ item }) => {
            const isUser = item.role === 'user';
            const isSpeaking = speakingMessageId === item.id;

            return (
              <View
                style={[
                  styles.messageRow,
                  isUser ? styles.messageRowUser : styles.messageRowAssistant,
                ]}
              >
                {!isUser && (
                  <View style={styles.assistantAvatar}>
                    <Bot size={18} color="#FFFFFF" />
                  </View>
                )}

                <View
                  style={[
                    styles.bubble,
                    isUser ? styles.bubbleUser : styles.bubbleAssistant,
                    item.isError && styles.bubbleError,
                    highContrast && styles.bubbleHighContrast,
                  ]}
                >
                  <Text
                    style={[
                      styles.messageText,
                      isUser ? styles.messageTextUser : styles.messageTextAssistant,
                      { fontSize: 14 * fontScale, lineHeight: 22 * fontScale },
                    ]}
                  >
                    {item.content}
                  </Text>

                  {/* Message In-Flight / Delivered Status for User (Criterion 4) */}
                  {isUser && item.status && (
                    <View style={styles.userStatusRow}>
                      {item.status === 'sending' && (
                        <View style={styles.statusIndicator}>
                          <Clock size={11} color="#CBD5E1" />
                          <Text style={styles.statusText}>Sending...</Text>
                        </View>
                      )}
                      {item.status === 'delivered' && (
                        <View style={styles.statusIndicator}>
                          <CheckCheck size={11} color="#A7F3D0" />
                          <Text style={[styles.statusText, { color: '#A7F3D0' }]}>Delivered</Text>
                        </View>
                      )}
                      {item.status === 'failed' && (
                        <TouchableOpacity
                          onPress={() => handleSend(item.content, item.id)}
                          style={styles.retryIndicator}
                          accessible={true}
                          accessibilityRole="button"
                          accessibilityLabel="Message sending failed. Tap to retry."
                        >
                          <AlertCircle size={12} color="#FCA5A5" />
                          <Text style={styles.retryText}>Failed • Tap to retry</Text>
                        </TouchableOpacity>
                      )}
                    </View>
                  )}

                  {/* Message Bottom Controls for Assistant */}
                  {!isUser && (
                    <View style={styles.assistantControlsRow}>
                      <TouchableOpacity
                        onPress={() => handleToggleSpeak(item)}
                        accessible={true}
                        accessibilityRole="button"
                        accessibilityLabel={isSpeaking ? 'Stop read aloud' : 'Read message aloud'}
                        style={styles.speakBtn}
                      >
                        {isSpeaking ? (
                          <>
                            <VolumeX size={15} color="#DC2626" />
                            <Text style={[styles.speakBtnText, { color: '#DC2626' }]}>Stop</Text>
                          </>
                        ) : (
                          <>
                            <Volume2 size={15} color="#2457A6" />
                            <Text style={styles.speakBtnText}>Read Aloud</Text>
                          </>
                        )}
                      </TouchableOpacity>
                    </View>
                  )}

                  {/* Suggested Action Chips */}
                  {!isUser && item.suggestedActions && item.suggestedActions.length > 0 && (
                    <View style={styles.suggestedActionsBox}>
                      <Text style={styles.suggestedLabel}>Suggested next questions:</Text>
                      <View style={styles.actionPillsWrap}>
                        {item.suggestedActions.map((action, idx) => (
                          <TouchableOpacity
                            key={idx}
                            onPress={() => handleSend(action)}
                            style={styles.actionPill}
                            accessible={true}
                            accessibilityRole="button"
                            accessibilityLabel={`Ask: ${action}`}
                          >
                            <Sparkles size={11} color="#2457A6" />
                            <Text style={styles.actionPillText}>{action}</Text>
                          </TouchableOpacity>
                        ))}
                      </View>
                    </View>
                  )}
                </View>

                {isUser && (
                  <View style={styles.userAvatar}>
                    <User size={16} color="#FFFFFF" />
                  </View>
                )}
              </View>
            );
          }}
          ListFooterComponent={
            loading ? (
              <View style={styles.typingContainer}>
                <View style={styles.assistantAvatar}>
                  <Bot size={18} color="#FFFFFF" />
                </View>
                <View style={styles.typingBubble}>
                  <ActivityIndicator size="small" color="#2457A6" />
                  <Text style={styles.typingText}>Saarthi is typing guidance...</Text>
                </View>
              </View>
            ) : null
          }
        />

        {/* Suggested Questions Horizontal Bar (visible when initial) */}
        {messages.length <= 2 && (
          <View style={styles.quickQuestionsContainer}>
            <Text style={styles.quickQuestionsHeading}>Common Questions for Saarthi:</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.quickQuestionsScroll}>
              {SUGGESTED_QUESTIONS.map((q, i) => (
                <TouchableOpacity
                  key={i}
                  onPress={() => handleSend(q)}
                  style={styles.quickQuestionChip}
                  accessible={true}
                  accessibilityRole="button"
                  accessibilityLabel={`Ask: ${q}`}
                >
                  <Text style={styles.quickQuestionText}>{q}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Input Bar */}
        <View style={styles.inputBar}>
          <TextInput
            value={inputText}
            onChangeText={setInputText}
            placeholder="Ask Saarthi about jobs, exams, or accommodations..."
            placeholderTextColor="#94A3B8"
            style={[styles.textInput, { fontSize: 14 * fontScale }]}
            multiline={false}
            returnKeyType="send"
            onSubmitEditing={() => handleSend()}
            accessible={true}
            accessibilityLabel="Message to Saarthi AI"
            accessibilityHint="Type your career or employment question here"
          />

          <TouchableOpacity
            onPress={() => handleSend()}
            disabled={loading || inputText.trim() === ''}
            accessible={true}
            accessibilityRole="button"
            accessibilityLabel="Send message"
            style={[
              styles.sendButton,
              (!inputText.trim() || loading) && styles.sendButtonDisabled,
            ]}
          >
            <Send size={18} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  keyboardContainer: {
    flex: 1,
  },
  headerBtn: {
    padding: 8,
    minWidth: 44,
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  messageList: {
    padding: Spacing.md,
    paddingBottom: Spacing.lg,
  },
  messageRow: {
    flexDirection: 'row',
    marginBottom: Spacing.md,
    alignItems: 'flex-start',
    gap: 8,
  },
  messageRowUser: {
    justifyContent: 'flex-end',
  },
  messageRowAssistant: {
    justifyContent: 'flex-start',
  },
  assistantAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#2457A6',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 2,
  },
  userAvatar: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#0E635C',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 2,
  },
  bubble: {
    maxWidth: '82%',
    padding: 12,
    borderRadius: 16,
  },
  bubbleUser: {
    backgroundColor: '#2457A6',
    borderBottomRightRadius: 4,
  },
  bubbleAssistant: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderBottomLeftRadius: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  bubbleError: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
  },
  bubbleHighContrast: {
    borderWidth: 2,
    borderColor: '#000000',
  },
  messageText: {
    letterSpacing: 0.1,
  },
  messageTextUser: {
    color: '#FFFFFF',
    fontWeight: '500',
  },
  messageTextAssistant: {
    color: '#172033',
  },
  assistantControlsRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingTop: 6,
  },
  speakBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: '#EFF6FF',
  },
  speakBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#2457A6',
  },
  suggestedActionsBox: {
    marginTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingTop: 8,
  },
  suggestedLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#64748B',
    marginBottom: 6,
  },
  actionPillsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  actionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: BorderRadius.full,
  },
  actionPillText: {
    color: '#2457A6',
    fontSize: 11,
    fontWeight: '600',
  },
  typingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginVertical: 8,
  },
  typingBubble: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 16,
  },
  typingText: {
    color: '#64748B',
    fontSize: 12,
    fontStyle: 'italic',
  },
  quickQuestionsContainer: {
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    paddingVertical: 8,
  },
  quickQuestionsHeading: {
    fontSize: 11,
    fontWeight: '700',
    color: '#64748B',
    marginHorizontal: Spacing.md,
    marginBottom: 6,
  },
  quickQuestionsScroll: {
    paddingHorizontal: Spacing.md,
    gap: 8,
  },
  quickQuestionChip: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: BorderRadius.full,
  },
  quickQuestionText: {
    color: '#1D4ED8',
    fontSize: 12,
    fontWeight: '600',
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    paddingHorizontal: Spacing.md,
    paddingVertical: 10,
    gap: 10,
  },
  textInput: {
    flex: 1,
    minHeight: 46,
    maxHeight: 100,
    backgroundColor: '#F8FAFC',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    borderRadius: 23,
    paddingHorizontal: 16,
    color: '#172033',
  },
  sendButton: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#2457A6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: '#CBD5E1',
  },
  userStatusRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    marginTop: 4,
  },
  statusIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '500',
    color: '#E2E8F0',
  },
  retryIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(239, 68, 68, 0.25)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  retryText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FCA5A5',
  },
});
