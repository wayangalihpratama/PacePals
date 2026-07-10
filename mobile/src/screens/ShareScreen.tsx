import React, { useState, useRef } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Image, Alert, ScrollView, SafeAreaView } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import ViewShot, { captureRef } from 'react-native-view-shot';
import { Activity } from '../types';
import { AnimatedTrace } from '../components';
import { formatDistance, formatPace } from '../utils/formatters';

interface ShareScreenProps {
  activitiesList: Activity[];
}

export default function ShareScreen({ activitiesList }: ShareScreenProps) {
  const [selectedActivity, setSelectedActivity] = useState<Activity | null>(
    activitiesList.length > 0 ? activitiesList[0] : null
  );
  const [backgroundImageUri, setBackgroundImageUri] = useState<string | null>(null);

  const viewShotRef = useRef<ViewShot>(null);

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
                    activeOpacity={0.85}
                  >
                    <Text style={[styles.selectorType, isSelected && styles.selectorTextActive]}>
                      {activity.type}
                    </Text>
                    <Text style={[styles.selectorDetails, isSelected && styles.selectorDetailsActive]}>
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
              <Text style={styles.bgIcon}>⧇</Text>
              <Text style={styles.bgText}>[ Tap Select Photo to add background ]</Text>
            </View>
          )}

          {/* Floating Glass Overlay Layer (Subtle, compact transparency container) */}
          {selectedActivity && (
            <View style={[styles.glassCard, backgroundImageUri ? styles.glassCardOverImage : styles.glassCardFallback]}>
              {/* GPS Vector Line Rendering via Skia */}
              <View style={styles.gpsLineContainer}>
                <AnimatedTrace route={selectedActivity.route} width={180} height={100} />
              </View>

              {/* Metrics */}
              <View style={styles.metricsContainer}>
                <View style={styles.metricItem}>
                  <Text style={[styles.metricVal, backgroundImageUri ? styles.textWhite : styles.textDark]}>
                    {formatDistance(selectedActivity.distance)}
                  </Text>
                  <Text style={[styles.metricLabel, backgroundImageUri ? styles.textLightWhite : styles.textLightDark]}>km</Text>
                </View>
                <View style={[styles.divider, backgroundImageUri ? styles.dividerWhite : styles.dividerDark]} />
                <View style={styles.metricItem}>
                  <Text style={[styles.metricVal, backgroundImageUri ? styles.textWhite : styles.textDark]}>
                    {formatPace(selectedActivity.avgPace)}
                  </Text>
                  <Text style={[styles.metricLabel, backgroundImageUri ? styles.textLightWhite : styles.textLightDark]}>/km pace</Text>
                </View>
              </View>

              {/* Watermark Branding */}
              <View style={[styles.brandWatermark, backgroundImageUri ? styles.brandWatermarkWhite : styles.brandWatermarkDark]}>
                <Text style={[styles.watermarkText, backgroundImageUri ? styles.textWhite : styles.textDark]}>👟 PacePals</Text>
              </View>
            </View>
          )}
        </ViewShot>

        {/* Share Actions */}
        <View style={styles.actionsContainer}>
          <TouchableOpacity style={styles.secondaryBtn} onPress={handleSelectPhoto} activeOpacity={0.85}>
            <Text style={styles.secondaryBtnText}>⊕ Select Photo</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.primaryBtn} onPress={handleShare} activeOpacity={0.85}>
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
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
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
    paddingHorizontal: 20,
    paddingTop: 4,
    paddingBottom: 32,
  },
  selectorContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: '#B0B7C3',
    textTransform: 'uppercase',
    marginBottom: 10,
    letterSpacing: 0.5,
  },
  horizontalScroll: {
    flexDirection: 'row',
  },
  selectorItem: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#F0F2F5',
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 18,
    marginRight: 8,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.02,
    shadowRadius: 4,
    elevation: 1,
  },
  selectorItemActive: {
    backgroundColor: '#1A1C1E',
    borderColor: '#1A1C1E',
  },
  selectorType: {
    fontSize: 13,
    fontWeight: '800',
    color: '#60656E',
    textTransform: 'uppercase',
  },
  selectorDetails: {
    fontSize: 12,
    color: '#B0B7C3',
    fontWeight: '600',
    marginTop: 2,
  },
  selectorTextActive: {
    color: '#FFFFFF',
  },
  selectorDetailsActive: {
    color: '#8A8F98',
  },
  emptySelector: {
    padding: 24,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#F0F2F5',
    marginBottom: 20,
  },
  emptyText: {
    color: '#8A8F98',
    fontSize: 13,
    textAlign: 'center',
    fontWeight: '600',
  },
  previewCanvas: {
    height: 400,
    borderRadius: 28,
    overflow: 'hidden',
    position: 'relative',
    borderWidth: 1,
    borderColor: '#F0F2F5',
    marginBottom: 24,
    backgroundColor: '#FAF9F6',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 12,
    elevation: 3,
  },
  canvasBackgroundFallback: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F5F6F8',
  },
  bgIcon: {
    fontSize: 36,
    marginBottom: 12,
  },
  bgText: {
    fontSize: 13,
    color: '#B0B7C3',
    fontWeight: '600',
  },
  overlayContainer: {
    position: 'absolute',
    bottom: 24,
    left: 24,
    right: 24,
    borderRadius: 24,
    padding: 18,
  },
  glassCard: {
    position: 'absolute',
    bottom: 24,
    left: 32,
    right: 32,
    borderRadius: 20,
    padding: 14,
    borderWidth: 1,
  },
  glassCardFallback: {
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    borderColor: 'rgba(255, 255, 255, 0.5)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 4,
  },
  glassCardOverImage: {
    backgroundColor: 'rgba(0, 0, 0, 0.28)', // Very thin black backing to keep the photo dominant
    borderColor: 'rgba(255, 255, 255, 0.18)',
  },
  textDark: {
    color: '#1A1C1E',
  },
  textLightWhite: {
    color: 'rgba(255, 255, 255, 0.7)',
  },
  textLightDark: {
    color: '#8A8F98',
  },
  dividerDark: {
    backgroundColor: '#F0F2F5',
  },
  brandWatermarkDark: {
    borderTopColor: '#F0F2F5',
  },
  textWhite: {
    color: '#FFFFFF',
  },
  dividerWhite: {
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
  },
  brandWatermarkWhite: {
    borderTopColor: 'rgba(255, 255, 255, 0.25)',
  },
  gpsLineContainer: {
    height: 100,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  metricsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  metricItem: {
    flex: 1,
    alignItems: 'center',
  },
  metricVal: {
    fontSize: 20,
    fontWeight: '800',
    color: '#1A1C1E',
    letterSpacing: -0.3,
  },
  metricLabel: {
    fontSize: 11,
    color: '#B0B7C3',
    fontWeight: '600',
    textTransform: 'lowercase',
    marginTop: 2,
  },
  divider: {
    width: 1,
    height: 28,
    backgroundColor: '#F0F2F5',
  },
  brandWatermark: {
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#F5F6F8',
    paddingTop: 10,
  },
  watermarkText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#1A1C1E',
    letterSpacing: 0.4,
  },
  actionsContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  secondaryBtn: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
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
    backgroundColor: '#1A1C1E',
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 15,
  },
});
