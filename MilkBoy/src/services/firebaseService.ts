// Firebase Service (Mock implementation - Replace with actual Firebase)
// Note: Install @react-native-firebase packages for production use

import { Delivery, User, ActiveDelivery, RouteData } from '../types';

// Mock data for development
const mockDeliveries: Delivery[] = [
  {
    id: 'del_001',
    deliveryBoyId: 'boy_123',
    customerName: 'રમેશ પટેલ',
    address: 'વસ્ત્રાપુર, અમદાવાદ',
    latitude: 23.0352,
    longitude: 72.5644,
    milkQuantity: '2 Liters',
    status: 'pending',
    orderIndex: 0,
    phone: '+919876543210',
    createdAt: new Date(),
  },
  {
    id: 'del_002',
    deliveryBoyId: 'boy_123',
    customerName: 'મુકેશ શાહ',
    address: 'સટેલાઇટ, અમદાવાદ',
    latitude: 23.0258,
    longitude: 72.5098,
    milkQuantity: '1 Liter',
    status: 'pending',
    orderIndex: 1,
    phone: '+919876543211',
    createdAt: new Date(),
  },
];

class FirebaseService {
  /**
   * Fetch deliveries for a delivery boy
   */
  async fetchDeliveries(
    deliveryBoyId: string,
    status?: 'pending' | 'in_transit' | 'completed'
  ): Promise<Delivery[]> {
    // Mock implementation
    await new Promise((resolve) => setTimeout(resolve, 500));
    
    let filtered = mockDeliveries.filter(
      (d) => d.deliveryBoyId === deliveryBoyId
    );
    
    if (status) {
      filtered = filtered.filter((d) => d.status === status);
    }
    
    return filtered.sort((a, b) => a.orderIndex - b.orderIndex);
  }

  /**
   * Add new delivery
   */
  async addDelivery(delivery: Omit<Delivery, 'id' | 'createdAt'>): Promise<string> {
    // Mock implementation
    await new Promise((resolve) => setTimeout(resolve, 300));
    const newId = `del_${Date.now()}`;
    mockDeliveries.push({
      ...delivery,
      id: newId,
      createdAt: new Date(),
    });
    return newId;
  }

  /**
   * Update delivery status
   */
  async updateDeliveryStatus(
    deliveryId: string,
    status: Delivery['status']
  ): Promise<void> {
    // Mock implementation
    await new Promise((resolve) => setTimeout(resolve, 200));
    const delivery = mockDeliveries.find((d) => d.id === deliveryId);
    if (delivery) {
      delivery.status = status;
      if (status === 'completed') {
        delivery.completedAt = new Date();
      }
    }
  }

  /**
   * Update delivery order index
   */
  async updateDeliveryOrder(
    deliveryId: string,
    orderIndex: number
  ): Promise<void> {
    // Mock implementation
    await new Promise((resolve) => setTimeout(resolve, 200));
    const delivery = mockDeliveries.find((d) => d.id === deliveryId);
    if (delivery) {
      delivery.orderIndex = orderIndex;
    }
  }

  /**
   * Save optimized route
   */
  async saveRoute(
    deliveryBoyId: string,
    routeData: RouteData
  ): Promise<void> {
    // Mock implementation
    await new Promise((resolve) => setTimeout(resolve, 300));
    console.log('Route saved:', routeData);
  }

  /**
   * Update active delivery tracking
   */
  async updateActiveDelivery(
    deliveryId: string,
    location: ActiveDelivery['currentLocation']
  ): Promise<void> {
    // Mock implementation
    await new Promise((resolve) => setTimeout(resolve, 100));
    console.log('Active delivery updated:', deliveryId, location);
  }

  /**
   * Subscribe to active delivery updates
   */
  subscribeToActiveDelivery(
    deliveryId: string,
    callback: (data: ActiveDelivery | null) => void
  ): () => void {
    // Mock implementation - return unsubscribe function
    return () => {};
  }

  /**
   * User authentication
   */
  async login(email: string, password: string): Promise<User> {
    // Mock implementation
    await new Promise((resolve) => setTimeout(resolve, 1000));
    return {
      id: 'boy_123',
      name: 'Delivery Boy',
      phone: '+919876543210',
      email: email,
      role: 'delivery_boy',
      createdAt: new Date(),
    };
  }

  /**
   * Sign out
   */
  async signOut(): Promise<void> {
    // Mock implementation
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
}

export const firebaseService = new FirebaseService();

