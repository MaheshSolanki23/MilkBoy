import { Delivery, Location, OptimizedRoute } from '../types';
import { calculateDistance, calculateETA } from './distance';
import { AVERAGE_SPEED } from '../config/constants';

/**
 * Nearest Neighbor Algorithm for Route Optimization
 * Finds the shortest route by always selecting the nearest unvisited location
 */
export function optimizeRoute(
  currentLocation: Location,
  deliveries: Delivery[]
): OptimizedRoute[] {
  const optimizedRoute: OptimizedRoute[] = [];
  const unvisited = [...deliveries];
  let current = currentLocation;

  while (unvisited.length > 0) {
    // Find nearest location
    let nearestIndex = 0;
    let minDistance = calculateDistance(current, {
      latitude: unvisited[0].latitude,
      longitude: unvisited[0].longitude,
    });

    for (let i = 1; i < unvisited.length; i++) {
      const distance = calculateDistance(current, {
        latitude: unvisited[i].latitude,
        longitude: unvisited[i].longitude,
      });
      if (distance < minDistance) {
        minDistance = distance;
        nearestIndex = i;
      }
    }

    // Add nearest location to route
    const nearest = unvisited.splice(nearestIndex, 1)[0];
    const estimatedTime = calculateETA(minDistance, AVERAGE_SPEED);

    optimizedRoute.push({
      deliveryId: nearest.id,
      orderIndex: optimizedRoute.length,
      distanceFromPrevious: minDistance,
      estimatedTime,
    });

    // Update current position
    current = {
      latitude: nearest.latitude,
      longitude: nearest.longitude,
    };
  }

  return optimizedRoute;
}

/**
 * Calculate total distance and time for optimized route
 */
export function calculateRouteStats(route: OptimizedRoute[]): {
  totalDistance: number;
  totalTime: number;
} {
  const totalDistance = route.reduce(
    (sum, r) => sum + r.distanceFromPrevious,
    0
  );
  const totalTime = route.reduce((sum, r) => sum + r.estimatedTime, 0);

  return { totalDistance, totalTime };
}

/**
 * Insert new delivery into optimized route
 */
export function insertDeliveryIntoRoute(
  newDelivery: Delivery,
  currentLocation: Location,
  existingRoute: OptimizedRoute[],
  allDeliveries: Delivery[]
): OptimizedRoute[] {
  // Re-optimize with new delivery included
  const updatedDeliveries = [...allDeliveries, newDelivery];
  return optimizeRoute(currentLocation, updatedDeliveries);
}

