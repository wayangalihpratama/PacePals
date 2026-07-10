import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Platform } from 'react-native';
import MapView, { Polyline } from 'react-native-maps';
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

  // Default region centered in Indonesia (Jakarta) if no points exist
  const defaultRegion = {
    latitude: -6.2088,
    longitude: 106.8456,
    latitudeDelta: 0.015,
    longitudeDelta: 0.015,
  };

  const currentRegion = routePoints.length > 0 ? {
    latitude: routePoints[routePoints.length - 1].latitude,
    longitude: routePoints[routePoints.length - 1].longitude,
    latitudeDelta: 0.005,
    longitudeDelta: 0.005,
  } : defaultRegion;

  return (
    <View style={styles.container}>
      {/* Real Map Visualizer (Full Screen) */}
      <MapView
        style={StyleSheet.absoluteFillObject}
        initialRegion={defaultRegion}
        region={routePoints.length > 0 ? currentRegion : undefined}
        showsUserLocation={true}
        followsUserLocation={true}
      >
        {routePoints.length > 1 && (
          <Polyline
            coordinates={routePoints}
            strokeColor="#5CD2A1"
            strokeWidth={5}
          />
        )}
      </MapView>

      {/* Compact Bottom Sheet Panel (Flush with screen bottom edges) */}
      <View style={styles.bottomSheet}>
        {!isTracking ? (
          <View style={styles.compactRow}>
            {/* Activity Type Toggle */}
            <View style={styles.toggleContainerCompact}>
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

            {/* Start Button */}
            <TouchableOpacity
              style={[styles.actionButtonCompact, styles.startBtn]}
              onPress={onStartStop}
              activeOpacity={0.8}
            >
              <Text style={styles.actionBtnTextCompact}>START</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.trackingContainer}>
            {/* Stats Display */}
            <View style={styles.statsContainerCompact}>
              <View style={styles.statBoxCompact}>
                <Text style={styles.statLabelCompact}>Distance</Text>
                <Text style={styles.statValueCompact}>
                  {formatDistance(distance)} <Text style={styles.statUnitCompact}>km</Text>
                </Text>
              </View>
              <View style={styles.statBoxCompact}>
                <Text style={styles.statLabelCompact}>Duration</Text>
                <Text style={styles.statValueCompact}>{formatDuration(duration)}</Text>
              </View>
              <View style={styles.statBoxCompact}>
                <Text style={styles.statLabelCompact}>Avg Pace</Text>
                <Text style={styles.statValueCompact}>{formatPace(calculatedPace)}</Text>
              </View>
            </View>

            {/* Route Status Info */}
            <View style={styles.routeStatus}>
              <Text style={styles.routeStatusText}>
                📍 Route points: {routePoints.length}
              </Text>
            </View>

            {/* Stop Trigger */}
            <TouchableOpacity
              style={[styles.actionButtonCompact, styles.stopBtn]}
              onPress={onStartStop}
              activeOpacity={0.8}
            >
              <Text style={styles.actionBtnTextCompact}>STOP WORKOUT</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: 'relative',
  },
  bottomSheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: Platform.OS === 'ios' ? 34 : 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 8,
    borderWidth: 1,
    borderColor: '#F0F2F5',
  },
  compactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  toggleContainerCompact: {
    flex: 1.2,
    flexDirection: 'row',
    backgroundColor: '#F0F2F5',
    borderRadius: 16,
    padding: 4,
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
  actionButtonCompact: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  startBtn: {
    backgroundColor: '#5CD2A1',
  },
  stopBtn: {
    backgroundColor: '#FF6B6B',
  },
  actionBtnTextCompact: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 15,
    letterSpacing: 0.5,
  },
  trackingContainer: {
    width: '100%',
  },
  statsContainerCompact: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  statBoxCompact: {
    alignItems: 'center',
    flex: 1,
  },
  statLabelCompact: {
    fontSize: 11,
    color: '#8A8F98',
    fontWeight: '700',
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  statValueCompact: {
    fontSize: 20,
    fontWeight: '800',
    color: '#1A1C1E',
  },
  statUnitCompact: {
    fontSize: 11,
    fontWeight: '600',
    color: '#8A8F98',
  },
  routeStatus: {
    backgroundColor: '#E6F9F0',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 10,
    marginBottom: 16,
    alignSelf: 'center',
  },
  routeStatusText: {
    color: '#28A745',
    fontWeight: '600',
    fontSize: 12,
  },
});
