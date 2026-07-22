import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Platform } from 'react-native';
import MapView, { Polyline } from 'react-native-maps';
import { Feather } from '@expo/vector-icons';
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
            strokeColor="#111827"
            strokeWidth={5}
          />
        )}
      </MapView>

      {/* Floating active tracking status pill */}
      {isTracking && (
        <View style={styles.floatingStatus}>
          <Feather name="activity" size={14} color="#EF4444" style={styles.pulseIcon} />
          <Text style={styles.floatingStatusText}>LIVE TRACKING</Text>
        </View>
      )}

      {/* Compact Bottom Sheet Panel (Elevated floating card layout) */}
      <View style={styles.bottomSheet}>
        {/* Card Drag Handle */}
        <View style={styles.dragHandle} />

        {!isTracking ? (
          <View style={styles.compactRow}>
            {/* Activity Type Toggle */}
            <View style={styles.toggleContainerCompact}>
              <TouchableOpacity
                style={[styles.toggleBtn, activityType === 'RUN' && styles.toggleBtnActive]}
                onPress={() => setActivityType('RUN')}
                activeOpacity={0.7}
              >
                <Feather
                  name="zap"
                  size={14}
                  color={activityType === 'RUN' ? '#111827' : '#9CA3AF'}
                  style={styles.toggleIcon}
                />
                <Text style={[styles.toggleText, activityType === 'RUN' && styles.toggleTextActive]}>Run</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.toggleBtn, activityType === 'CYCLING' && styles.toggleBtnActive]}
                onPress={() => setActivityType('CYCLING')}
                activeOpacity={0.7}
              >
                <Feather
                  name="wind"
                  size={14}
                  color={activityType === 'CYCLING' ? '#111827' : '#9CA3AF'}
                  style={styles.toggleIcon}
                />
                <Text style={[styles.toggleText, activityType === 'CYCLING' && styles.toggleTextActive]}>Bike</Text>
              </TouchableOpacity>
            </View>

            {/* Start Button */}
            <TouchableOpacity
              style={[styles.actionButtonCompact, styles.startBtn]}
              onPress={onStartStop}
              activeOpacity={0.8}
            >
              <Feather name="play" size={16} color="#FFFFFF" style={styles.btnIcon} />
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
              <Feather name="map-pin" size={12} color="#4B5563" style={styles.statusPinIcon} />
              <Text style={styles.routeStatusText}>
                {routePoints.length} GPS points saved
              </Text>
            </View>

            {/* Stop Trigger */}
            <TouchableOpacity
              style={[styles.actionButtonCompact, styles.stopBtn]}
              onPress={onStartStop}
              activeOpacity={0.8}
            >
              <Feather name="square" size={14} color="#FFFFFF" style={styles.btnIcon} />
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
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 24,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  pulseIcon: {
    marginRight: 6,
  },
  floatingStatusText: {
    color: '#111827',
    fontWeight: '700',
    fontSize: 10,
    letterSpacing: 1,
  },
  bottomSheet: {
    position: 'absolute',
    bottom: Platform.OS === 'ios' ? 24 : 16,
    left: 16,
    right: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.06,
    shadowRadius: 20,
    elevation: 8,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  dragHandle: {
    width: 36,
    height: 4,
    backgroundColor: '#E5E7EB',
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 16,
  },
  compactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  toggleContainerCompact: {
    flex: 1.2,
    flexDirection: 'row',
    backgroundColor: '#F3F4F6',
    borderRadius: 16,
    padding: 3,
  },
  toggleBtn: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    borderRadius: 13,
  },
  toggleBtnActive: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  toggleIcon: {
    marginRight: 4,
  },
  toggleText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#9CA3AF',
  },
  toggleTextActive: {
    color: '#111827',
    fontWeight: '700',
  },
  actionButtonCompact: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  btnIcon: {
    marginRight: 6,
  },
  startBtn: {
    backgroundColor: '#111827',
  },
  stopBtn: {
    backgroundColor: '#EF4444',
  },
  actionBtnTextCompact: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
    letterSpacing: 0.5,
  },
  trackingContainer: {
    width: '100%',
  },
  statsContainerCompact: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 18,
  },
  statBoxCompact: {
    alignItems: 'center',
    flex: 1,
  },
  statDivider: {
    width: 1,
    height: 32,
    backgroundColor: '#F3F4F6',
  },
  statLabelCompact: {
    fontSize: 10,
    color: '#9CA3AF',
    fontWeight: '600',
    textTransform: 'lowercase',
    marginTop: 2,
  },
  statValueCompact: {
    fontSize: 24,
    fontWeight: '800',
    color: '#111827',
    letterSpacing: -0.5,
  },
  routeStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    marginBottom: 18,
    alignSelf: 'center',
  },
  statusPinIcon: {
    marginRight: 4,
  },
  routeStatusText: {
    color: '#4B5563',
    fontWeight: '600',
    fontSize: 11,
  },
});

