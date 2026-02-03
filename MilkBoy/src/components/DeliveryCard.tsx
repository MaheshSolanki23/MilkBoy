import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { Delivery } from '../types';
import { Colors } from '../config/constants';
import { formatDistance } from '../utils/distance';

interface DeliveryCardProps {
  delivery: Delivery;
  onPress: () => void;
  showOrderIndex?: boolean;
}

export const DeliveryCard: React.FC<DeliveryCardProps> = ({
  delivery,
  onPress,
  showOrderIndex = true,
}) => {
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

  const getStatusGradient = () => {
    switch (delivery.status) {
      case 'completed':
        return '#10B981';
      case 'in_transit':
        return '#F59E0B';
      default:
        return '#EF4444';
    }
  };

  const getStatusText = () => {
    switch (delivery.status) {
      case 'completed':
        return '✓ Completed';
      case 'in_transit':
        return '🚚 In Transit';
      default:
        return '⏳ Pending';
    }
  };

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.85}
    >
      {/* Gradient Background Effect */}
      <View style={[styles.gradientOverlay, { backgroundColor: getStatusGradient() + '08' }]} />
      
      <View style={styles.cardContent}>
        {/* Header Section */}
        <View style={styles.header}>
          {showOrderIndex && (
            <View style={styles.orderBadgeContainer}>
              <View style={styles.orderBadge}>
                <Text style={styles.orderText}>#{delivery.orderIndex + 1}</Text>
              </View>
            </View>
          )}
          <View style={styles.headerContent}>
            <View style={styles.customerInfo}>
              <Text style={styles.customerName}>{delivery.customerName}</Text>
              <Text style={styles.customerSubtext}>Customer Delivery</Text>
            </View>
            <View style={[styles.statusBadge, { backgroundColor: getStatusGradient() }]}>
              <Text style={styles.statusText}>{getStatusText()}</Text>
            </View>
          </View>
        </View>

        {/* Divider */}
        <View style={styles.divider} />

        {/* Content Section */}
        <View style={styles.content}>
          <View style={styles.infoItem}>
            <View style={styles.iconContainer}>
              <Text style={styles.icon}>📍</Text>
            </View>
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Delivery Address</Text>
              <Text style={styles.infoValue}>{delivery.address}</Text>
            </View>
          </View>

          <View style={styles.infoRow}>
            <View style={styles.infoItemSmall}>
              <View style={[styles.iconContainerSmall, { backgroundColor: Colors.milk }]}>
                <Text style={styles.iconSmall}>🥛</Text>
              </View>
              <View style={styles.infoTextContainer}>
                <Text style={styles.infoLabelSmall}>Quantity</Text>
                <Text style={styles.infoValueSmall}>{delivery.milkQuantity}</Text>
              </View>
            </View>

            {delivery.distanceFromPrevious !== undefined && (
              <View style={styles.infoItemSmall}>
                <View style={[styles.iconContainerSmall, { backgroundColor: '#DBEAFE' }]}>
                  <Text style={styles.iconSmall}>📏</Text>
                </View>
                <View style={styles.infoTextContainer}>
                  <Text style={styles.infoLabelSmall}>Distance</Text>
                  <Text style={styles.infoValueSmall}>
                    {formatDistance(delivery.distanceFromPrevious)}
                  </Text>
                </View>
              </View>
            )}
          </View>
        </View>

        {/* Footer Arrow */}
        <View style={styles.footer}>
          <Text style={styles.arrowText}>Tap to view details →</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    marginBottom: 16,
    borderRadius: 20,
    backgroundColor: Colors.white,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 6,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.lightGray + '40',
  },
  gradientOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 4,
  },
  cardContent: {
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  orderBadgeContainer: {
    marginRight: 14,
  },
  orderBadge: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
    borderWidth: 2,
    borderColor: Colors.white,
  },
  orderText: {
    color: Colors.white,
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  headerContent: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  customerInfo: {
    flex: 1,
    paddingRight: 8,
  },
  customerName: {
    fontSize: 19,
    fontWeight: '700',
    color: Colors.black,
    marginBottom: 4,
    letterSpacing: -0.4,
  },
  customerSubtext: {
    fontSize: 12,
    color: Colors.gray,
    fontWeight: '500',
  },
  statusBadge: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 18,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  statusText: {
    color: Colors.white,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  divider: {
    height: 1.5,
    backgroundColor: Colors.lightGray,
    marginVertical: 16,
    marginLeft: 62,
    borderRadius: 1,
  },
  content: {
    gap: 14,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#F0F9FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
    borderWidth: 1,
    borderColor: '#E0F2FE',
  },
  icon: {
    fontSize: 22,
  },
  infoContent: {
    flex: 1,
    paddingTop: 2,
  },
  infoLabel: {
    fontSize: 11,
    color: Colors.gray,
    fontWeight: '600',
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  infoValue: {
    fontSize: 15,
    color: Colors.black,
    fontWeight: '600',
    lineHeight: 22,
  },
  infoRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 6,
  },
  infoItemSmall: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FAFBFC',
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.lightGray + '60',
  },
  iconContainerSmall: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  iconSmall: {
    fontSize: 18,
  },
  infoTextContainer: {
    flex: 1,
  },
  infoLabelSmall: {
    fontSize: 10,
    color: Colors.gray,
    fontWeight: '600',
    marginBottom: 3,
    letterSpacing: 0.3,
  },
  infoValueSmall: {
    fontSize: 14,
    color: Colors.black,
    fontWeight: '700',
  },
  footer: {
    marginTop: 16,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: Colors.lightGray + '80',
  },
  arrowText: {
    fontSize: 13,
    color: Colors.primary,
    fontWeight: '600',
    textAlign: 'right',
    letterSpacing: 0.3,
  },
});
