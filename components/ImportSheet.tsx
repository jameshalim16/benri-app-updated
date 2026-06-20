import { FC, useState, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  Modal,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Animated,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Colors } from '../constants/Colors';
import { Typography } from '../constants/Typography';

interface ImportSheetProps {
  visible: boolean;
  onClose: () => void;
  onImport: (url: string) => void;
}

const YOUTUBE_URL_PATTERN = /^(https?:\/\/)?(www\.)?(youtube\.com\/(watch\?v=|shorts\/)|youtu\.be\/)[\w-]{11}/;

export const ImportSheet: FC<ImportSheetProps> = ({ visible, onClose, onImport }) => {
  const [url, setUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [urlError, setUrlError] = useState('');

  const validateUrl = (input: string): boolean => {
    if (!input.trim()) {
      setUrlError('Please enter a YouTube URL');
      return false;
    }
    if (!YOUTUBE_URL_PATTERN.test(input.trim())) {
      setUrlError('Please enter a valid YouTube video URL');
      return false;
    }
    setUrlError('');
    return true;
  };

  const handleImport = () => {
    if (!validateUrl(url)) return;

    setIsLoading(true);
    // Simulate async caption generation
    setTimeout(() => {
      setIsLoading(false);
      onImport(url.trim());
      setUrl('');
      setUrlError('');
      onClose();
    }, 1500);
  };

  const handleClose = () => {
    if (isLoading) return;
    setUrl('');
    setUrlError('');
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={handleClose}
      statusBarTranslucent
      accessibilityViewIsModal
    >
      <Pressable style={styles.overlay} onPress={handleClose} accessibilityLabel="Close import sheet">
        <KeyboardAvoidingView
          behavior={Platform.select({ ios: 'padding', android: undefined })}
          style={styles.keyboardView}
        >
          <Pressable style={styles.sheet} onPress={() => {}}>
            {/* Drag handle */}
            <View style={styles.handle} accessibilityElementsHidden />

            <Text style={styles.title} accessibilityRole="header">
              Import YouTube Video
            </Text>
            <Text style={styles.subtitle}>
              Paste a YouTube URL to auto-generate bilingual captions and start studying.
            </Text>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel} nativeID="urlLabel">
                YouTube URL
              </Text>
              <TextInput
                value={url}
                onChangeText={(text) => {
                  setUrl(text);
                  if (urlError) validateUrl(text);
                }}
                placeholder="https://youtube.com/watch?v=..."
                placeholderTextColor={Colors.textTertiary}
                style={[styles.input, urlError ? styles.inputError : undefined]}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="url"
                returnKeyType="done"
                onSubmitEditing={handleImport}
                accessible
                accessibilityLabel="YouTube URL input"
                accessibilityLabelledBy="urlLabel"
                accessibilityHint="Paste a YouTube video URL here"
                editable={!isLoading}
                textContentType="URL"
              />
              {urlError ? (
                <Text style={styles.errorText} accessibilityRole="alert" accessibilityLiveRegion="polite">
                  {urlError}
                </Text>
              ) : null}
            </View>

            <View style={styles.disclaimer}>
              <Text style={styles.disclaimerText}>
                Caption quality depends on YouTube's available tracks. Auto-generated captions may be inaccurate for casual speech.
              </Text>
            </View>

            <View style={styles.actions}>
              <Pressable
                style={styles.cancelButton}
                onPress={handleClose}
                accessibilityRole="button"
                accessibilityLabel="Cancel"
                disabled={isLoading}
              >
                <Text style={styles.cancelText}>Cancel</Text>
              </Pressable>

              <Pressable
                style={({ pressed }) => [
                  styles.importButton,
                  (!url.trim() || isLoading) && styles.importButtonDisabled,
                  pressed && styles.importButtonPressed,
                ]}
                onPress={handleImport}
                disabled={!url.trim() || isLoading}
                accessibilityRole="button"
                accessibilityLabel={isLoading ? 'Generating captions, please wait' : 'Import video'}
                accessibilityState={{ disabled: !url.trim() || isLoading, busy: isLoading }}
              >
                {isLoading ? (
                  <ActivityIndicator color="#FFFFFF" size="small" />
                ) : (
                  <Text style={styles.importText}>Import</Text>
                )}
              </Pressable>
            </View>
          </Pressable>
        </KeyboardAvoidingView>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  keyboardView: {
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: Platform.select({ ios: 40, android: 24 }),
    gap: 16,
  },
  handle: {
    width: 36,
    height: 4,
    backgroundColor: Colors.border,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 4,
  },
  title: {
    ...Typography.h3,
    color: Colors.textPrimary,
  },
  subtitle: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
    marginTop: -8,
  },
  inputGroup: {
    gap: 6,
  },
  inputLabel: {
    ...Typography.labelMedium,
    color: Colors.textPrimary,
  },
  input: {
    height: 48,
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    ...Typography.bodyMedium,
    color: Colors.textPrimary,
    backgroundColor: Colors.background,
  },
  inputError: {
    borderColor: Colors.error,
  },
  errorText: {
    ...Typography.caption,
    color: Colors.error,
  },
  disclaimer: {
    backgroundColor: Colors.primaryLight,
    borderRadius: 10,
    padding: 12,
  },
  disclaimerText: {
    ...Typography.caption,
    color: Colors.primaryDark,
    lineHeight: 18,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 4,
  },
  cancelButton: {
    flex: 1,
    height: 52,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelText: {
    ...Typography.labelLarge,
    color: Colors.textSecondary,
  },
  importButton: {
    flex: 2,
    height: 52,
    borderRadius: 14,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  importButtonDisabled: {
    backgroundColor: Colors.textTertiary,
    shadowOpacity: 0,
    elevation: 0,
  },
  importButtonPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.99 }],
  },
  importText: {
    ...Typography.labelLarge,
    color: Colors.textOnPrimary,
  },
});
