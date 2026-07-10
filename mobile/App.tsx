import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  DeviceEventEmitter,
  SafeAreaView,
  Alert,
  Platform
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { initDb, saveActivity, getActivities } from './src/database/db';
import * as Location from 'expo-location';
import {
  requestLocationPermissions,
  startBackgroundLocationUpdates,
  stopBackgroundLocationUpdates
} from './src/services/locationService';
import { Activity, GPSPoint, ActivityType } from './src/types';
import { BottomTabBar, TabType } from './src/components';
import { HomeScreen, HistoryScreen, ShareScreen } from './src/screens';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabType>('HOME');
  const [isTracking, setIsTracking] = useState(false);
  const [activityType, setActivityType] = useState<ActivityType>('RUN');
  const [routePoints, setRoutePoints] = useState<GPSPoint[]>([]);
  const [distance, setDistance] = useState(0); // in meters
  const [duration, setDuration] = useState(0); // in seconds
  const [activitiesList, setActivitiesList] = useState<Activity[]>([]);

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const lastPointRef = useRef<GPSPoint | null>(null);
  const foregroundSubscriptionRef = useRef<Location.LocationSubscription | null>(null);

  // Initialize DB and fetch history
  useEffect(() => {
    async function setup() {
      try {
        await initDb();
        await loadActivities();
      } catch (err) {
        console.error('Database setup failed:', err);
      }
    }
    setup();

    // Listen to GPS points emitted by background task
    const subscription = DeviceEventEmitter.addListener('GPS_POINT_RECEIVED', (point: GPSPoint) => {
      setRoutePoints((prev) => {
        const newPoints = [...prev, point];

        // Calculate incremental distance if there is a previous point
        if (lastPointRef.current) {
          const incDist = calculateDistance(
            lastPointRef.current.latitude,
            lastPointRef.current.longitude,
            point.latitude,
            point.longitude
          );
          setDistance((d) => d + incDist);
        }
        lastPointRef.current = point;
        return newPoints;
      });
    });

    return () => {
      subscription.remove();
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  // Distance calculator (Haversine formula)
  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const R = 6371e3; // Earth radius in meters
    const phi1 = (lat1 * Math.PI) / 180;
    const phi2 = (lat2 * Math.PI) / 180;
    const deltaPhi = ((lat2 - lat1) * Math.PI) / 180;
    const deltaLambda = ((lon2 - lon1) * Math.PI) / 180;

    const a =
      Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
      Math.cos(phi1) * Math.cos(phi2) * Math.sin(deltaLambda / 2) * Math.sin(deltaLambda / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c; // in meters
  };

  const loadActivities = async () => {
    try {
      const data = await getActivities();
      setActivitiesList(data);
    } catch (err) {
      console.error('Failed to load activities:', err);
    }
  };

  const handleStartStop = async () => {
    if (!isTracking) {
      // Start Tracking
      const permissions = await requestLocationPermissions();
      if (!permissions.foreground) {
        Alert.alert(
          'Location Access Required',
          'PacePals needs foreground location permission to track your workout routes.'
        );
        return;
      }

      setRoutePoints([]);
      setDistance(0);
      setDuration(0);
      lastPointRef.current = null;
      setIsTracking(true);

      // Start duration timer
      timerRef.current = setInterval(() => {
        setDuration((prev) => prev + 1);
      }, 1000);

      try {
        if (permissions.background) {
          await startBackgroundLocationUpdates();
        } else {
          // Fallback to foreground watch
          foregroundSubscriptionRef.current = await Location.watchPositionAsync(
            {
              accuracy: Location.Accuracy.BestForNavigation,
              timeInterval: 2000,
              distanceInterval: 5,
            },
            (location) => {
              const point: GPSPoint = {
                latitude: location.coords.latitude,
                longitude: location.coords.longitude,
                altitude: location.coords.altitude,
                timestamp: location.timestamp,
              };
              DeviceEventEmitter.emit('GPS_POINT_RECEIVED', point);
            }
          );
        }
      } catch (err) {
        console.error('Failed to start location updates:', err);
      }
    } else {
      // Stop Tracking
      setIsTracking(false);
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }

      try {
        if (foregroundSubscriptionRef.current) {
          foregroundSubscriptionRef.current.remove();
          foregroundSubscriptionRef.current = null;
        }
        await stopBackgroundLocationUpdates();

        if (routePoints.length < 2) {
          Alert.alert('No route recorded', 'The workout was too short to record a valid route.');
          return;
        }

        // Save Activity to SQLite
        const avgPace = duration > 0 ? (duration / (distance / 1000)) : 0; // seconds/km
        const calories = Math.round((activityType === 'RUN' ? 65 : 40) * (distance / 1000)); // ballpark estimation

        const newActivity = {
          id: Math.random().toString(36).substring(2, 9),
          type: activityType,
          distance: Math.round(distance), // meters
          duration,
          avgPace: Math.round(avgPace),
          calories,
          startedAt: new Date().toISOString(),
          route: routePoints,
        };

        await saveActivity(newActivity);
        Alert.alert('Workout Saved! 🎉', `Successfully recorded your ${newActivity.type.toLowerCase()}!`);
        await loadActivities();
      } catch (err) {
        console.error('Failed to save activity:', err);
      }
    }
  };

  // Render correct screen depending on active tab
  const renderScreen = () => {
    switch (activeTab) {
      case 'HOME':
        return (
          <HomeScreen
            isTracking={isTracking}
            activityType={activityType}
            setActivityType={setActivityType}
            distance={distance}
            duration={duration}
            routePoints={routePoints}
            onStartStop={handleStartStop}
          />
        );
      case 'HISTORY':
        return <HistoryScreen activitiesList={activitiesList} />;
      case 'SHARE':
        return <ShareScreen activitiesList={activitiesList} />;
      default:
        return null;
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />

      {/* Top Safe Area Wrapper for Content */}
      <SafeAreaView style={styles.contentSafeArea}>
        {/* App Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>PacePals</Text>
          <Text style={styles.headerSubtitle}>Local-First Tracker</Text>
        </View>

        {/* Screen Area */}
        <View style={styles.screenContainer}>
          {renderScreen()}
        </View>
      </SafeAreaView>

      {/* Bottom Menu Navigation */}
      <BottomTabBar activeTab={activeTab} setActiveTab={setActiveTab} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAF9F6', // Off-white premium lifestyle background
  },
  contentSafeArea: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: Platform.OS === 'android' ? 40 : 16,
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
  screenContainer: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 16,
  },
});
