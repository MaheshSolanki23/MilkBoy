import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MapView, { Marker } from 'react-native-maps';
import { Delivery } from '../types';
import { Colors } from '../config/constants';
import { CustomButton } from '../components/CustomButton';
import { firebaseService } from '../services/firebaseService';
import { locationService } from '../services/locationService';
import { calculateDistance, formatDistance } from '../utils/distance';

interface DeliveryDetailsScreenProps {
  delivery: Delivery;
  onBack: () => void;
  onStatusUpdate: () => void;
}

export const DeliveryDetailsScreen: React.FC<DeliveryDetailsScreenProps> = ({
  delivery,
  onBack,
  onStatusUpdate,
}) => {
  const [updating, setUpdating] = useState(false);
  const [distanceToLocation, setDistanceToLocation] = useState<number | null>(null);

  useEffect(() => {
    calculateDistanceToDelivery();
  }, []);

  const calculateDistanceToDelivery = async () => {
    try {
      const currentLocation = await locationService.getCurrentLocation();
      const distance = calculateDistance(currentLocation, {
        latitude: delivery.latitude,
        longitude: delivery.longitude,
      });
      setDistanceToLocation(distance);
    } catch (error) {
      console.error('Error calculating distance:', error);
    }
  };

  const handleCall = () => {
    if (delivery.phone) {
      Linking.openURL(`tel:${delivery.phone}`).catch((err) =>
        console.error('Error calling:', err)
      );
    } else {
      Alert.alert('No phone number', 'Phone number not available');
    }
  };

  const handleNavigate = () => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${delivery.latitude},${delivery.longitude}`;
    Linking.openURL(url).catch((err) =>
      console.error('Error opening maps:', err)
    );
  };

  const handleMarkComplete = async () => {
    Alert.alert(
      'Mark as Complete',
      'Are you sure you want to mark this delivery as complete?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Complete',
          onPress: async () => {
            setUpdating(true);
            try {
              await firebaseService.updateDeliveryStatus(
                delivery.id,
                'completed'
              );
              onStatusUpdate();
              onBack();
            } catch (error) {
              console.error('Error updating status:', error);
              Alert.alert('Error', 'Failed to update delivery status');
            } finally {
              setUpdating(false);
            }
          },
        },
      ]
    );
  };

  const getStatusColor = () => {
    switch (delivery.status) {
      case 'completed':
        return Colors.success;
      case 'in_transit':
        return Colors.warning;
      default:
        return Colors.accent;
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Delivery Details</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.statusBadge}>
          <View
            style={[styles.statusDot, { backgroundColor: getStatusColor() }]}
          />
          <Text style={styles.statusText}>
            {delivery.status.toUpperCase().replace('_', ' ')}
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Customer Information</Text>
          <View style={styles.infoRow}>
            <Text style={styles.label}>Name:</Text>
            <Text style={styles.value}>{delivery.customerName}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.label}>Address:</Text>
            <Text style={styles.value}>{delivery.address}</Text>
          </View>
          {delivery.phone && (
            <View style={styles.infoRow}>
              <Text style={styles.label}>Phone:</Text>
              <Text style={styles.value}>{delivery.phone}</Text>
            </View>
          )}
          <View style={styles.infoRow}>
            <Text style={styles.label}>Milk Quantity:</Text>
            <Text style={styles.value}>{delivery.milkQuantity}</Text>
          </View>
          {delivery.distanceFromPrevious !== undefined && (
            <View style={styles.infoRow}>
              <Text style={styles.label}>Distance:</Text>
              <Text style={styles.value}>
                {formatDistance(delivery.distanceFromPrevious)}
              </Text>
            </View>
          )}
        </View>

        <View style={styles.mapContainer}>
          <MapView
            style={styles.map}
            initialRegion={{
              latitude: delivery.latitude,
              longitude: delivery.longitude,
              latitudeDelta: 0.01,
              longitudeDelta: 0.01,
            }}
            scrollEnabled={false}
          >
            <Marker
              coordinate={{
                latitude: delivery.latitude,
                longitude: delivery.longitude,
              }}
              title={delivery.customerName}
              pinColor={getStatusColor()}
            />
          </MapView>
        </View>

        <View style={styles.actionsContainer}>
          <CustomButton
            title="☎️ Call Customer"
            onPress={handleCall}
            variant="outline"
            style={styles.actionButton}
          />
          <View style={styles.navigateButtonContainer}>
            <CustomButton
              title={
                distanceToLocation
                  ? `🗺️ Navigate (${formatDistance(distanceToLocation)})`
                  : '🗺️ Navigate'
              }
              onPress={handleNavigate}
              variant="primary"
              style={styles.actionButton}
            />
          </View>
        </View>

        {delivery.status !== 'completed' && (
          <CustomButton
            title="✅ Mark as Complete"
            onPress={handleMarkComplete}
            loading={updating}
            variant="secondary"
            style={styles.completeButton}
          />
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.lightGray,
  },
  backButton: {
    padding: 8,
  },
  backText: {
    fontSize: 16,
    color: Colors.primary,
    fontWeight: '600',
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.black,
  },
  placeholder: {
    width: 60,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  statusDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  statusText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.black,
  },
  card: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.black,
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    marginBottom: 12,
    alignItems: 'flex-start',
  },
  label: {
    fontSize: 14,
    color: Colors.gray,
    minWidth: 100,
    fontWeight: '500',
  },
  value: {
    fontSize: 14,
    color: Colors.black,
    flex: 1,
    fontWeight: '400',
  },
  mapContainer: {
    height: 250,
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 16,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  map: {
    flex: 1,
  },
  actionsContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  actionButton: {
    flex: 1,
  },
  navigateButtonContainer: {
    flex: 1,
  },
  completeButton: {
    marginTop: 8,
  },
});

