import * as Location from "expo-location";
import * as TaskManager from "expo-task-manager";
import { DeviceEventEmitter } from "react-native";
import { GPSPoint } from "../types";

export const LOCATION_TASK_NAME = "BACKGROUND-GPS-TRACKING";

// Define the background task
TaskManager.defineTask(LOCATION_TASK_NAME, async ({ data, error }) => {
  if (error) {
    console.error("Background location tracking task error:", error);
    return;
  }
  if (data) {
    const { locations } = data as { locations: Location.LocationObject[] };
    if (locations && locations.length > 0) {
      const location = locations[0];
      const point: GPSPoint = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        altitude: location.coords.altitude,
        timestamp: location.timestamp,
      };

      // Emit event to update foreground UI
      DeviceEventEmitter.emit("GPS_POINT_RECEIVED", point);
    }
  }
});

export async function requestLocationPermissions(): Promise<{
  foreground: boolean;
  background: boolean;
}> {
  const { status: foregroundStatus } =
    await Location.requestForegroundPermissionsAsync();
  if (foregroundStatus !== "granted") {
    return { foreground: false, background: false };
  }
  try {
    const { status: backgroundStatus } =
      await Location.requestBackgroundPermissionsAsync();
    return { foreground: true, background: backgroundStatus === "granted" };
  } catch (error) {
    console.warn("Background permission request failed/not supported:", error);
    return { foreground: true, background: false };
  }
}

export async function startBackgroundLocationUpdates(): Promise<void> {
  const hasStarted =
    await Location.hasStartedLocationUpdatesAsync(LOCATION_TASK_NAME);
  if (hasStarted) return;

  await Location.startLocationUpdatesAsync(LOCATION_TASK_NAME, {
    accuracy: Location.Accuracy.BestForNavigation,
    timeInterval: 5000, // 5 seconds
    distanceInterval: 10, // 10 meters
    foregroundService: {
      notificationTitle: "PacePals is tracking your workout",
      notificationBody: "Recording location data offline...",
      notificationColor: "#5CD2A1",
    },
  });
}

export async function stopBackgroundLocationUpdates(): Promise<void> {
  const hasStarted =
    await Location.hasStartedLocationUpdatesAsync(LOCATION_TASK_NAME);
  if (hasStarted) {
    await Location.stopLocationUpdatesAsync(LOCATION_TASK_NAME);
  }
}
