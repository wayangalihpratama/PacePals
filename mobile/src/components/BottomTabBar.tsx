import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Platform } from 'react-native';
import { Feather } from '@expo/vector-icons';

export type TabType = 'HOME' | 'HISTORY' | 'SHARE';

interface BottomTabBarProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
}

export default function BottomTabBar({ activeTab, setActiveTab }: BottomTabBarProps) {
  const tabs: { type: TabType; label: string; icon: keyof typeof Feather.glyphMap }[] = [
    { type: 'HOME', label: 'Tracker', icon: 'map' },
    { type: 'HISTORY', label: 'History', icon: 'clock' },
    { type: 'SHARE', label: 'Canvas', icon: 'image' },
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
            <Feather
              name={tab.icon}
              size={22}
              color={isActive ? '#111827' : '#9CA3AF'}
              style={styles.icon}
            />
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
    borderTopColor: '#F3F4F6',
    paddingVertical: 14,
    paddingBottom: Platform.OS === 'ios' ? 34 : 18,
    justifyContent: 'space-around',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.03,
    shadowRadius: 12,
    elevation: 8,
  },
  tabButton: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  icon: {
    marginBottom: 6,
  },
  label: {
    fontSize: 10,
    fontWeight: '600',
    color: '#9CA3AF',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  labelActive: {
    color: '#111827',
    fontWeight: '700',
  },
});

