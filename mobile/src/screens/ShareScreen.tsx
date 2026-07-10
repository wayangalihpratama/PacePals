import React, { useState, useRef } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Image, Alert, ScrollView, SafeAreaView } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import ViewShot, { captureRef } from 'react-native-view-shot';
import { Activity } from '../types';
import { AnimatedTrace } from '../components';

interface ShareScreenProps {
  activitiesList: Activity[];
}

export default function ShareScreen({ activitiesList }: ShareScreenProps) {
  const [selectedActivity, setSelectedActivity] = useState<Activity | null>(
    activitiesList.length > 0 ? activitiesList[0] : null
  );
  const [backgroundImageUri, setBackgroundImageUri] = useState<string | null>(null);

  const viewShotRef = useRef<ViewShot>(null);

  const formatDistance = (m: number) => {
    return (m / 1000).toFixed(2);
  };

  const formatPace = (secPerKm: number) => {
    if (isNaN(secPerKm) || secPerKm === Infinity || secPerKm === 0) return '0:00';
    const mins = Math.floor(secPerKm / 60);
    const secs = secPerKm % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleSelectPhoto = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'PacePals needs access to your photo library to pick background images.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [9, 16],
      quality: 1,
    });

    if (!result.canceled && result.assets && result.assets.length > 0) {
      setBackgroundImageUri(result.assets[0].uri);
    }
  };

  const handleShare = async () => {
    if (!selectedActivity) {
      Alert.alert('No workout selected', 'Please select a workout to share.');
      return;
    }

    try {
      const uri = await captureRef(viewShotRef, {
        format: 'jpg',
        quality: 0.95,
      });
      Alert.alert(
        'Canvas Exported! 🎉',
        `Story overlay generated successfully!\n\nImage saved to temporary workspace:\n${uri}`
      );
    } catch (error) {
      console.error('Failed to capture canvas:', error);
      Alert.alert('Export Failed', 'Unable to compile the Story canvas overlay card.');
    }
  };

  return (
    <SafeAreaView style={styles.screenWrapper}>
      {/* Page Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>PacePals</Text>
        <Text style={styles.headerSubtitle}>Story Canvas</Text>
      </View>

      <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Activity Selector */}
        {activitiesList.length > 0 ? (
          <View style={styles.selectorContainer}>
            <Text style={styles.label}>Select Activity to Overlay:</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.horizontalScroll}>
              {activitiesList.map((activity) => {
                const isSelected = selectedActivity?.id === activity.id;
                return (
                  <TouchableOpacity
                    key={activity.id}
                    style={[styles.selectorItem, isSelected && styles.selectorItemActive]}
                    onPress={() => setSelectedActivity(activity)}
                  >
                    <Text style={[styles.selectorType, isSelected && styles.selectorTextActive]}>
                      {activity.type}
                    </Text>
                    <Text style={[styles.selectorDetails, isSelected && styles.selectorTextActive]}>
                      {formatDistance(activity.distance)} km
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        ) : (
          <View style={styles.emptySelector}>
            <Text style={styles.emptyText}>No activities recorded yet to generate canvas.</Text>
          </View>
        )}

        {/* ViewShot Container for Canvas Capture */}
        <ViewShot ref={viewShotRef} style={styles.previewCanvas} options={{ format: 'jpg', quality: 0.95 }}>
          {/* Background Layer */}
          {backgroundImageUri ? (
            <Image source={{ uri: backgroundImageUri }} style={StyleSheet.absoluteFillObject} resizeMode="cover" />
          ) : (
            <View style={[StyleSheet.absoluteFillObject, styles.canvasBackgroundFallback]}>
              <Text style={styles.bgIcon}>🌲🏃‍♀️✨</Text>
              <Text style={styles.bgText}>[ Tap Select Photo to add background ]</Text>
            </View>
          )}

          {/* Floating Translucent Card (Glassmorphism Overlay) */}
          {selectedActivity && (
            <View style={styles.glassCard}>
              {/* GPS Vector Line Rendering via Skia */}
              <View style={styles.gpsLineContainer}>
                <AnimatedTrace route={selectedActivity.route} width={180} height={100} />
              </View>

              {/* Metrics */}
              <View style={styles.metricsContainer}>
                <View>
                  <Text style={styles.metricVal}>{formatDistance(selectedActivity.distance)} km</Text>
                  <Text style={styles.metricLabel}>Distance</Text>
                </View>
                <View style={styles.divider} />
                <View>
                  <Text style={styles.metricVal}>{formatPace(selectedActivity.avgPace)} /km</Text>
                  <Text style={styles.metricLabel}>Pace</Text>
                </View>
              </View>

              {/* Watermark Branding */}
              <View style={styles.brandWatermark}>
                <Text style={styles.watermarkText}>👟 PacePals</Text>
              </View>
            </View>
          )}
        </ViewShot>

        {/* Share Actions */}
        <View style={styles.actionsContainer}>
          <TouchableOpacity style={styles.secondaryBtn} onPress={handleSelectPhoto}>
            <Text style={styles.secondaryBtnText}>📸 Select Photo</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.primaryBtn} onPress={handleShare}>
            <Text style={styles.primaryBtnText}>Export Canvas</Text>
          </TouchableOpacity>
        </View>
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
  selectorContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: '#8A8F98',
    textTransform: 'uppercase',
    marginBottom: 10,
  },
  horizontalScroll: {
    flexDirection: 'row',
  },
  selectorItem: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#F0F2F5',
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 16,
    marginRight: 8,
    alignItems: 'center',
  },
  selectorItemActive: {
    backgroundColor: '#5CD2A1',
    borderColor: '#5CD2A1',
  },
  selectorType: {
    fontSize: 13,
    fontWeight: '700',
    color: '#60656E',
  },
  selectorDetails: {
    fontSize: 12,
    color: '#8A8F98',
    marginTop: 2,
  },
  selectorTextActive: {
    color: '#FFFFFF',
  },
  emptySelector: {
    padding: 16,
    backgroundColor: '#F0F2F5',
    borderRadius: 14,
    marginBottom: 20,
  },
  emptyText: {
    color: '#8A8F98',
    fontSize: 13,
    textAlign: 'center',
    fontWeight: '600',
  },
  previewCanvas: {
    height: 380,
    borderRadius: 24,
    overflow: 'hidden',
    position: 'relative',
    borderWidth: 1,
    borderColor: '#DFE3E6',
    marginBottom: 24,
  },
  canvasBackgroundFallback: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#C5D3E8',
  },
  bgIcon: {
    fontSize: 40,
    marginBottom: 12,
  },
  bgText: {
    fontSize: 13,
    color: '#60656E',
    fontWeight: '700',
  },
  glassCard: {
    position: 'absolute',
    bottom: 24,
    left: 24,
    right: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.4)',
  },
  gpsLineContainer: {
    height: 100,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  metricsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    marginBottom: 8,
  },
  metricVal: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1A1C1E',
    textAlign: 'center',
  },
  metricLabel: {
    fontSize: 11,
    color: '#60656E',
    fontWeight: '600',
    textAlign: 'center',
    textTransform: 'uppercase',
    marginTop: 2,
  },
  divider: {
    width: 1,
    height: 24,
    backgroundColor: '#DFE3E6',
  },
  brandWatermark: {
    alignItems: 'center',
    marginTop: 4,
  },
  watermarkText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#8A8F98',
  },
  actionsContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  secondaryBtn: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DFE3E6',
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtnText: {
    color: '#60656E',
    fontWeight: '700',
    fontSize: 15,
  },
  primaryBtn: {
    flex: 1.3,
    backgroundColor: '#5CD2A1',
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#5CD2A1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 3,
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 15,
  },
});
