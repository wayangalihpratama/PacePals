import React, { useState, useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { Canvas, Path, Skia } from '@shopify/react-native-skia';
import { GPSPoint } from '../types';

interface AnimatedTraceProps {
  route: GPSPoint[];
  width?: number;
  height?: number;
  color?: string;
  duration?: number;
  isStatic?: boolean;
}

export default function AnimatedTrace({
  route,
  width = 200,
  height = 150,
  color = '#10B981',
  duration = 2500,
  isStatic = false,
}: AnimatedTraceProps) {
  // Use React state and requestAnimationFrame for highly compatible animation rendering
  const [progress, setProgress] = useState(isStatic ? 1 : 0);

  useEffect(() => {
    if (isStatic) {
      setProgress(1);
      return;
    }

    let startTime: number | null = null;
    let animationFrameId: number;

    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const elapsed = timestamp - startTime;
      const nextProgress = Math.min(elapsed / duration, 1);

      setProgress(nextProgress);

      if (nextProgress < 1) {
        animationFrameId = requestAnimationFrame(animate);
      }
    };

    setProgress(0);
    animationFrameId = requestAnimationFrame(animate);

    return () => {
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
      }
    };
  }, [route, duration, isStatic]);

  if (route.length < 2) {
    return <View style={{ width, height }} />;
  }

  // Extract coords
  const lats = route.map((p) => p.latitude);
  const lons = route.map((p) => p.longitude);

  const minLat = Math.min(...lats);
  const maxLat = Math.max(...lats);
  const minLon = Math.min(...lons);
  const maxLon = Math.max(...lons);

  // Correct for latitude distortion (degrees longitude are smaller than latitude depending on latitude location)
  const avgLat = (minLat + maxLat) / 2;
  const radLat = (avgLat * Math.PI) / 180;
  const cosLat = Math.cos(radLat);

  const latDelta = maxLat - minLat;
  const lonDelta = (maxLon - minLon) * cosLat;

  const maxDelta = Math.max(latDelta, lonDelta) || 0.00001;

  const padding = 15;
  const graphWidth = width - padding * 2;
  const graphHeight = height - padding * 2;

  // Calculate actual scaling factor based on max dimension delta
  const scale = Math.min(graphWidth / maxDelta, graphHeight / maxDelta);

  // Center offsets
  const xOffset = padding + (graphWidth - lonDelta * scale) / 2;
  const yOffset = padding + (graphHeight - latDelta * scale) / 2;

  // Build Skia Path
  const skiaPath = Skia.Path.Make();

  route.forEach((point, index) => {
    // Apply cosLat to longitude to preserve true spatial geometry scale
    const x = xOffset + ((point.longitude - minLon) * cosLat) * scale;
    const y = yOffset + (latDelta - (point.latitude - minLat)) * scale;

    if (index === 0) {
      skiaPath.moveTo(x, y);
    } else {
      skiaPath.lineTo(x, y);
    }
  });

  return (
    <View style={[styles.container, { width, height }]}>
      <Canvas style={StyleSheet.absoluteFill}>
        <Path
          path={skiaPath}
          color={color}
          strokeWidth={4}
          style="stroke"
          strokeJoin="round"
          strokeCap="round"
          start={0}
          end={progress}
        />
      </Canvas>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignSelf: 'center',
    justifyContent: 'center',
    alignItems: 'center',
  },
});

