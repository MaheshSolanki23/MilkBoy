import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Delivery } from '../types';
import { DeliveryCard } from '../components/DeliveryCard';
import { CustomButton } from '../components/CustomButton';
import { Colors } from '../config/constants';
import { firebaseService } from '../services/firebaseService';
import { locationService } from '../services/locationService';
import { formatDistance } from '../utils/distance';

interface DashboardScreenProps {
  userId: string;
  onDeliveryPress: (delivery: Delivery) => void;
  onMapPress: () => void;
  onAddLocationPress: () => void;
}

export const DashboardScreen: React.FC<DashboardScreenProps> = ({
  userId,
  onDeliveryPress,
  onMapPress,
  onAddLocationPress,
}) => {
  const [deliveries, setDeliveries] = useState<Delivery[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isTracking, setIsTracking] = useState(false);
  const [stats, setStats] = useState({
    pending: 0,
    completed: 0,
    totalDistance: 0,
  });

  useEffect(() => {
    loadDeliveries();
  }, [userId]);

  const loadDeliveries = async () => {
    try {
      const data = await firebaseService.fetchDeliveries(userId, 'pending');
      setDeliveries(data);
      
      const completed = await firebaseService.fetchDeliveries(userId, 'completed');
      const totalDistance = data.reduce(
        (sum, d) => sum + (d.distanceFromPrevious || 0),
        0
      );
      
      setStats({
        pending: data.length,
        completed: completed.length,
        totalDistance,
      });
    } catch (error) {
      console.error('Error loading deliveries:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadDeliveries();
  };

  const toggleTracking = () => {
    if (isTracking) {
      locationService.stopTracking();
      setIsTracking(false);
    } else {
      locationService.startTracking((location) => {
        console.log('Location updated:', location);
      });
      setIsTracking(true);
    }
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header with Gradient Effect */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <View>
            <Text style={styles.greeting}>{getGreeting()}! 👋</Text>
            <Text style={styles.subtitle}>Ready to deliver today?</Text>
          </View>
          <View style={styles.headerIcon}>
            <Text style={styles.headerIconText}>🥛</Text>
          </View>
        </View>
      </View>

      {/* Stats Cards */}
      <View style={styles.statsContainer}>
        <View style={[styles.statCard, styles.statCardPrimary]}>
          <View style={styles.statIconContainer}>
            <Text style={styles.statIcon}>📦</Text>
          </View>
          <Text style={styles.statValue}>{stats.pending}</Text>
          <Text style={styles.statLabel}>Pending</Text>
        </View>
        
        <View style={[styles.statCard, styles.statCardSuccess]}>
          <View style={styles.statIconContainer}>
            <Text style={styles.statIcon}>✓</Text>
          </View>
          <Text style={styles.statValue}>{stats.completed}</Text>
          <Text style={styles.statLabel}>Completed</Text>
        </View>
        
        <View style={[styles.statCard, styles.statCardInfo]}>
          <View style={styles.statIconContainer}>
            <Text style={styles.statIcon}>📏</Text>
          </View>
          <Text style={styles.statValue}>
            {formatDistance(stats.totalDistance)}
          </Text>
          <Text style={styles.statLabel}>Distance</Text>
        </View>
      </View>

      {/* Action Buttons */}
      <View style={styles.actionsContainer}>
        <TouchableOpacity
          style={[
            styles.actionButton,
            isTracking && styles.actionButtonActive,
          ]}
          onPress={toggleTracking}
        >
          <Text style={styles.actionButtonIcon}>
            {isTracking ? '⏸️' : '▶️'}
          </Text>
          <Text
            style={[
              styles.actionButtonText,
              isTracking && styles.actionButtonTextActive,
            ]}
          >
            {isTracking ? 'Tracking' : 'Start'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionButton, styles.actionButtonMap]}
          onPress={onMapPress}
        >
          <Text style={styles.actionButtonIcon}>🗺️</Text>
          <Text style={styles.actionButtonText}>Map</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionButton, styles.actionButtonAdd]}
          onPress={onAddLocationPress}
        >
          <Text style={styles.actionButtonIcon}>+</Text>
          <Text style={styles.actionButtonText}>Add</Text>
        </TouchableOpacity>
      </View>

      {/* Deliveries List */}
      <View style={styles.listHeader}>
        <Text style={styles.listTitle}>Today's Deliveries</Text>
        <Text style={styles.listCount}>({deliveries.length})</Text>
      </View>

      <FlatList
        data={deliveries}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <DeliveryCard
            delivery={item}
            onPress={() => onDeliveryPress(item)}
          />
        )}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[Colors.primary]}
            tintColor={Colors.primary}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIconContainer}>
              <Text style={styles.emptyEmoji}>📦</Text>
            </View>
            <Text style={styles.emptyText}>No deliveries yet</Text>
            <Text style={styles.emptySubtext}>
              Tap "Add" to add your first delivery location
            </Text>
            <TouchableOpacity
              style={styles.emptyButton}
              onPress={onAddLocationPress}
            >
              <Text style={styles.emptyButtonText}>+ Add Location</Text>
            </TouchableOpacity>
          </View>
        }
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    paddingTop: 8,
    paddingBottom: 20,
    paddingHorizontal: 20,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.lightGray + '60',
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  greeting: {
    fontSize: 28,
    fontWeight: '800',
    color: Colors.black,
    marginBottom: 4,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 15,
    color: Colors.gray,
    fontWeight: '500',
  },
  headerIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.milk,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Colors.milkDark,
  },
  headerIconText: {
    fontSize: 28,
  },
  statsContainer: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.white,
    borderRadius: 18,
    padding: 16,
    alignItems: 'center',
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
    borderWidth: 1,
    borderColor: Colors.lightGray + '40',
  },
  statCardPrimary: {
    borderTopWidth: 3,
    borderTopColor: Colors.primary,
  },
  statCardSuccess: {
    borderTopWidth: 3,
    borderTopColor: Colors.success,
  },
  statCardInfo: {
    borderTopWidth: 3,
    borderTopColor: Colors.primaryLight,
  },
  statIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  statIcon: {
    fontSize: 20,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '800',
    color: Colors.black,
    marginBottom: 4,
    letterSpacing: -0.5,
  },
  statLabel: {
    fontSize: 12,
    color: Colors.gray,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  actionsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingBottom: 16,
    gap: 10,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.white,
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: Colors.lightGray,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  actionButtonActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  actionButtonMap: {
    borderColor: Colors.secondary + '60',
  },
  actionButtonAdd: {
    borderColor: Colors.accent + '60',
  },
  actionButtonIcon: {
    fontSize: 18,
    marginRight: 6,
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.black,
  },
  actionButtonTextActive: {
    color: Colors.white,
  },
  listHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  listTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.black,
    marginRight: 8,
  },
  listCount: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.primary,
  },
  listContent: {
    padding: 16,
    paddingTop: 0,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
    paddingHorizontal: 40,
  },
  emptyIconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: Colors.milk,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
    borderWidth: 3,
    borderColor: Colors.milkDark,
  },
  emptyEmoji: {
    fontSize: 50,
  },
  emptyText: {
    fontSize: 22,
    fontWeight: '700',
    color: Colors.black,
    marginBottom: 8,
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: 15,
    color: Colors.gray,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 22,
  },
  emptyButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 16,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  emptyButtonText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '700',
  },
});
