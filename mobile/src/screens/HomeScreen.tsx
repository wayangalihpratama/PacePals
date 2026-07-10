import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Platform } from 'react-native';
import { ActivityType, GPSPoint } from '../types';

interface HomeScreenProps {
  isTracking: boolean;
  activityType: ActivityType;
  setActivityType: (type: ActivityType) => void;
  distance: number;
  duration: number;
  routePoints: GPSPoint[];
  onStartStop: () => void;
}

export default function HomeScreen({
  isTracking,
  activityType,
  setActivityType,
  distance,
  duration,
  routePoints,
  onStartStop,
}: HomeScreenProps) {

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

  const calculatedPace = Math.round(duration > 0 ? (duration / (distance / 1000)) : 0);

  return (
    <View style={styles.container}>
      <View style={[styles.card, styles.activeCard]}>
        <Text style={styles.activeCardTitle}>
          {isTracking ? 'Currently Tracking' : 'Ready to Start'}
        </Text>

        {/* Activity Type Toggle */}
        {!isTracking && (
          <View style={styles.toggleContainer}>
            <TouchableOpacity
              style={[styles.toggleBtn, activityType === 'RUN' && styles.toggleBtnActive]}
              onPress={() => setActivityType('RUN')}
            >
              <Text style={[styles.toggleText, activityType === 'RUN' && styles.toggleTextActive]}>Run</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.toggleBtn, activityType === 'CYCLING' && styles.toggleBtnActive]}
              onPress={() => setActivityType('CYCLING')}
            >
              <Text style={[styles.toggleText, activityType === 'CYCLING' && styles.toggleTextActive]}>Cycling</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Stats Display */}
        <View style={styles.statsContainer}>
          <View style={styles.statBox}>
            <Text style={styles.statLabel}>Distance</Text>
            <Text style={styles.statValue}>
              {formatDistance(distance)} <Text style={styles.statUnit}>km</Text>
            </Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statLabel}>Duration</Text>
            <Text style={styles.statValue}>{formatDuration(duration)}</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statLabel}>Avg Pace</Text>
            <Text style={styles.statValue}>{formatPace(calculatedPace)}</Text>
          </View>
        </View>

        {/* Route Info Status */}
        {isTracking && (
          <View style={styles.routeStatus}>
            <Text style={styles.routeStatusText}>
              📍 Route points collected: {routePoints.length}
            </Text>
          </View>
        )}

        {/* Start/Stop Trigger */}
        <TouchableOpacity
          style={[styles.actionButton, isTracking ? styles.stopBtn : styles.startBtn]}
          onPress={onStartStop}
          activeOpacity={0.8}
        >
          <Text style={styles.actionBtnText}>{isTracking ? 'STOP WORKOUT' : 'START WORKOUT'}</Text>
        </TouchableOpacity>
      </View>

      {/* Mock Map / Visualizer Placeholder */}
      <View style={styles.mapMock}>
        <Text style={styles.mapMockText}>🗺️ Dynamic Offline Map Cache</Text>
        {isTracking && (
          <Text style={styles.mapMockTextSub}>Live GPS route line overlay drawing active...</Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 12,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#F0F2F5',
  },
  activeCard: {},
  activeCardTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#8A8F98',
    textTransform: 'uppercase',
    letterSpacing: 1,
    textAlign: 'center',
    marginBottom: 16,
  },
  toggleContainer: {
    flexDirection: 'row',
    backgroundColor: '#F0F2F5',
    borderRadius: 16,
    padding: 4,
    marginBottom: 24,
  },
  toggleBtn: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 12,
  },
  toggleBtnActive: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  toggleText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#60656E',
  },
  toggleTextActive: {
    color: '#1A1C1E',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  statBox: {
    alignItems: 'center',
    flex: 1,
  },
  statLabel: {
    fontSize: 12,
    color: '#8A8F98',
    fontWeight: '600',
    marginBottom: 6,
    textTransform: 'uppercase',
  },
  statValue: {
    fontSize: 22,
    fontWeight: '800',
    color: '#1A1C1E',
  },
  statUnit: {
    fontSize: 12,
    fontWeight: '600',
    color: '#8A8F98',
  },
  routeStatus: {
    backgroundColor: '#E6F9F0',
    padding: 10,
    borderRadius: 12,
    marginBottom: 20,
    alignItems: 'center',
  },
  routeStatusText: {
    color: '#28A745',
    fontWeight: '600',
    fontSize: 13,
  },
  actionButton: {
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  startBtn: {
    backgroundColor: '#5CD2A1',
  },
  stopBtn: {
    backgroundColor: '#FF6B6B',
  },
  actionBtnText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 16,
    letterSpacing: 0.5,
  },
  mapMock: {
    backgroundColor: '#E8ECEF',
    borderRadius: 24,
    height: 240,
    marginTop: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#DFE3E6',
    borderStyle: 'dashed',
  },
  mapMockText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#60656E',
  },
  mapMockTextSub: {
    fontSize: 12,
    color: '#8A8F98',
    marginTop: 6,
    fontWeight: '500',
  },
});
