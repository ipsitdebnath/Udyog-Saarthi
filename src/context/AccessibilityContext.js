import React, { createContext, useContext, useState, useEffect } from 'react';
import * as Speech from 'expo-speech';
import storage from '../utils/storage';
import { Colors } from '../constants/Colors';

const AccessibilityContext = createContext({
  fontScale: 1,
  highContrast: false,
  soundAssistance: false,
  speechRate: 1.0,
  setSpeechRate: () => {},
  increaseFontSize: () => {},
  decreaseFontSize: () => {},
  toggleHighContrast: () => {},
  toggleSoundAssistance: () => {},
  resetSettings: () => {},
  speak: () => {},
  stopSpeaking: () => {},
  themeColors: Colors.light,
});

export const AccessibilityProvider = ({ children }) => {
  const [fontScale, setFontScale] = useState(1);
  const [highContrast, setHighContrast] = useState(false);
  const [soundAssistance, setSoundAssistance] = useState(false);
  const [speechRate, setSpeechRateState] = useState(1.0);

  // Restore saved accessibility settings
  useEffect(() => {
    const loadSettings = async () => {
      try {
        const saved = await storage.getItem(storage.KEYS.ACCESSIBILITY_SETTINGS);
        if (saved) {
          if (typeof saved.fontScale === 'number') setFontScale(saved.fontScale);
          if (typeof saved.highContrast === 'boolean') setHighContrast(saved.highContrast);
          if (typeof saved.soundAssistance === 'boolean') setSoundAssistance(saved.soundAssistance);
          if (typeof saved.speechRate === 'number') setSpeechRateState(saved.speechRate);
        }
      } catch (err) {
        console.warn('Failed to load accessibility settings:', err);
      }
    };
    loadSettings();
  }, []);

  // Save settings on update
  const persist = async (newScale, newContrast, newSound, newRate = speechRate) => {
    try {
      await storage.setItem(storage.KEYS.ACCESSIBILITY_SETTINGS, {
        fontScale: newScale,
        highContrast: newContrast,
        soundAssistance: newSound,
        speechRate: newRate,
      });
    } catch (err) {
      console.warn('Failed to persist accessibility settings:', err);
    }
  };

  const setSpeechRate = (rate) => {
    const validRate = Number(rate) || 1.0;
    setSpeechRateState(validRate);
    persist(fontScale, highContrast, soundAssistance, validRate);
    if (soundAssistance) {
      speak(`Speech speed set to ${validRate}x`);
    }
  };

  const increaseFontSize = () => {
    setFontScale((prev) => {
      const next = prev < 1.4 ? Math.round((prev + 0.1) * 10) / 10 : prev;
      persist(next, highContrast, soundAssistance);
      if (soundAssistance) speak(`Text size increased to ${Math.round(next * 100)} percent`);
      return next;
    });
  };

  const decreaseFontSize = () => {
    setFontScale((prev) => {
      const next = prev > 0.9 ? Math.round((prev - 0.1) * 10) / 10 : prev;
      persist(next, highContrast, soundAssistance);
      if (soundAssistance) speak(`Text size decreased to ${Math.round(next * 100)} percent`);
      return next;
    });
  };

  const toggleHighContrast = () => {
    setHighContrast((prev) => {
      const next = !prev;
      persist(fontScale, next, soundAssistance);
      if (soundAssistance) speak(next ? 'High contrast mode enabled' : 'High contrast mode disabled');
      return next;
    });
  };

  const toggleSoundAssistance = () => {
    setSoundAssistance((prev) => {
      const next = !prev;
      persist(fontScale, highContrast, next);
      if (next) {
        speak('Voice audio assistance is now turned on.');
      } else {
        Speech.stop();
      }
      return next;
    });
  };

  const resetSettings = () => {
    setFontScale(1);
    setHighContrast(false);
    setSoundAssistance(false);
    setSpeechRateState(1.0);
    persist(1, false, false, 1.0);
    Speech.stop();
  };

  const speak = (text, customRate = null) => {
    if (!text) return;
    try {
      Speech.stop();
      Speech.speak(text, {
        language: 'en-IN',
        pitch: 1.0,
        rate: customRate !== null ? customRate : speechRate,
      });
    } catch (e) {
      console.warn('Expo Speech error:', e);
    }
  };

  const stopSpeaking = () => {
    try {
      Speech.stop();
    } catch (e) {
      console.warn('Expo Speech stop error:', e);
    }
  };

  const themeColors = highContrast ? Colors.highContrast : Colors.light;

  return (
    <AccessibilityContext.Provider
      value={{
        fontScale,
        highContrast,
        soundAssistance,
        speechRate,
        setSpeechRate,
        increaseFontSize,
        decreaseFontSize,
        toggleHighContrast,
        toggleSoundAssistance,
        resetSettings,
        speak,
        stopSpeaking,
        themeColors,
      }}
    >
      {children}
    </AccessibilityContext.Provider>
  );
};

export const useAccessibility = () => {
  const context = useContext(AccessibilityContext);
  if (!context) {
    throw new Error('useAccessibility must be used within an AccessibilityProvider');
  }
  return context;
};

export default AccessibilityContext;
