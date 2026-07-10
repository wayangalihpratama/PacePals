import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Platform } from 'react-native';

export type TabType = 'HOME' | 'HISTORY' | 'SHARE';

interface BottomTabBarProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
}

export default function BottomTabBar({ activeTab, setActiveTab }: BottomTabBarProps) {
  const tabs: { type: TabType; label: string; icon: string }[] = [
    { type: 'HOME', label: 'Tracker', icon: '🏃‍♂️' },
    { type: 'HISTORY', label: 'History', icon: '📊' },
    { type: 'SHARE', label: 'Canvas', icon: '🎨' },
  ];

  return (
    <View style={styles.container}>
      {tabs.map((tab) => {
        const isActive = activeTab === tab.type;
        return (
          <TouchableOpacity
            key={tab.type}
            style={styles.tabButton}
            onPress={() => setActiveTab(tab.type)}
            activeOpacity={0.7}
          >
            <Text style={[styles.icon, isActive && styles.iconActive]}>{tab.icon}</Text>
            <Text style={[styles.label, isActive && styles.labelActive]}>{tab.label}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#F0F2F5',
    paddingVertical: 10,
    paddingBottom: Platform.OS === 'ios' ? 24 : 12,
    justifyContent: 'space-around',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 8,
  },
  tabButton: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  icon: {
    fontSize: 20,
    opacity: 0.5,
    marginBottom: 4,
  },
  iconActive: {
    opacity: 1,
    transform: [{ scale: 1.1 }],
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: '#8A8F98',
  },
  labelActive: {
    color: '#5CD2A1', // Premium pastel green active color
    fontWeight: '800',
  },
});
