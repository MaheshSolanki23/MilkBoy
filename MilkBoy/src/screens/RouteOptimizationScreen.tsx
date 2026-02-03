import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Delivery } from '../types';
import { Colors } from '../config/constants';
import { firebaseService } from '../services/firebaseService';
import { locationService } from '../services/locationService';
import { optimizeRoute, calculateRouteStats } from '../utils/routeOptimization';
import { calculateDistance, formatDistance, formatTime } from '../utils/distance';
import { DeliveryCard } from '../components/DeliveryCard';
import { CustomButton } from '../components/CustomButton';

interface RouteOptimizationScreenProps {
  userId: string;
  onDeliveryPress: (delivery: Delivery) => void;
}

export const RouteOptimizationScreen: React.FC<RouteOptimizationScreenProps> = ({
  userId,
  onDeliveryPress,
}) => {
  const [deliveries, setDeliveries] = useState<Delivery[]>([]);
  const [optimizedDeliveries, setOptimizedDeliveries] = useState<Delivery[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentLocation, setCurrentLocation] = useState<{latitude: number; longitude: number} | null>(null);
  const [routeStats, setRouteStats] = useState({
    totalDistance: 0,
    totalTime: 0,
  });

  useEffect(() => {
    loadAndOptimize();
  }, [userId]);

  const loadAndOptimize = async () => {
    try {
      setLoading(true);
      const data = await firebaseService.fetchDeliveries(userId, 'pending');
      setDeliveries(data);

      if (data.length > 0) {
        // Get current location
        const loc = await locationService.getCurrentLocation();
        const currentLoc = {
          latitude: loc.latitude,
          longitude: loc.longitude,
        };
        setCurrentLocation(currentLoc);

        // Optimize route
        const optimized = optimizeRoute(loc, data);
        const stats = calculateRouteStats(optimized);

        // Update deliveries with optimized order
        const updatedDeliveries = data.map((delivery) => {
          const optimizedItem = optimized.find(
            (opt) => opt.deliveryId === delivery.id
          );
          return {
            ...delivery,
            orderIndex: optimizedItem?.orderIndex || delivery.orderIndex,
            distanceFromPrevious:
              optimizedItem?.distanceFromPrevious || 0,
          };
        });

        // Sort by order index
        updatedDeliveries.sort((a, b) => a.orderIndex - b.orderIndex);

        setOptimizedDeliveries(updatedDeliveries);
        setRouteStats(stats);

        // Save optimized route to Firebase
        await firebaseService.saveRoute(userId, {
          date: new Date().toISOString().split('T')[0],
          optimizedRoute: optimized,
          totalDistance: stats.totalDistance,
          estimatedTime: stats.totalTime,
          updatedAt: new Date(),
        });
      }
    } catch (error) {
      console.error('Error optimizing route:', error);
    } finally {
      setLoading(false);
    }
  };

  const getDistanceToDelivery = (delivery: Delivery): string => {
    if (!currentLocation) return '';
    const distance = calculateDistance(currentLocation, {
      latitude: delivery.latitude,
      longitude: delivery.longitude,
    });
    return formatDistance(distance);
  };

  const openGoogleMaps = (delivery: Delivery) => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${delivery.latitude},${delivery.longitude}`;
    Linking.openURL(url).catch((err) =>
      console.error('Error opening maps:', err)
    );
  };

  const openFullRoute = () => {
    if (optimizedDeliveries.length === 0) return;

    const waypoints = optimizedDeliveries
      .slice(1, -1)
      .map((d) => `${d.latitude},${d.longitude}`)
      .join('/');
    const destination = optimizedDeliveries[optimizedDeliveries.length - 1];
    const url = `https://www.google.com/maps/dir/?api=1&waypoints=${waypoints}&destination=${destination.latitude},${destination.longitude}`;
    Linking.openURL(url).catch((err) =>
      console.error('Error opening maps:', err)
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Optimized Route</Text>
        <Text style={styles.subtitle}>Best path for today's deliveries</Text>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Optimizing route...</Text>
        </View>
      ) : (
        <>
          <View style={styles.statsCard}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>
                {formatDistance(routeStats.totalDistance)}
              </Text>
              <Text style={styles.statLabel}>Total Distance</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>
                {formatTime(routeStats.totalTime)}
              </Text>
              <Text style={styles.statLabel}>Estimated Time</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>
                {optimizedDeliveries.length}
              </Text>
              <Text style={styles.statLabel}>Deliveries</Text>
            </View>
          </View>

          <CustomButton
            title="Open Full Route in Google Maps"
            onPress={openFullRoute}
            variant="primary"
            style={styles.mapsButton}
          />

          <FlatList
            data={optimizedDeliveries}
            keyExtractor={(item) => item.id}
            renderItem={({ item, index }) => (
              <View style={styles.deliveryItem}>
                <View style={styles.orderContainer}>
                  <View style={styles.orderBadge}>
                    <Text style={styles.orderText}>{index + 1}</Text>
                  </View>
                  {index < optimizedDeliveries.length - 1 && (
                    <View style={styles.connector} />
                  )}
                </View>
                <View style={styles.deliveryContent}>
                  <DeliveryCard
                    delivery={item}
                    onPress={() => onDeliveryPress(item)}
                    showOrderIndex={false}
                  />
                  <TouchableOpacity
                    style={styles.navigateButton}
                    onPress={() => openGoogleMaps(item)}
                  >
                    <Text style={styles.navigateText}>
                      🗺️ Navigate {getDistanceToDelivery(item) ? `(${getDistanceToDelivery(item)})` : ''}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
            contentContainerStyle={styles.listContent}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyEmoji}>🗺️</Text>
                <Text style={styles.emptyText}>No deliveries to optimize</Text>
              </View>
            }
          />
        </>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    padding: 20,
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: Colors.gray,
  },
  statsCard: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    margin: 16,
    borderRadius: 16,
    padding: 20,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.primary,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: Colors.gray,
  },
  statDivider: {
    width: 1,
    backgroundColor: Colors.lightGray,
    marginHorizontal: 16,
  },
  mapsButton: {
    marginHorizontal: 16,
    marginBottom: 16,
  },
  listContent: {
    padding: 16,
    paddingTop: 0,
  },
  deliveryItem: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  orderContainer: {
    alignItems: 'center',
    marginRight: 12,
  },
  orderBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  orderText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '700',
  },
  connector: {
    width: 2,
    height: 60,
    backgroundColor: Colors.primary,
    marginTop: 4,
  },
  deliveryContent: {
    flex: 1,
  },
  navigateButton: {
    marginTop: 8,
    backgroundColor: Colors.secondary,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  navigateText: {
    color: Colors.white,
    fontSize: 14,
    fontWeight: '600',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyEmoji: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.black,
  },
});

