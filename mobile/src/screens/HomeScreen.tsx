import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Platform } from 'react-native';
import MapView, { Polyline } from 'react-native-maps';
import { ActivityType, GPSPoint } from '../types';
import { formatDistance, formatDuration, formatPace } from '../utils/formatters';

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
            strokeColor="#1A1C1E"
            strokeWidth={6}
          />
        )}
      </MapView>

      {/* Floating active tracking status pill */}
      {isTracking && (
        <View style={styles.floatingStatus}>
          <View style={styles.recordingIndicator} />
          <Text style={styles.floatingStatusText}>RECORDING WORKOUT</Text>
        </View>
      )}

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
                <Text style={[styles.toggleText, activityType === 'CYCLING' && styles.toggleTextActive]}>Bike</Text>
              </TouchableOpacity>
            </View>

            {/* Start Button */}
            <TouchableOpacity
              style={[styles.actionButtonCompact, styles.startBtn]}
              onPress={onStartStop}
              activeOpacity={0.85}
            >
              <Text style={styles.actionBtnTextCompact}>START</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.trackingContainer}>
            {/* Stats Display */}
            <View style={styles.statsContainerCompact}>
              <View style={styles.statBoxCompact}>
                <Text style={styles.statValueCompact}>{formatDistance(distance)}</Text>
                <Text style={styles.statLabelCompact}>km</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statBoxCompact}>
                <Text style={styles.statValueCompact}>{formatDuration(duration)}</Text>
                <Text style={styles.statLabelCompact}>duration</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statBoxCompact}>
                <Text style={styles.statValueCompact}>{formatPace(calculatedPace)}</Text>
                <Text style={styles.statLabelCompact}>/km pace</Text>
              </View>
            </View>

            {/* Route Status Info */}
            <View style={styles.routeStatus}>
              <Text style={styles.routeStatusText}>
                📍 {routePoints.length} route coordinates collected
              </Text>
            </View>

            {/* Stop Trigger */}
            <TouchableOpacity
              style={[styles.actionButtonCompact, styles.stopBtn]}
              onPress={onStartStop}
              activeOpacity={0.85}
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
  floatingStatus: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 60 : 36,
    alignSelf: 'center',
    backgroundColor: '#1A1C1E',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 24,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 4,
  },
  recordingIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FF6B6B',
  },
  floatingStatusText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 11,
    letterSpacing: 0.8,
  },
  bottomSheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: Platform.OS === 'ios' ? 44 : 28,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.05,
    shadowRadius: 16,
    elevation: 10,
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
    backgroundColor: '#F5F6F8',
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
    fontSize: 14,
    fontWeight: '700',
    color: '#B0B7C3',
  },
  toggleTextActive: {
    color: '#1A1C1E',
  },
  actionButtonCompact: {
    flex: 1,
    paddingVertical: 15,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  startBtn: {
    backgroundColor: '#1A1C1E',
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
    alignItems: 'center',
    marginBottom: 20,
  },
  statBoxCompact: {
    alignItems: 'center',
    flex: 1,
  },
  statDivider: {
    width: 1,
    height: 32,
    backgroundColor: '#F0F2F5',
  },
  statLabelCompact: {
    fontSize: 11,
    color: '#B0B7C3',
    fontWeight: '600',
    textTransform: 'lowercase',
    marginTop: 2,
  },
  statValueCompact: {
    fontSize: 22,
    fontWeight: '800',
    color: '#1A1C1E',
    letterSpacing: -0.3,
  },
  routeStatus: {
    backgroundColor: '#F3F4F6',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
    marginBottom: 20,
    alignSelf: 'center',
  },
  routeStatusText: {
    color: '#60656E',
    fontWeight: '600',
    fontSize: 12,
  },
});
