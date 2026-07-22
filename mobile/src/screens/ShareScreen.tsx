import React, { useState, useRef } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Image, Alert, ScrollView, SafeAreaView, TextInput } from 'react-native';
import { Feather } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import ViewShot, { captureRef } from 'react-native-view-shot';
import { Activity } from '../types';
import { AnimatedTrace } from '../components';
import { formatDistance, formatPace } from '../utils/formatters';

const getHexFromHue = (hue: number): string => {
  const s = 1;
  const l = 0.5;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs((hue / 60) % 2 - 1));
  const m = l - c / 2;
  let r = 0, g = 0, b = 0;
  if (0 <= hue && hue < 60) { r = c; g = x; b = 0; }
  else if (60 <= hue && hue < 120) { r = x; g = c; b = 0; }
  else if (120 <= hue && hue < 180) { r = 0; g = c; b = x; }
  else if (180 <= hue && hue < 240) { r = 0; g = x; b = c; }
  else if (240 <= hue && hue < 300) { r = x; g = 0; b = c; }
  else if (300 <= hue && hue < 360) { r = c; g = 0; b = x; }
  const toHex = (val: number) => {
    const hex = Math.round((val + m) * 255).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  };
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
};

interface ShareScreenProps {
  activitiesList: Activity[];
}

export default function ShareScreen({ activitiesList }: ShareScreenProps) {
  const [selectedActivity, setSelectedActivity] = useState<Activity | null>(
    activitiesList.length > 0 ? activitiesList[0] : null
  );
  const [backgroundImageUri, setBackgroundImageUri] = useState<string | null>(null);

  // Visibility Toggles
  const [showRoute, setShowRoute] = useState(true);
  const [showStats, setShowStats] = useState(true);
  const [showWatermark, setShowWatermark] = useState(true);

  // Position, Theme, and Route Color Toggles
  const [overlayPosition, setOverlayPosition] = useState<'BOTTOM' | 'TOP' | 'CENTER'>('BOTTOM');
  const [overlayTheme, setOverlayTheme] = useState<'CLASSIC' | 'DARK' | 'MINT' | 'SUNSET'>('CLASSIC');
  const [routeColor, setRouteColor] = useState<string>('#10B981');

  // Customization presets: Layout, Speed, Caption, Opacity, TextColor
  const [metricLayout, setMetricLayout] = useState<'ROW' | 'SIDEBAR' | 'HEADER'>('ROW');
  const [animationSpeed, setAnimationSpeed] = useState<'NORMAL' | 'SLOW' | 'STATIC'>('NORMAL');
  const [captionText, setCaptionText] = useState('');
  const [cardOpacity, setCardOpacity] = useState<number>(0.85);
  const [textColor, setTextColor] = useState<string>('#111827');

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

  // Helper dynamic style generators
  const getGlassCardStyles = () => {
    let themeStyle = {};
    if (cardOpacity === 0) {
      themeStyle = {
        backgroundColor: 'transparent',
        borderColor: 'transparent',
        shadowColor: 'transparent',
        elevation: 0,
      };
    } else {
      let rgb = '255, 255, 255';
      let borderRgb = '255, 255, 255';
      if (overlayTheme === 'DARK') {
        rgb = '17, 24, 39';
        borderRgb = '255, 255, 255';
      } else if (overlayTheme === 'MINT') {
        rgb = '16, 185, 129';
        borderRgb = '255, 255, 255';
      } else if (overlayTheme === 'SUNSET') {
        rgb = '245, 158, 11';
        borderRgb = '255, 255, 255';
      }

      themeStyle = {
        backgroundColor: `rgba(${rgb}, ${cardOpacity})`,
        borderColor: `rgba(${borderRgb}, ${cardOpacity * 0.3})`,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: cardOpacity * 0.04,
        shadowRadius: 10,
        elevation: cardOpacity > 0.3 ? 4 : 0,
      };
    }

    let positionStyle = {};
    if (overlayPosition === 'BOTTOM') {
      positionStyle = { bottom: 20 };
    } else if (overlayPosition === 'TOP') {
      positionStyle = { top: 20 };
    } else if (overlayPosition === 'CENTER') {
      positionStyle = { top: 70 }; // Center overlay in a 320px height box
    }

    return [styles.glassCard, themeStyle, positionStyle];
  };

  const getTextColorStyle = () => {
    return { color: textColor };
  };

  const getTextMutedColorStyle = () => {
    if (textColor === '#FFFFFF') {
      return { color: 'rgba(255,255,255,0.7)' };
    }
    return { color: '#6B7280' };
  };

  const getDividerColorStyle = () => {
    return { backgroundColor: textColor === '#FFFFFF' ? 'rgba(255,255,255,0.2)' : '#E5E7EB' };
  };

  const getWatermarkBorderColorStyle = () => {
    return { borderTopColor: textColor === '#FFFFFF' ? 'rgba(255,255,255,0.2)' : '#E5E7EB' };
  };

  return (
    <SafeAreaView style={styles.screenWrapper}>
      {/* Page Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>PacePals</Text>
        <Text style={styles.headerSubtitle}>Story Canvas</Text>
      </View>

      <View style={styles.topPreviewSection}>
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
                    activeOpacity={0.8}
                  >
                    <View style={styles.selectorHeaderRow}>
                      <Feather
                        name={activity.type === 'RUN' ? 'zap' : 'wind'}
                        size={12}
                        color={isSelected ? '#FFFFFF' : (activity.type === 'RUN' ? '#10B981' : '#3B82F6')}
                        style={styles.selectorIcon}
                      />
                      <Text style={[styles.selectorType, isSelected && styles.selectorTextActive]}>
                        {activity.type}
                      </Text>
                    </View>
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
            <Feather name="activity" size={24} color="#9CA3AF" style={styles.emptySelectorIcon} />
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
              <View style={styles.fallbackOutline}>
                <Feather name="image" size={32} color="#9CA3AF" style={styles.fallbackIcon} />
                <Text style={styles.fallbackTitle}>Create Your Canvas</Text>
                <Text style={styles.fallbackSubtitle}>Tap Select Photo below to add a beautiful background image.</Text>
              </View>
            </View>
          )}

          {/* Floating Glass Overlay Layer */}
          {selectedActivity && (showRoute || showStats || showWatermark) && (
            <View style={getGlassCardStyles()}>
              {/* Optional Caption Sticker */}
              {captionText.trim().length > 0 && (
                <Text style={[styles.captionStickerText, getTextColorStyle()]}>
                  {captionText}
                </Text>
              )}

              {/* Dynamic Metric Layout System */}
              {metricLayout === 'SIDEBAR' ? (
                <View style={styles.sidebarLayoutContainer}>
                  {showRoute && (
                    <View style={styles.gpsSidebarContainer}>
                      <AnimatedTrace
                        route={selectedActivity.route}
                        width={110}
                        height={110}
                        color={routeColor}
                        duration={animationSpeed === 'SLOW' ? 6000 : 2500}
                        isStatic={animationSpeed === 'STATIC'}
                      />
                    </View>
                  )}
                  {showStats && (
                    <View style={styles.sidebarMetricsCol}>
                      <View style={styles.sidebarMetricItem}>
                        <Text style={[styles.metricVal, getTextColorStyle(), { fontSize: 16 }]}>
                          {formatDistance(selectedActivity.distance)}
                        </Text>
                        <Text style={[styles.metricLabel, getTextMutedColorStyle()]}>km</Text>
                      </View>
                      <View style={[styles.sidebarDivider, getDividerColorStyle()]} />
                      <View style={styles.sidebarMetricItem}>
                        <Text style={[styles.metricVal, getTextColorStyle(), { fontSize: 16 }]}>
                          {formatPace(selectedActivity.avgPace)}
                        </Text>
                        <Text style={[styles.metricLabel, getTextMutedColorStyle()]}>/km</Text>
                      </View>
                    </View>
                  )}
                </View>
              ) : metricLayout === 'HEADER' ? (
                <View>
                  {showStats && (
                    <View style={styles.headerMetricsRow}>
                      <Text style={[styles.headerMetricText, getTextColorStyle()]}>
                        ⚡ {formatDistance(selectedActivity.distance)} km  •  ⏱️ {formatPace(selectedActivity.avgPace)} /km
                      </Text>
                    </View>
                  )}
                  {showRoute && (
                    <View style={styles.gpsLineContainer}>
                      <AnimatedTrace
                        route={selectedActivity.route}
                        width={180}
                        height={100}
                        color={routeColor}
                        duration={animationSpeed === 'SLOW' ? 6000 : 2500}
                        isStatic={animationSpeed === 'STATIC'}
                      />
                    </View>
                  )}
                </View>
              ) : (
                // Default ROW layout
                <View>
                  {showRoute && (
                    <View style={styles.gpsLineContainer}>
                      <AnimatedTrace
                        route={selectedActivity.route}
                        width={180}
                        height={100}
                        color={routeColor}
                        duration={animationSpeed === 'SLOW' ? 6000 : 2500}
                        isStatic={animationSpeed === 'STATIC'}
                      />
                    </View>
                  )}
                  {showStats && (
                    <View style={styles.metricsContainer}>
                      <View style={styles.metricItem}>
                        <Text style={[styles.metricVal, getTextColorStyle()]}>
                          {formatDistance(selectedActivity.distance)}
                        </Text>
                        <Text style={[styles.metricLabel, getTextMutedColorStyle()]}>km</Text>
                      </View>
                      <View style={[styles.divider, getDividerColorStyle()]} />
                      <View style={styles.metricItem}>
                        <Text style={[styles.metricVal, getTextColorStyle()]}>
                          {formatPace(selectedActivity.avgPace)}
                        </Text>
                        <Text style={[styles.metricLabel, getTextMutedColorStyle()]}>/km pace</Text>
                      </View>
                    </View>
                  )}
                </View>
              )}

              {/* Watermark Branding */}
              {showWatermark && (
                <View style={[
                  styles.brandWatermark,
                  getWatermarkBorderColorStyle(),
                  (!showStats && metricLayout !== 'SIDEBAR') && { borderTopWidth: 0, paddingTop: 0 }
                ]}>
                  <Text style={[styles.watermarkText, getTextColorStyle()]}>👟 PacePals</Text>
                </View>
              )}
            </View>
          )}
        </ViewShot>
      </View>

      {selectedActivity && (
        <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <View style={styles.customizerCard}>
            {/* Caption Text Sticker input */}
            <View style={styles.customizerSection}>
              <Text style={styles.sectionLabel}>Sticker Caption:</Text>
              <TextInput
                style={styles.captionInput}
                placeholder="Enter caption text (e.g. Morning Jog! ☀️)"
                placeholderTextColor="#9CA3AF"
                value={captionText}
                onChangeText={setCaptionText}
                maxLength={45}
              />
            </View>

            {/* 1. Visibility Toggles */}
            <View style={styles.customizerSection}>
              <Text style={styles.sectionLabel}>Display Elements:</Text>
              <View style={styles.pillRow}>
                <TouchableOpacity
                  style={[styles.customPill, showRoute && styles.customPillActive]}
                  onPress={() => setShowRoute(!showRoute)}
                  activeOpacity={0.7}
                >
                  <Feather name="map" size={12} color={showRoute ? '#FFFFFF' : '#4B5563'} style={styles.pillIconLeft} />
                  <Text style={[styles.customPillText, showRoute && styles.customPillTextActive]}>Route</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.customPill, showStats && styles.customPillActive]}
                  onPress={() => setShowStats(!showStats)}
                  activeOpacity={0.7}
                >
                  <Feather name="bar-chart-2" size={12} color={showStats ? '#FFFFFF' : '#4B5563'} style={styles.pillIconLeft} />
                  <Text style={[styles.customPillText, showStats && styles.customPillTextActive]}>Stats</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.customPill, showWatermark && styles.customPillActive]}
                  onPress={() => setShowWatermark(!showWatermark)}
                  activeOpacity={0.7}
                >
                  <Feather name="award" size={12} color={showWatermark ? '#FFFFFF' : '#4B5563'} style={styles.pillIconLeft} />
                  <Text style={[styles.customPillText, showWatermark && styles.customPillTextActive]}>Watermark</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* 1b. Metric Layout Style */}
            <View style={styles.customizerSection}>
              <Text style={styles.sectionLabel}>Metric Layout:</Text>
              <View style={styles.pillRow}>
                {(['ROW', 'SIDEBAR', 'HEADER'] as const).map((mode) => (
                  <TouchableOpacity
                    key={mode}
                    style={[styles.customPill, metricLayout === mode && styles.customPillActive]}
                    onPress={() => setMetricLayout(mode)}
                    activeOpacity={0.7}
                  >
                    <Text style={[styles.customPillText, metricLayout === mode && styles.customPillTextActive]}>
                      {mode.toLowerCase()}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* 1c. Animation Speeds */}
            <View style={styles.customizerSection}>
              <Text style={styles.sectionLabel}>Animation Profile:</Text>
              <View style={styles.pillRow}>
                {(['NORMAL', 'SLOW', 'STATIC'] as const).map((speed) => (
                  <TouchableOpacity
                    key={speed}
                    style={[styles.customPill, animationSpeed === speed && styles.customPillActive]}
                    onPress={() => setAnimationSpeed(speed)}
                    activeOpacity={0.7}
                  >
                    <Text style={[styles.customPillText, animationSpeed === speed && styles.customPillTextActive]}>
                      {speed.toLowerCase()}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* 1d. Card Opacity */}
            <View style={styles.customizerSection}>
              <Text style={styles.sectionLabel}>Card Opacity:</Text>
              <View style={styles.pillRow}>
                {([1.0, 0.85, 0.5, 0.25, 0.0] as const).map((op) => (
                  <TouchableOpacity
                    key={op}
                    style={[styles.customPill, cardOpacity === op && styles.customPillActive]}
                    onPress={() => setCardOpacity(op)}
                    activeOpacity={0.7}
                  >
                    <Text style={[styles.customPillText, cardOpacity === op && styles.customPillTextActive]}>
                      {op === 0 ? 'Transparent' : `${op * 100}%`}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* 1e. Text & Number Color */}
            <View style={styles.customizerSection}>
              <Text style={styles.sectionLabel}>Text & Number Color Picker:</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4 }}>
                <View style={{ backgroundColor: textColor || '#111827', borderWidth: 1, borderColor: '#D1D5DB', width: 32, height: 32, borderRadius: 16, marginRight: 10 }} />
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flex: 1, height: 34 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    {/* Basic presets */}
                    {['#FFFFFF', '#111827'].map((c) => {
                      const isSelected = textColor.toUpperCase() === c;
                      return (
                        <TouchableOpacity
                          key={c}
                          onPress={() => setTextColor(c)}
                          style={{
                            width: 24,
                            height: 24,
                            borderRadius: 12,
                            backgroundColor: c,
                            marginRight: 8,
                            borderWidth: isSelected ? 2 : (c === '#FFFFFF' ? 1 : 0),
                            borderColor: isSelected ? '#10B981' : '#D1D5DB',
                          }}
                        />
                      );
                    })}
                    {/* Spectrum Hues */}
                    {Array.from({ length: 24 }, (_, i) => i * 15).map((h) => {
                      const hexColor = getHexFromHue(h);
                      const isSelected = textColor.toUpperCase() === hexColor;
                      return (
                        <TouchableOpacity
                          key={h}
                          onPress={() => setTextColor(hexColor)}
                          style={{
                            width: 24,
                            height: 24,
                            borderRadius: 12,
                            backgroundColor: hexColor,
                            marginRight: 8,
                            borderWidth: isSelected ? 2 : 0,
                            borderColor: '#111827',
                          }}
                        />
                      );
                    })}
                  </View>
                </ScrollView>
              </View>
              <TextInput
                style={[styles.captionInput, { marginTop: 8, fontSize: 12, paddingVertical: 6, marginVertical: 0 }]}
                placeholder="Custom Hex Code (e.g. #FF3366)"
                placeholderTextColor="#9CA3AF"
                value={textColor}
                onChangeText={(text) => {
                  if (text.startsWith('#') || text.length === 0) {
                    setTextColor(text);
                  } else {
                    setTextColor('#' + text);
                  }
                }}
                maxLength={7}
                autoCapitalize="characters"
              />
            </View>

            {/* 2. Glass Themes */}
            <View style={styles.customizerSection}>
              <Text style={styles.sectionLabel}>Overlay Style:</Text>
              <View style={styles.pillRow}>
                {(['CLASSIC', 'DARK', 'MINT', 'SUNSET'] as const).map((t) => (
                  <TouchableOpacity
                    key={t}
                    style={[styles.customPill, overlayTheme === t && styles.customPillActive]}
                    onPress={() => setOverlayTheme(t)}
                    activeOpacity={0.7}
                  >
                    <Text style={[styles.customPillText, overlayTheme === t && styles.customPillTextActive]}>
                      {t.toLowerCase()}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* 3. Positioning */}
            <View style={styles.customizerSection}>
              <Text style={styles.sectionLabel}>Card Placement:</Text>
              <View style={styles.pillRow}>
                {(['BOTTOM', 'CENTER', 'TOP'] as const).map((pos) => (
                  <TouchableOpacity
                    key={pos}
                    style={[styles.customPill, overlayPosition === pos && styles.customPillActive]}
                    onPress={() => setOverlayPosition(pos)}
                    activeOpacity={0.7}
                  >
                    <Text style={[styles.customPillText, overlayPosition === pos && styles.customPillTextActive]}>
                      {pos.toLowerCase()}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* 4. Route Colors */}
            <View style={styles.customizerSection}>
              <Text style={styles.sectionLabel}>Route Line Color Picker:</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4 }}>
                <View style={{ backgroundColor: routeColor || '#10B981', borderWidth: 1, borderColor: '#D1D5DB', width: 32, height: 32, borderRadius: 16, marginRight: 10 }} />
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flex: 1, height: 34 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    {/* Basic presets */}
                    {['#10B981', '#3B82F6', '#EF4444', '#F59E0B'].map((c) => {
                      const isSelected = routeColor.toUpperCase() === c;
                      return (
                        <TouchableOpacity
                          key={c}
                          onPress={() => setRouteColor(c)}
                          style={{
                            width: 24,
                            height: 24,
                            borderRadius: 12,
                            backgroundColor: c,
                            marginRight: 8,
                            borderWidth: isSelected ? 2 : 0,
                            borderColor: '#111827',
                          }}
                        />
                      );
                    })}
                    {/* Spectrum Hues */}
                    {Array.from({ length: 24 }, (_, i) => i * 15).map((h) => {
                      const hexColor = getHexFromHue(h);
                      const isSelected = routeColor.toUpperCase() === hexColor;
                      return (
                        <TouchableOpacity
                          key={h}
                          onPress={() => setRouteColor(hexColor)}
                          style={{
                            width: 24,
                            height: 24,
                            borderRadius: 12,
                            backgroundColor: hexColor,
                            marginRight: 8,
                            borderWidth: isSelected ? 2 : 0,
                            borderColor: '#111827',
                          }}
                        />
                      );
                    })}
                  </View>
                </ScrollView>
              </View>
              <TextInput
                style={[styles.captionInput, { marginTop: 8, fontSize: 12, paddingVertical: 6, marginVertical: 0 }]}
                placeholder="Custom Hex Code (e.g. #00FFFF)"
                placeholderTextColor="#9CA3AF"
                value={routeColor}
                onChangeText={(text) => {
                  if (text.startsWith('#') || text.length === 0) {
                    setRouteColor(text);
                  } else {
                    setRouteColor('#' + text);
                  }
                }}
                maxLength={7}
                autoCapitalize="characters"
              />
            </View>
          </View>

        {/* Share Actions */}
        <View style={styles.actionsContainer}>
          <TouchableOpacity style={styles.secondaryBtn} onPress={handleSelectPhoto} activeOpacity={0.8}>
            <Feather name="image" size={16} color="#4B5563" style={styles.btnIcon} />
            <Text style={styles.secondaryBtnText}>Select Photo</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.primaryBtn} onPress={handleShare} activeOpacity={0.8}>
            <Feather name="share-2" size={16} color="#FFFFFF" style={styles.btnIcon} />
            <Text style={styles.primaryBtnText}>Export Canvas</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screenWrapper: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: '#111827',
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: 13,
    color: '#6B7280',
    marginTop: 2,
    fontWeight: '600',
  },
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 4,
    paddingBottom: 24,
  },
  selectorContainer: {
    marginBottom: 18,
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    color: '#9CA3AF',
    textTransform: 'uppercase',
    marginBottom: 8,
    letterSpacing: 0.5,
  },
  horizontalScroll: {
    flexDirection: 'row',
  },
  selectorItem: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#F3F4F6',
    borderRadius: 16,
    paddingVertical: 10,
    paddingHorizontal: 16,
    marginRight: 8,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.02,
    shadowRadius: 4,
    elevation: 1,
  },
  selectorItemActive: {
    backgroundColor: '#111827',
    borderColor: '#111827',
  },
  selectorHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
  },
  selectorIcon: {
    marginRight: 4,
  },
  selectorType: {
    fontSize: 11,
    fontWeight: '700',
    color: '#4B5563',
    textTransform: 'uppercase',
  },
  selectorDetails: {
    fontSize: 11,
    color: '#9CA3AF',
    fontWeight: '600',
  },
  selectorTextActive: {
    color: '#FFFFFF',
  },
  selectorDetailsActive: {
    color: '#9CA3AF',
  },
  emptySelector: {
    padding: 20,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#F3F4F6',
    marginBottom: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptySelectorIcon: {
    marginBottom: 6,
  },
  emptyText: {
    color: '#9CA3AF',
    fontSize: 12,
    textAlign: 'center',
    fontWeight: '600',
  },
  topPreviewSection: {
    paddingHorizontal: 20,
    paddingBottom: 4,
  },
  previewCanvas: {
    height: 320,
    borderRadius: 24,
    overflow: 'hidden',
    position: 'relative',
    borderWidth: 1,
    borderColor: '#F3F4F6',
    marginBottom: 12,
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.02,
    shadowRadius: 10,
    elevation: 3,
  },
  canvasBackgroundFallback: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F9FAFB',
    padding: 24,
  },
  fallbackOutline: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#D1D5DB',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    height: '100%',
  },
  fallbackIcon: {
    marginBottom: 10,
  },
  fallbackTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#374151',
    marginBottom: 4,
  },
  fallbackSubtitle: {
    fontSize: 11,
    color: '#6B7280',
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: 16,
  },
  glassCard: {
    position: 'absolute',
    left: 24,
    right: 24,
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
  },
  textDark: {
    color: '#111827',
  },
  textWhite: {
    color: '#FFFFFF',
  },
  textLightWhite: {
    color: 'rgba(255, 255, 255, 0.75)',
  },
  textLightDark: {
    color: '#6B7280',
  },
  dividerDark: {
    backgroundColor: '#F3F4F6',
  },
  dividerWhite: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  brandWatermarkDark: {
    borderTopColor: '#F3F4F6',
  },
  brandWatermarkWhite: {
    borderTopColor: 'rgba(255, 255, 255, 0.2)',
  },
  gpsLineContainer: {
    height: 100,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  metricsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  metricItem: {
    flex: 1,
    alignItems: 'center',
  },
  metricVal: {
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  metricLabel: {
    fontSize: 10,
    fontWeight: '600',
    textTransform: 'lowercase',
    marginTop: 2,
  },
  divider: {
    width: 1,
    height: 24,
  },
  brandWatermark: {
    alignItems: 'center',
    borderTopWidth: 1,
    paddingTop: 8,
  },
  watermarkText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  actionsContainer: {
    flexDirection: 'row',
    gap: 10,
  },
  secondaryBtn: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  btnIcon: {
    marginRight: 6,
  },
  secondaryBtnText: {
    color: '#4B5563',
    fontWeight: '700',
    fontSize: 14,
  },
  primaryBtn: {
    flex: 1.2,
    backgroundColor: '#111827',
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
  customizerCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#F3F4F6',
    padding: 16,
    marginBottom: 20,
    gap: 16,
  },
  customizerSection: {
    width: '100%',
  },
  sectionLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#9CA3AF',
    textTransform: 'uppercase',
    marginBottom: 6,
    letterSpacing: 0.5,
  },
  pillRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  customPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  customPillActive: {
    backgroundColor: '#111827',
    borderColor: '#111827',
  },
  pillIconLeft: {
    marginRight: 4,
  },
  customPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#4B5563',
  },
  customPillTextActive: {
    color: '#FFFFFF',
  },
  colorPillRow: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
    paddingVertical: 4,
  },
  colorDot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  colorDotSelected: {
    borderColor: '#111827',
    transform: [{ scale: 1.1 }],
  },
  captionStickerText: {
    fontSize: 13,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 10,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  sidebarLayoutContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  gpsSidebarContainer: {
    flex: 1.2,
    height: 120,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sidebarMetricsCol: {
    flex: 1,
    gap: 8,
    alignItems: 'center',
  },
  sidebarMetricItem: {
    alignItems: 'center',
  },
  sidebarDivider: {
    height: 1,
    width: '60%',
  },
  headerMetricsRow: {
    alignItems: 'center',
    marginBottom: 8,
  },
  headerMetricText: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  captionInput: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 13,
    color: '#111827',
    backgroundColor: '#F9FAFB',
  },
});
