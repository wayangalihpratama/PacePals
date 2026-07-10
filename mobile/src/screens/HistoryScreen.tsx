import React from 'react';
import { StyleSheet, Text, View, ScrollView } from 'react-native';
import { Activity } from '../types';

interface HistoryScreenProps {
  activitiesList: Activity[];
}

export default function HistoryScreen({ activitiesList }: HistoryScreenProps) {

  const formatDuration = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const secs = sec % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const formatDistance = (m: number) => {
    return (m / 1000).toFixed(2);
  };

  const formatPace = (secPerKm: number) => {
    if (isNaN(secPerKm) || secPerKm === Infinity || secPerKm === 0) return '0:00';
    const mins = Math.floor(secPerKm / 60);
    const secs = secPerKm % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
      <Text style={styles.sectionTitle}>Workout History</Text>

      {activitiesList.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No workouts recorded yet.</Text>
          <Text style={styles.emptyTextSub}>Your offline activities will be listed here.</Text>
        </View>
      ) : (
        activitiesList.map((activity) => (
          <View key={activity.id} style={styles.historyItem}>
            <View style={styles.historyHeader}>
              <Text style={styles.historyType}>{activity.type}</Text>
              <Text style={styles.historyDate}>
                {new Date(activity.startedAt).toLocaleDateString(undefined, {
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </Text>
            </View>
            <View style={styles.historyStats}>
              <View>
                <Text style={styles.historyStatLabel}>Distance</Text>
                <Text style={styles.historyStatVal}>{formatDistance(activity.distance)} km</Text>
              </View>
              <View>
                <Text style={styles.historyStatLabel}>Duration</Text>
                <Text style={styles.historyStatVal}>{formatDuration(activity.duration)}</Text>
              </View>
              <View>
                <Text style={styles.historyStatLabel}>Avg Pace</Text>
                <Text style={styles.historyStatVal}>{formatPace(activity.avgPace)} /km</Text>
              </View>
            </View>
            <Text style={styles.gpsBadge}>📍 {activity.route.length} GPS Points</Text>
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#1A1C1E',
    marginBottom: 16,
    letterSpacing: -0.4,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 80,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#60656E',
    marginBottom: 4,
  },
  emptyTextSub: {
    fontSize: 13,
    color: '#8A8F98',
  },
  historyItem: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#F0F2F5',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.02,
    shadowRadius: 4,
    elevation: 1,
  },
  historyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  historyType: {
    fontSize: 13,
    fontWeight: '800',
    color: '#5CD2A1',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  historyDate: {
    fontSize: 13,
    color: '#8A8F98',
    fontWeight: '600',
  },
  historyStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F2F5',
    paddingBottom: 12,
  },
  historyStatLabel: {
    fontSize: 11,
    color: '#8A8F98',
    fontWeight: '600',
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  historyStatVal: {
    fontSize: 16,
    fontWeight: '800',
    color: '#1A1C1E',
  },
  gpsBadge: {
    fontSize: 12,
    color: '#8A8F98',
    fontWeight: '600',
  },
});
