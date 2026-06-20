import { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  Switch,
  Alert,
  Platform,
  Linking,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '../../constants/Colors';
import { Typography } from '../../constants/Typography';

// User data shown in profile — never store unencrypted sensitive data (passwords, tokens) here.
// Auth tokens must use expo-secure-store (hardware-backed keychain/keystore).
const MOCK_USER = {
  displayName: 'James',
  email: 'j***@gmail.com', // Masked on display — never show full email without user action
  jlptGoal: 'N4',
  memberSince: 'June 2026',
  isPro: false,
};

const MOCK_STATS = {
  wordsLearned: 73,
  videosWatched: 12,
  streakDays: 7,
  reviewsCompleted: 48,
};

type SettingRowProps = {
  label: string;
  value?: string;
  onPress?: () => void;
  isDestructive?: boolean;
  accessibilityHint?: string;
  showChevron?: boolean;
  rightElement?: React.ReactNode;
};

function SettingRow({
  label,
  value,
  onPress,
  isDestructive,
  accessibilityHint,
  showChevron = true,
  rightElement,
}: SettingRowProps) {
  return (
    <Pressable
      style={({ pressed }) => [styles.settingRow, pressed && onPress && styles.settingRowPressed]}
      onPress={onPress}
      disabled={!onPress && !rightElement}
      accessibilityRole={onPress ? 'button' : 'none'}
      accessibilityLabel={value ? `${label}: ${value}` : label}
      accessibilityHint={accessibilityHint}
    >
      <Text style={[styles.settingLabel, isDestructive && styles.settingLabelDestructive]}>
        {label}
      </Text>
      <View style={styles.settingRight}>
        {rightElement ?? (
          <>
            {value && <Text style={styles.settingValue}>{value}</Text>}
            {onPress && showChevron && (
              <Text style={styles.chevron} accessibilityElementsHidden>›</Text>
            )}
          </>
        )}
      </View>
    </Pressable>
  );
}

function SettingGroup({ title, children }: { title?: string; children: React.ReactNode }) {
  return (
    <View style={styles.group}>
      {title && (
        <Text style={styles.groupTitle} accessibilityRole="header">{title}</Text>
      )}
      <View style={styles.groupCard}>{children}</View>
    </View>
  );
}

function Divider() {
  return <View style={styles.divider} accessibilityElementsHidden />;
}

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [analyticsEnabled, setAnalyticsEnabled] = useState(false);

  const handleChangeJlptGoal = () => {
    Alert.alert('JLPT Goal', 'Select your target level', [
      { text: 'N5 (Beginner)', onPress: () => {} },
      { text: 'N4', onPress: () => {} },
      { text: 'N3 (Intermediate)', onPress: () => {} },
      { text: 'N2', onPress: () => {} },
      { text: 'N1 (Advanced)', onPress: () => {} },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  const handleChangePassword = () => {
    // In production: navigate to a dedicated ChangePassword screen.
    // Password changes must be handled server-side over HTTPS.
    // Never log or store plaintext passwords — only send to the auth endpoint.
    Alert.alert(
      'Change Password',
      'A password reset link will be sent to your email address.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Send Reset Link', onPress: () => {} },
      ],
    );
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Account',
      'This will permanently delete your account, all your decks, progress, and imported videos. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete My Account',
          style: 'destructive',
          onPress: () => {
            // In production: call authenticated DELETE /api/v1/account endpoint.
            // Ensure tokens are removed from expo-secure-store after deletion.
            // Follow GDPR Art. 17 right-to-erasure obligations.
            Alert.alert('Account deleted', 'Your data has been removed.');
          },
        },
      ],
    );
  };

  const handleExportData = () => {
    Alert.alert(
      'Export My Data',
      'We\'ll prepare a JSON export of your decks, flashcards, and study history. You\'ll receive a download link at your email.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Request Export', onPress: () => {} },
      ],
    );
  };

  const handleSignOut = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: () => {
          // In production: clear auth token from expo-secure-store here.
          // import * as SecureStore from 'expo-secure-store';
          // await SecureStore.deleteItemAsync('auth_token');
        },
      },
    ]);
  };

  const handlePrivacyPolicy = () => {
    // Open privacy policy URL — required for App Store / Google Play compliance.
    Linking.openURL('https://benri.app/privacy').catch(() => {
      Alert.alert('Could not open the page. Please visit benri.app/privacy.');
    });
  };

  const handleTerms = () => {
    Linking.openURL('https://benri.app/terms').catch(() => {
      Alert.alert('Could not open the page. Please visit benri.app/terms.');
    });
  };

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.screenTitle} accessibilityRole="header">Profile</Text>
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 100 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Avatar & identity */}
        <View style={styles.avatarSection} accessibilityLabel={`Profile: ${MOCK_USER.displayName}`}>
          <View style={styles.avatar} accessibilityElementsHidden>
            <Text style={styles.avatarText}>
              {MOCK_USER.displayName.charAt(0).toUpperCase()}
            </Text>
          </View>
          <View style={styles.identity}>
            <Text style={styles.displayName}>{MOCK_USER.displayName}</Text>
            <Text style={styles.email}>{MOCK_USER.email}</Text>
            <Text style={styles.memberSince}>Member since {MOCK_USER.memberSince}</Text>
          </View>
          {!MOCK_USER.isPro && (
            <Pressable
              style={styles.upgradeBadge}
              onPress={() => Alert.alert('Benri Pro', 'Upgrade to Pro for unlimited imports, decks, and offline access.')}
              accessibilityRole="button"
              accessibilityLabel="Upgrade to Benri Pro"
            >
              <Text style={styles.upgradeBadgeText}>⭐ Pro</Text>
            </Pressable>
          )}
        </View>

        {/* Stats */}
        <View style={styles.statsRow} accessibilityLabel="Your learning stats">
          {[
            { label: 'Words', value: MOCK_STATS.wordsLearned, icon: '📖' },
            { label: 'Videos', value: MOCK_STATS.videosWatched, icon: '▶️' },
            { label: 'Streak', value: `${MOCK_STATS.streakDays}d`, icon: '🔥' },
            { label: 'Reviews', value: MOCK_STATS.reviewsCompleted, icon: '🗂' },
          ].map(({ label, value, icon }) => (
            <View
              key={label}
              style={styles.statItem}
              accessibilityLabel={`${label}: ${value}`}
            >
              <Text style={styles.statIcon} accessibilityElementsHidden>{icon}</Text>
              <Text style={styles.statValue}>{value}</Text>
              <Text style={styles.statLabel}>{label}</Text>
            </View>
          ))}
        </View>

        {/* Study settings */}
        <SettingGroup title="Study">
          <SettingRow
            label="JLPT Goal"
            value={MOCK_USER.jlptGoal}
            onPress={handleChangeJlptGoal}
            accessibilityHint="Change your target JLPT level"
          />
          <Divider />
          <SettingRow
            label="Daily Review Reminder"
            showChevron={false}
            rightElement={
              <Switch
                value={notificationsEnabled}
                onValueChange={setNotificationsEnabled}
                trackColor={{ false: Colors.border, true: Colors.primary }}
                thumbColor={Platform.OS === 'android' ? Colors.surface : undefined}
                accessibilityLabel="Daily review reminder"
                accessibilityRole="switch"
                accessibilityState={{ checked: notificationsEnabled }}
              />
            }
          />
        </SettingGroup>

        {/* Account */}
        <SettingGroup title="Account">
          <SettingRow
            label="Change Password"
            onPress={handleChangePassword}
            accessibilityHint="Sends a password reset link to your email"
          />
          <Divider />
          <SettingRow
            label="Export My Data"
            onPress={handleExportData}
            accessibilityHint="Download all your decks, cards, and progress as JSON"
          />
        </SettingGroup>

        {/* Privacy */}
        <SettingGroup title="Privacy">
          <SettingRow
            label="Share Anonymous Analytics"
            showChevron={false}
            rightElement={
              <Switch
                value={analyticsEnabled}
                onValueChange={setAnalyticsEnabled}
                trackColor={{ false: Colors.border, true: Colors.primary }}
                thumbColor={Platform.OS === 'android' ? Colors.surface : undefined}
                accessibilityLabel="Share anonymous analytics"
                accessibilityRole="switch"
                accessibilityState={{ checked: analyticsEnabled }}
              />
            }
          />
          <Divider />
          <SettingRow
            label="Privacy Policy"
            onPress={handlePrivacyPolicy}
            accessibilityHint="Opens privacy policy in browser"
          />
          <Divider />
          <SettingRow
            label="Terms of Service"
            onPress={handleTerms}
            accessibilityHint="Opens terms of service in browser"
          />
        </SettingGroup>

        {/* What we collect — transparency notice required by App Store guidelines */}
        <View style={styles.dataNotice} accessibilityLabel="Data collection notice">
          <Text style={styles.dataNoticeTitle}>What Benri collects</Text>
          <Text style={styles.dataNoticeText}>
            We store your flashcard decks and review history to power your SRS schedule.
            We never sell your personal data. Auth tokens are stored in your device's
            secure hardware keychain and are never transmitted in plain text.
            {'\n\n'}
            Analytics (when enabled) are anonymised and do not include personal identifiers.
          </Text>
        </View>

        {/* Danger zone */}
        <SettingGroup>
          <SettingRow
            label="Sign Out"
            onPress={handleSignOut}
            isDestructive
            showChevron={false}
            accessibilityHint="Signs you out of your Benri account"
          />
          <Divider />
          <SettingRow
            label="Delete Account"
            onPress={handleDeleteAccount}
            isDestructive
            showChevron={false}
            accessibilityHint="Permanently deletes your account and all data"
          />
        </SettingGroup>

        <Text style={styles.version}>Benri v1.0.0</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  screenTitle: {
    ...Typography.h2,
    color: Colors.textPrimary,
  },
  content: {
    paddingHorizontal: 20,
    gap: 16,
  },

  // Avatar section
  avatarSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  avatarText: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  identity: {
    flex: 1,
    gap: 2,
  },
  displayName: {
    ...Typography.h4,
    color: Colors.textPrimary,
  },
  email: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
  },
  memberSince: {
    ...Typography.caption,
    color: Colors.textTertiary,
    marginTop: 2,
  },
  upgradeBadge: {
    backgroundColor: '#FEF9C3',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  upgradeBadgeText: {
    ...Typography.labelSmall,
    color: '#B45309',
    fontWeight: '700',
  },

  // Stats
  statsRow: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 16,
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
    gap: 4,
  },
  statIcon: {
    fontSize: 20,
  },
  statValue: {
    ...Typography.h3,
    color: Colors.textPrimary,
  },
  statLabel: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },

  // Settings groups
  group: {
    gap: 6,
  },
  groupTitle: {
    ...Typography.labelSmall,
    color: Colors.textTertiary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    paddingHorizontal: 4,
  },
  groupCard: {
    backgroundColor: Colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    minHeight: 52,
  },
  settingRowPressed: {
    backgroundColor: Colors.surfaceElevated,
  },
  settingLabel: {
    ...Typography.bodyMedium,
    color: Colors.textPrimary,
    flex: 1,
  },
  settingLabelDestructive: {
    color: Colors.error,
  },
  settingRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  settingValue: {
    ...Typography.bodyMedium,
    color: Colors.textSecondary,
  },
  chevron: {
    fontSize: 20,
    color: Colors.textTertiary,
    fontWeight: '400',
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: Colors.border,
    marginHorizontal: 16,
  },

  // Data notice
  dataNotice: {
    backgroundColor: Colors.surfaceElevated,
    borderRadius: 12,
    padding: 14,
    gap: 6,
  },
  dataNoticeTitle: {
    ...Typography.labelMedium,
    color: Colors.textSecondary,
  },
  dataNoticeText: {
    ...Typography.caption,
    color: Colors.textTertiary,
    lineHeight: 18,
  },

  version: {
    ...Typography.caption,
    color: Colors.textTertiary,
    textAlign: 'center',
    paddingVertical: 8,
  },
});
