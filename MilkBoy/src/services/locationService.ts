import Geolocation from '@react-native-community/geolocation';
import { Location } from '../types';
import { TRACKING_INTERVAL, MIN_DISTANCE_UPDATE } from '../config/constants';
import { calculateDistance } from '../utils/distance';

export class LocationService {
  private watchId: number | null = null;
  private lastLocation: Location | null = null;
  private onLocationUpdate?: (location: Location) => void;

  /**
   * Get current location once
   */
  getCurrentLocation(): Promise<Location> {
    return new Promise((resolve, reject) => {
      Geolocation.getCurrentPosition(
        (position) => {
          const location: Location = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            speed: position.coords.speed || 0,
            heading: position.coords.heading || 0,
            timestamp: Date.now(),
          };
          resolve(location);
        },
        (error) => {
          reject(error);
        },
        {
          enableHighAccuracy: true,
          timeout: 15000,
          maximumAge: 10000,
        }
      );
    });
  }

  /**
   * Start watching location updates
   */
  startTracking(
    onUpdate: (location: Location) => void
  ): void {
    this.onLocationUpdate = onUpdate;

    this.watchId = Geolocation.watchPosition(
      (position) => {
        const newLocation: Location = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          speed: position.coords.speed || 0,
          heading: position.coords.heading || 0,
          isMoving: (position.coords.speed || 0) > 0,
          timestamp: Date.now(),
        };

        // Only update if moved significant distance
        if (
          !this.lastLocation ||
          calculateDistance(this.lastLocation, newLocation) >=
            MIN_DISTANCE_UPDATE
        ) {
          this.lastLocation = newLocation;
          this.onLocationUpdate?.(newLocation);
        }
      },
      (error) => {
        console.error('Location tracking error:', error);
      },
      {
        enableHighAccuracy: true,
        distanceFilter: MIN_DISTANCE_UPDATE,
        interval: TRACKING_INTERVAL,
      }
    );
  }

  /**
   * Stop watching location updates
   */
  stopTracking(): void {
    if (this.watchId !== null) {
      Geolocation.clearWatch(this.watchId);
      this.watchId = null;
      this.lastLocation = null;
      this.onLocationUpdate = undefined;
    }
  }

  /**
   * Check if tracking is active
   */
  isTracking(): boolean {
    return this.watchId !== null;
  }
}

export const locationService = new LocationService();

