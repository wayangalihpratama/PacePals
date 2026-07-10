import { StyleSheet, Text, View, ScrollView, SafeAreaView } from 'react-native';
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
    <SafeAreaView style={styles.screenWrapper}>
      {/* Page Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>PacePals</Text>
        <Text style={styles.headerSubtitle}>Workout History</Text>
      </View>

      <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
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
                  <Text style={styles.historyStatLabel}>Pace</Text>
                  <Text style={styles.historyStatVal}>{formatPace(activity.avgPace)} /km</Text>
                </View>
              </View>

              {activity.route && activity.route.length > 0 && (
                <Text style={styles.gpsBadge}>📍 GPS Route Trace Saved</Text>
              )}
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screenWrapper: {
    flex: 1,
    backgroundColor: '#FAF9F6',
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 8,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#1A1C1E',
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#8A8F98',
    marginTop: 2,
    fontWeight: '500',
  },
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 24,
  },
  emptyContainer: {
    padding: 32,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#F0F2F5',
    marginTop: 20,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#60656E',
    marginBottom: 6,
  },
  emptyTextSub: {
    fontSize: 13,
    color: '#8A8F98',
    fontWeight: '500',
  },
  historyItem: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#F0F2F5',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.02,
    shadowRadius: 6,
    elevation: 1,
  },
  historyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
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
