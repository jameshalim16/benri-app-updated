import { Tabs } from 'expo-router';
import { Platform, View, Text, StyleSheet } from 'react-native';
import { Colors } from '../../constants/Colors';
import { MOCK_DUE_CARDS } from '../../constants/MockData';

function TabIcon({ focused, color, label, icon }: { focused: boolean; color: string; label: string; icon: string }) {
  return (
    <View style={styles.tabIconContainer} accessibilityLabel={label}>
      <Text style={[styles.tabIconEmoji, { opacity: focused ? 1 : 0.5 }]}>{icon}</Text>
      <Text style={[styles.tabLabel, { color }]} numberOfLines={1}>{label}</Text>
    </View>
  );
}

function ReviewTabIcon({ focused, color }: { focused: boolean; color: string }) {
  const dueCount = MOCK_DUE_CARDS.length;
  return (
    <View style={styles.tabIconContainer} accessibilityLabel={`Review, ${dueCount} cards due`}>
      <View style={styles.badgeWrapper}>
        <Text style={[styles.tabIconEmoji, { opacity: focused ? 1 : 0.5 }]}>🗂</Text>
        {dueCount > 0 && (
          <View style={styles.badge} accessibilityElementsHidden>
            <Text style={styles.badgeText}>{dueCount > 99 ? '99+' : dueCount}</Text>
          </View>
        )}
      </View>
      <Text style={[styles.tabLabel, { color }]} numberOfLines={1}>Review</Text>
    </View>
  );
}

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarActiveTintColor: Colors.tabBarActive,
        tabBarInactiveTintColor: Colors.tabBarInactive,
        tabBarShowLabel: false,
        tabBarHideOnKeyboard: true,
        tabBarAccessibilityLabel: 'Main navigation',
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ focused, color }) => (
            <TabIcon focused={focused} color={color as string} label="Home" icon="🏠" />
          ),
          tabBarAccessibilityLabel: 'Home tab',
        }}
      />
      <Tabs.Screen
        name="library"
        options={{
          title: 'Library',
          tabBarIcon: ({ focused, color }) => (
            <TabIcon focused={focused} color={color as string} label="Library" icon="📚" />
          ),
          tabBarAccessibilityLabel: 'Library tab',
        }}
      />
      <Tabs.Screen
        name="review"
        options={{
          title: 'Review',
          tabBarIcon: ({ focused, color }) => (
            <ReviewTabIcon focused={focused} color={color as string} />
          ),
          tabBarAccessibilityLabel: 'Review tab',
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ focused, color }) => (
            <TabIcon focused={focused} color={color as string} label="Profile" icon="👤" />
          ),
          tabBarAccessibilityLabel: 'Profile tab',
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: Colors.tabBar,
    borderTopColor: Colors.tabBarBorder,
    borderTopWidth: StyleSheet.hairlineWidth,
    height: Platform.select({ ios: 84, android: 64 }),
    paddingBottom: Platform.select({ ios: 28, android: 8 }),
    paddingTop: 8,
    elevation: 8,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 1,
    shadowRadius: 8,
  },
  tabIconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    minWidth: 48,
    minHeight: 44,
  },
  tabIconEmoji: {
    fontSize: 22,
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 0.2,
  },
  badgeWrapper: {
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -8,
    backgroundColor: Colors.primary,
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
    borderWidth: 1.5,
    borderColor: Colors.tabBar,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
    lineHeight: 14,
  },
});
