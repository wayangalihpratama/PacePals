import React, { useState, useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { Canvas, Path, Skia } from '@shopify/react-native-skia';
import { GPSPoint } from '../types';

interface AnimatedTraceProps {
  route: GPSPoint[];
  width?: number;
  height?: number;
}

export default function AnimatedTrace({ route, width = 200, height = 150 }: AnimatedTraceProps) {
  // Use React state and requestAnimationFrame for highly compatible animation rendering
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let startTime: number | null = null;
    const duration = 2500; // 2.5 seconds drawing animation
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
      cancelAnimationFrame(animationFrameId);
    };
  }, [route]);

  if (route.length < 2) {
    return <View style={{ width, height }} />;
  }

  // Normalize route points to fit inside [15, width - 15] and [15, height - 15] viewport bounds
  const lats = route.map((p) => p.latitude);
  const lons = route.map((p) => p.longitude);

  const minLat = Math.min(...lats);
  const maxLat = Math.max(...lats);
  const minLon = Math.min(...lons);
  const maxLon = Math.max(...lons);

  const latRange = maxLat - minLat || 1;
  const lonRange = maxLon - minLon || 1;

  const padding = 15;
  const graphWidth = width - padding * 2;
  const graphHeight = height - padding * 2;

  // Build Skia Path
  const skiaPath = Skia.Path.Make();

  route.forEach((point, index) => {
    // Map longitude to X (left to right)
    const x = padding + ((point.longitude - minLon) / lonRange) * graphWidth;
    // Map latitude to Y (bottom to top, so invert Y to fit screen coordinates)
    const y = padding + (1 - (point.latitude - minLat) / latRange) * graphHeight;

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
          color="#5CD2A1"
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
