import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { CustomInput } from '../components/CustomInput';
import { CustomButton } from '../components/CustomButton';
import { Colors } from '../config/constants';
import { locationService } from '../services/locationService';
import { firebaseService } from '../services/firebaseService';
import { Delivery } from '../types';
import { calculateDistance, formatDistance } from '../utils/distance';

interface AddLocationScreenProps {
  userId: string;
  onLocationAdded: () => void;
  onCancel: () => void;
}

export const AddLocationScreen: React.FC<AddLocationScreenProps> = ({
  userId,
  onLocationAdded,
  onCancel,
}) => {
  const [customerName, setCustomerName] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [milkQuantity, setMilkQuantity] = useState('2 Liters');
  const [selectedLocation, setSelectedLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const [currentLocation, setCurrentLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [mapReady, setMapReady] = useState(false);
  const [distanceFromCurrent, setDistanceFromCurrent] = useState<number | null>(null);

  useEffect(() => {
    getCurrentLocation();
  }, []);

  useEffect(() => {
    if (selectedLocation && currentLocation) {
      const distance = calculateDistance(
        {
          latitude: currentLocation.latitude,
          longitude: currentLocation.longitude,
        },
        {
          latitude: selectedLocation.latitude,
          longitude: selectedLocation.longitude,
        }
      );
      setDistanceFromCurrent(distance);
    }
  }, [selectedLocation, currentLocation]);

  const getCurrentLocation = async () => {
    try {
      setLoading(true);
      const location = await locationService.getCurrentLocation();
      const loc = {
        latitude: location.latitude,
        longitude: location.longitude,
      };
      setCurrentLocation(loc);
      setSelectedLocation(loc);
    } catch (error) {
      console.error('Error getting location:', error);
      Alert.alert(
        'Location Error',
        'Could not get your location. Please enable location permissions.'
      );
      // Default to Ahmedabad
      const defaultLoc = {
        latitude: 23.0225,
        longitude: 72.5714,
      };
      setCurrentLocation(defaultLoc);
      setSelectedLocation(defaultLoc);
    } finally {
      setLoading(false);
    }
  };

  const handleMapPress = (event: any) => {
    const { latitude, longitude } = event.nativeEvent.coordinate;
    setSelectedLocation({ latitude, longitude });
  };

  const handleUseCurrentLocation = () => {
    if (currentLocation) {
      setSelectedLocation(currentLocation);
    }
  };

  const handleSave = async () => {
    if (!customerName.trim()) {
      Alert.alert('Error', 'Please enter customer name');
      return;
    }
    if (!address.trim()) {
      Alert.alert('Error', 'Please enter address');
      return;
    }
    if (!selectedLocation) {
      Alert.alert('Error', 'Please select a location on the map');
      return;
    }

    setSaving(true);
    try {
      const newDelivery: Omit<Delivery, 'id' | 'createdAt' | 'orderIndex'> = {
        deliveryBoyId: userId,
        customerName: customerName.trim(),
        address: address.trim(),
        latitude: selectedLocation.latitude,
        longitude: selectedLocation.longitude,
        milkQuantity,
        status: 'pending',
        phone: phone.trim() || undefined,
      };

      await firebaseService.addDelivery(newDelivery);
      Alert.alert('Success', 'Location added successfully!', [
        {
          text: 'OK',
          onPress: onLocationAdded,
        },
      ]);
    } catch (error) {
      console.error('Error saving delivery:', error);
      Alert.alert('Error', 'Failed to save location. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const mapRegion = selectedLocation || currentLocation || {
    latitude: 23.0225,
    longitude: 72.5714,
    latitudeDelta: 0.05,
    longitudeDelta: 0.05,
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={styles.loadingText}>Getting your location...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <View style={styles.header}>
          <TouchableOpacity onPress={onCancel} style={styles.cancelButton}>
            <View style={styles.cancelButtonInner}>
              <Text style={styles.cancelText}>✕</Text>
            </View>
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <Text style={styles.title}>📍 Add New Location</Text>
            <Text style={styles.subtitle}>Tap on map to select</Text>
          </View>
          <TouchableOpacity
            onPress={handleUseCurrentLocation}
            style={styles.currentLocationButton}
          >
            <View style={styles.currentLocationButtonInner}>
              <Text style={styles.currentLocationText}>📍</Text>
            </View>
          </TouchableOpacity>
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.mapContainer}>
            <MapView
              provider={PROVIDER_GOOGLE}
              style={styles.map}
              initialRegion={{
                latitude: mapRegion.latitude,
                longitude: mapRegion.longitude,
                latitudeDelta: 0.01,
                longitudeDelta: 0.01,
              }}
              onPress={handleMapPress}
              onMapReady={() => setMapReady(true)}
              showsUserLocation={true}
              showsMyLocationButton={false}
              mapType="standard"
            >
              {/* Current Location Marker */}
              {currentLocation && (
                <Marker
                  coordinate={currentLocation}
                  title="Your Location"
                  pinColor={Colors.primary}
                  identifier="current"
                />
              )}

              {/* Selected Location Marker */}
              {selectedLocation && (
                <Marker
                  coordinate={selectedLocation}
                  title="Selected Location"
                  pinColor={Colors.accent}
                  identifier="selected"
                />
              )}
            </MapView>

            {!mapReady && (
              <View style={styles.mapLoadingOverlay}>
                <ActivityIndicator size="large" color={Colors.primary} />
                <Text style={styles.mapLoadingText}>Loading map...</Text>
              </View>
            )}

            <View style={styles.mapHintContainer}>
              <View style={styles.mapHintBox}>
                <Text style={styles.mapHintIcon}>📍</Text>
                <Text style={styles.mapHintText}>
                  Tap on map to select location
                </Text>
              </View>
            </View>

            {selectedLocation && distanceFromCurrent !== null && (
              <View style={styles.distanceBadge}>
                <Text style={styles.distanceText}>
                  📏 {formatDistance(distanceFromCurrent)} away
                </Text>
              </View>
            )}
          </View>

          <View style={styles.form}>
            <View style={styles.formHeader}>
              <Text style={styles.formTitle}>Customer Details</Text>
            </View>

            <CustomInput
              label="👤 Customer Name"
              placeholder="Enter customer name"
              value={customerName}
              onChangeText={setCustomerName}
              autoCapitalize="words"
            />

            <CustomInput
              label="📍 Address"
              placeholder="Enter full address"
              value={address}
              onChangeText={setAddress}
              multiline
              numberOfLines={3}
              autoCapitalize="sentences"
            />

            <CustomInput
              label="📱 Phone Number"
              placeholder="Enter phone number"
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
            />

            <View style={styles.quantityContainer}>
              <Text style={styles.quantityLabel}>🥛 Milk Quantity</Text>
              <View style={styles.quantityButtons}>
                {['1 Liter', '2 Liters', '3 Liters', '5 Liters'].map((qty) => (
                  <TouchableOpacity
                    key={qty}
                    style={[
                      styles.quantityButton,
                      milkQuantity === qty && styles.quantityButtonActive,
                    ]}
                    onPress={() => setMilkQuantity(qty)}
                  >
                    <Text
                      style={[
                        styles.quantityButtonText,
                        milkQuantity === qty && styles.quantityButtonTextActive,
                      ]}
                    >
                      {qty}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {selectedLocation && (
              <View style={styles.locationInfoCard}>
                <View style={styles.locationInfoHeader}>
                  <Text style={styles.locationInfoTitle}>📍 Selected Location</Text>
                </View>
                <View style={styles.locationInfoContent}>
                  <View style={styles.coordinateRow}>
                    <Text style={styles.coordinateLabel}>Latitude:</Text>
                    <Text style={styles.coordinateValue}>
                      {selectedLocation.latitude.toFixed(6)}
                    </Text>
                  </View>
                  <View style={styles.coordinateRow}>
                    <Text style={styles.coordinateLabel}>Longitude:</Text>
                    <Text style={styles.coordinateValue}>
                      {selectedLocation.longitude.toFixed(6)}
                    </Text>
                  </View>
                  {distanceFromCurrent !== null && (
                    <View style={styles.coordinateRow}>
                      <Text style={styles.coordinateLabel}>Distance:</Text>
                      <Text style={styles.coordinateValue}>
                        {formatDistance(distanceFromCurrent)}
                      </Text>
                    </View>
                  )}
                </View>
              </View>
            )}

            <CustomButton
              title={saving ? 'Saving...' : '✅ Save Location'}
              onPress={handleSave}
              loading={saving}
              disabled={
                !customerName.trim() ||
                !address.trim() ||
                !selectedLocation ||
                saving
              }
              style={styles.saveButton}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  keyboardView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 18,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.lightGray + '60',
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  cancelButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButtonInner: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.lightGray,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelText: {
    fontSize: 18,
    color: Colors.black,
    fontWeight: '700',
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: Colors.black,
    marginBottom: 4,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 13,
    color: Colors.gray,
    fontWeight: '500',
  },
  currentLocationButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  currentLocationButtonInner: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  currentLocationText: {
    fontSize: 20,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 24,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: Colors.gray,
  },
  mapContainer: {
    height: 350,
    margin: 16,
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
    backgroundColor: Colors.white,
  },
  map: {
    flex: 1,
  },
  mapLoadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  mapLoadingText: {
    marginTop: 12,
    fontSize: 14,
    color: Colors.gray,
  },
  mapHintContainer: {
    position: 'absolute',
    top: 12,
    left: 12,
    right: 12,
  },
  mapHintBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  mapHintIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  mapHintText: {
    fontSize: 13,
    color: Colors.black,
    fontWeight: '600',
  },
  distanceBadge: {
    position: 'absolute',
    bottom: 12,
    left: 12,
    backgroundColor: Colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  distanceText: {
    color: Colors.white,
    fontSize: 13,
    fontWeight: '700',
  },
  form: {
    padding: 16,
  },
  formHeader: {
    marginBottom: 20,
  },
  formTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.black,
  },
  quantityContainer: {
    marginBottom: 16,
  },
  quantityLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.black,
    marginBottom: 12,
  },
  quantityButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  quantityButton: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: Colors.white,
    borderWidth: 2,
    borderColor: Colors.lightGray,
  },
  quantityButtonActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  quantityButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.black,
  },
  quantityButtonTextActive: {
    color: Colors.white,
  },
  locationInfoCard: {
    backgroundColor: Colors.milk,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: Colors.milkDark,
  },
  locationInfoHeader: {
    marginBottom: 12,
  },
  locationInfoTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.black,
  },
  locationInfoContent: {
    gap: 8,
  },
  coordinateRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  coordinateLabel: {
    fontSize: 13,
    color: Colors.gray,
    fontWeight: '500',
  },
  coordinateValue: {
    fontSize: 13,
    color: Colors.black,
    fontWeight: '600',
    fontFamily: 'monospace',
  },
  saveButton: {
    marginTop: 8,
  },
});
