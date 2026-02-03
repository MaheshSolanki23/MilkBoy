export interface User {
  id: string;
  name: string;
  phone: string;
  email: string;
  role: 'delivery_boy' | 'customer';
  createdAt: Date;
}

export interface Delivery {
  id: string;
  deliveryBoyId: string;
  customerName: string;
  address: string;
  latitude: number;
  longitude: number;
  milkQuantity: string;
  status: 'pending' | 'in_transit' | 'completed';
  orderIndex: number;
  distanceFromPrevious?: number;
  phone?: string;
  createdAt: Date;
  completedAt?: Date;
}

export interface Location {
  latitude: number;
  longitude: number;
  speed?: number;
  heading?: number;
  isMoving?: boolean;
  timestamp?: number;
}

export interface ActiveDelivery {
  deliveryId: string;
  deliveryBoyId: string;
  currentLocation: Location;
  status: 'in_transit';
  lastUpdated: Date;
}

export interface OptimizedRoute {
  deliveryId: string;
  orderIndex: number;
  distanceFromPrevious: number;
  estimatedTime: number;
}

export interface RouteData {
  date: string;
  optimizedRoute: OptimizedRoute[];
  totalDistance: number;
  estimatedTime: number;
  updatedAt: Date;
}

