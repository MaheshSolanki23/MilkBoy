import React, { useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { LoginScreen } from '../screens/LoginScreen';
import { DashboardScreen } from '../screens/DashboardScreen';
import { MapScreen } from '../screens/MapScreen';
import { AddLocationScreen } from '../screens/AddLocationScreen';
import { RouteOptimizationScreen } from '../screens/RouteOptimizationScreen';
import { DeliveryDetailsScreen } from '../screens/DeliveryDetailsScreen';
import { Delivery } from '../types';
import { Colors } from '../config/constants';
import { Text } from 'react-native';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

// Main Tab Navigator
const MainTabs = ({ userId }: { userId: string }) => {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.gray,
        tabBarStyle: {
          backgroundColor: Colors.white,
          borderTopWidth: 1,
          borderTopColor: Colors.lightGray,
          paddingBottom: 8,
          paddingTop: 8,
          height: 60,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        },
      }}
    >
      <Tab.Screen
        name="Dashboard"
        options={{
          tabBarLabel: 'Dashboard',
          tabBarIcon: ({ color }) => <Text style={{ fontSize: 24 }}>📦</Text>,
        }}
      >
        {(props) => (
          <DashboardStack
            {...props}
            userId={userId}
          />
        )}
      </Tab.Screen>
      <Tab.Screen
        name="MapTab"
        options={{
          tabBarLabel: 'Map',
          tabBarIcon: ({ color }) => <Text style={{ fontSize: 24 }}>🗺️</Text>,
        }}
      >
        {(props) => (
          <MapStack
            {...props}
            userId={userId}
          />
        )}
      </Tab.Screen>
      <Tab.Screen
        name="Route"
        options={{
          tabBarLabel: 'Route',
          tabBarIcon: ({ color }) => <Text style={{ fontSize: 24 }}>📍</Text>,
        }}
      >
        {(props) => (
          <RouteStack {...props} userId={userId} />
        )}
      </Tab.Screen>
    </Tab.Navigator>
  );
};

// Dashboard Stack Navigator
const DashboardStack = ({ userId }: { userId: string }) => {
  const [selectedDelivery, setSelectedDelivery] = useState<Delivery | null>(
    null
  );

  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="DashboardMain">
        {(props) => (
          <DashboardScreen
            {...props}
            userId={userId}
            onDeliveryPress={(delivery) => {
              setSelectedDelivery(delivery);
              props.navigation.navigate('DeliveryDetails');
            }}
            onMapPress={() => props.navigation.getParent()?.navigate('MapTab')}
            onAddLocationPress={() => props.navigation.navigate('AddLocation')}
          />
        )}
      </Stack.Screen>
      <Stack.Screen name="DeliveryDetails">
        {(props) => (
          <DeliveryDetailsScreen
            {...props}
            delivery={selectedDelivery!}
            onBack={() => props.navigation.goBack()}
            onStatusUpdate={() => {
              // Refresh dashboard
              props.navigation.navigate('DashboardMain');
            }}
          />
        )}
      </Stack.Screen>
      <Stack.Screen name="AddLocation">
        {(props) => (
          <AddLocationScreen
            {...props}
            userId={userId}
            onLocationAdded={() => {
              props.navigation.goBack();
            }}
            onCancel={() => props.navigation.goBack()}
          />
        )}
      </Stack.Screen>
    </Stack.Navigator>
  );
};

// Map Stack Navigator
const MapStack = ({ userId }: { userId: string }) => {
  const [selectedDelivery, setSelectedDelivery] = useState<Delivery | null>(
    null
  );

  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="MapMain">
        {(props) => (
          <MapScreen
            {...props}
            userId={userId}
            onDeliveryPress={(delivery) => {
              setSelectedDelivery(delivery);
              props.navigation.navigate('DeliveryDetails');
            }}
          />
        )}
      </Stack.Screen>
      <Stack.Screen name="DeliveryDetails">
        {(props) => (
          <DeliveryDetailsScreen
            {...props}
            delivery={selectedDelivery!}
            onBack={() => props.navigation.goBack()}
            onStatusUpdate={() => {
              props.navigation.navigate('MapMain');
            }}
          />
        )}
      </Stack.Screen>
    </Stack.Navigator>
  );
};

// Route Stack Navigator
const RouteStack = ({ userId }: { userId: string }) => {
  const [selectedDelivery, setSelectedDelivery] = useState<Delivery | null>(
    null
  );

  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="RouteMain">
        {(props) => (
          <RouteOptimizationScreen
            {...props}
            userId={userId}
            onDeliveryPress={(delivery) => {
              setSelectedDelivery(delivery);
              props.navigation.navigate('DeliveryDetails');
            }}
          />
        )}
      </Stack.Screen>
      <Stack.Screen name="DeliveryDetails">
        {(props) => (
          <DeliveryDetailsScreen
            {...props}
            delivery={selectedDelivery!}
            onBack={() => props.navigation.goBack()}
            onStatusUpdate={() => {
              props.navigation.navigate('RouteMain');
            }}
          />
        )}
      </Stack.Screen>
    </Stack.Navigator>
  );
};

// Main App Navigator
export const AppNavigator = () => {
  const [user, setUser] = useState<any>(null);

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
        }}
      >
        {!user ? (
          <Stack.Screen name="Login">
            {(props) => (
              <LoginScreen
                {...props}
                onLoginSuccess={(userData) => {
                  setUser(userData);
                }}
              />
            )}
          </Stack.Screen>
        ) : (
          <Stack.Screen name="Main">
            {(props) => <MainTabs {...props} userId={user.id} />}
          </Stack.Screen>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

