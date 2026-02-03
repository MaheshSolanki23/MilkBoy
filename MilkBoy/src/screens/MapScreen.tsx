import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MapView, { Marker, Polyline } from 'react-native-maps';
import { Delivery, Location } from '../types';
import { Colors } from '../config/constants';
import { firebaseService } from '../services/firebaseService';
import { locationService } from '../services/locationService';
import { formatDistance } from '../utils/distance';

interface MapScreenProps {
  userId: string;
  onDeliveryPress?: (delivery: Delivery) => void;
}

export const MapScreen: React.FC<MapScreenProps> = ({
  userId,
  onDeliveryPress,
}) => {
  const [deliveries, setDeliveries] = useState<Delivery[]>([]);
  const [currentLocation, setCurrentLocation] = useState<Location | null>(null);
  const [loading, setLoading] = useState(true);
  const [mapRegion, setMapRegion] = useState({
    latitude: 23.0225,
    longitude: 72.5714,
    latitudeDelta: 0.05,
    longitudeDelta: 0.05,
  });

  useEffect(() => {
    loadDeliveries();
    getCurrentLocation();

    // Start tracking
    locationService.startTracking((location) => {
      setCurrentLocation(location);
    });

    return () => {
      locationService.stopTracking();
    };
  }, [userId]);

  const loadDeliveries = async () => {
    try {
      const data = await firebaseService.fetchDeliveries(userId);
      setDeliveries(data);
      
      if (data.length > 0) {
        // Center map on first delivery
        const first = data[0];
        setMapRegion({
          latitude: first.latitude,
          longitude: first.longitude,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        });
      }
    } catch (error) {
      console.error('Error loading deliveries:', error);
    } finally {
      setLoading(false);
    }
  };

  const getCurrentLocation = async () => {
    try {
      const location = await locationService.getCurrentLocation();
      setCurrentLocation(location);
      setMapRegion({
        latitude: location.latitude,
        longitude: location.longitude,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05,
      });
    } catch (error) {
      console.error('Error getting location:', error);
    }
  };

  const getMarkerColor = (status: Delivery['status']) => {
    switch (status) {
      case 'completed':
        return Colors.success;
      case 'in_transit':
        return Colors.warning;
      default:
        return Colors.accent;
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={styles.loadingText}>Loading map...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Delivery Map</Text>
        <Text style={styles.subtitle}>
          {deliveries.length} deliveries today
        </Text>
      </View>

      <MapView
        style={styles.map}
        region={mapRegion}
        onRegionChangeComplete={setMapRegion}
        showsUserLocation={true}
        showsMyLocationButton={true}
      >
        {/* Current Location */}
        {currentLocation && (
          <Marker
            coordinate={{
              latitude: currentLocation.latitude,
              longitude: currentLocation.longitude,
            }}
            title="Your Location"
            pinColor={Colors.primary}
          />
        )}

        {/* Delivery Locations */}
        {deliveries.map((delivery) => (
          <Marker
            key={delivery.id}
            coordinate={{
              latitude: delivery.latitude,
              longitude: delivery.longitude,
            }}
            title={delivery.customerName}
            description={`Order ${delivery.orderIndex + 1} - ${delivery.milkQuantity}`}
            pinColor={getMarkerColor(delivery.status)}
            onPress={() => onDeliveryPress?.(delivery)}
          />
        ))}

        {/* Route Path */}
        {deliveries.length > 1 && (
          <Polyline
            coordinates={deliveries.map((d) => ({
              latitude: d.latitude,
              longitude: d.longitude,
            }))}
            strokeColor={Colors.primary}
            strokeWidth={3}
          />
        )}
      </MapView>

      <TouchableOpacity
        style={styles.myLocationButton}
        onPress={getCurrentLocation}
      >
        <Text style={styles.myLocationText}>📍 My Location</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    padding: 16,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.lightGray,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.black,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.gray,
  },
  map: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: Colors.gray,
  },
  myLocationButton: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    backgroundColor: Colors.white,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 24,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  myLocationText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.primary,
  },
});

