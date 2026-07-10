import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Platform } from 'react-native';

export type TabType = 'HOME' | 'HISTORY' | 'SHARE';

interface BottomTabBarProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
}

export default function BottomTabBar({ activeTab, setActiveTab }: BottomTabBarProps) {
  const tabs: { type: TabType; label: string; icon: string }[] = [
    { type: 'HOME', label: 'Tracker', icon: '⊕' }, // clean target-style tracker symbol
    { type: 'HISTORY', label: 'History', icon: '▤' }, // list-style history symbol
    { type: 'SHARE', label: 'Canvas', icon: '⧇' }, // canvas-style picture frame symbol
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
            activeOpacity={0.8}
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
    borderTopWidth: 1.5,
    borderTopColor: '#F5F6F8',
    paddingVertical: 12,
    paddingBottom: Platform.OS === 'ios' ? 32 : 16,
    justifyContent: 'space-around',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -8 },
    shadowOpacity: 0.02,
    shadowRadius: 16,
    elevation: 10,
  },
  tabButton: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  icon: {
    fontSize: 22,
    color: '#B0B7C3',
    marginBottom: 4,
    fontWeight: '400',
  },
  iconActive: {
    color: '#1A1C1E',
    fontWeight: '700',
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    color: '#B0B7C3',
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  labelActive: {
    color: '#1A1C1E',
    fontWeight: '800',
  },
});
