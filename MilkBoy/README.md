# 🥛 MilkBoy - Milk Delivery App

A comprehensive React Native TypeScript application for managing milk deliveries with route optimization and live tracking features.

## ✨ Features

- 🔐 **Authentication** - Secure login system
- 📦 **Dashboard** - View all deliveries with statistics
- 🗺️ **Interactive Maps** - Google Maps integration with delivery markers
- 📍 **Route Optimization** - Nearest Neighbor algorithm for optimal routes
- ➕ **Add Locations** - Easy location addition with map selection
- 📱 **Live Tracking** - Real-time GPS tracking (5-second intervals)
- 📊 **Delivery Details** - Complete delivery information with actions
- 🎨 **Modern UI** - Beautiful, intuitive user interface

## 🛠️ Technology Stack

- **React Native** 0.83.1
- **TypeScript** 5.8.3
- **React Navigation** - Navigation system
- **React Native Maps** - Map integration
- **Geolocation** - Location services
- **Geolib** - Distance calculations

## 📋 Prerequisites

- Node.js >= 20
- React Native CLI
- Android Studio (for Android development)
- Xcode (for iOS development - macOS only)

## 🚀 Installation

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Configure Google Maps API Key**
   - Get your API key from [Google Cloud Console](https://console.cloud.google.com)
   - Update `src/config/constants.ts`:
   ```typescript
   export const GOOGLE_MAPS_API_KEY = 'YOUR_API_KEY_HERE';
   ```

3. **Android Setup**
   - Add Google Maps API key to `android/app/src/main/AndroidManifest.xml`:
   ```xml
   <meta-data
     android:name="com.google.android.geo.API_KEY"
     android:value="YOUR_GOOGLE_MAPS_API_KEY"/>
   ```

4. **iOS Setup** (macOS only)
   - Add Google Maps API key to `ios/MilkBoy/Info.plist`
   - Run `cd ios && pod install`

## 🏃 Running the App

### Android
```bash
npm run android
```

### iOS (macOS only)
```bash
npm run ios
```

### Start Metro Bundler
```bash
npm start
```

## 📱 App Structure

```
src/
├── components/          # Reusable UI components
│   ├── CustomButton.tsx
│   ├── CustomInput.tsx
│   └── DeliveryCard.tsx
├── config/             # Configuration files
│   └── constants.ts
├── navigation/         # Navigation setup
│   └── AppNavigator.tsx
├── screens/            # App screens
│   ├── LoginScreen.tsx
│   ├── DashboardScreen.tsx
│   ├── MapScreen.tsx
│   ├── AddLocationScreen.tsx
│   ├── RouteOptimizationScreen.tsx
│   └── DeliveryDetailsScreen.tsx
├── services/          # Business logic services
│   ├── firebaseService.ts
│   └── locationService.ts
├── types/             # TypeScript type definitions
│   └── index.ts
└── utils/             # Utility functions
    ├── distance.ts
    └── routeOptimization.ts
```

## 🔧 Key Features Implementation

### Route Optimization
Uses **Nearest Neighbor Algorithm** to find the shortest route:
- Always selects the nearest unvisited location
- Calculates distance using Haversine formula
- Automatically re-optimizes when new locations are added

### Live Tracking
- Updates location every 5 seconds
- Only updates if moved more than 10 meters
- Battery-optimized tracking

### Distance Calculation
- Uses Haversine formula for accurate distance
- Supports meters to kilometers conversion
- ETA calculation based on average speed

## 🔐 Firebase Integration (Mock)

Currently using mock Firebase service. To integrate real Firebase:

1. Install Firebase packages:
   ```bash
   npm install @react-native-firebase/app
   npm install @react-native-firebase/auth
   npm install @react-native-firebase/firestore
   ```

2. Configure Firebase in `src/services/firebaseService.ts`

3. Add `google-services.json` (Android) and `GoogleService-Info.plist` (iOS)

## 📝 Notes

- **Demo Mode**: The app works with mock data for demonstration
- **Permissions**: Location permissions are required for full functionality
- **Google Maps**: Requires valid API key for map features
- **Firebase**: Currently using mock service - replace with real Firebase for production

## 🎨 UI/UX Features

- Modern, clean design
- Intuitive navigation
- Color-coded delivery status
- Real-time updates
- Smooth animations
- Responsive layout

## 📄 License

This project is for educational purposes.

## 👨‍💻 Development

Built with ❤️ using React Native and TypeScript

---

**Version**: 1.0.0  
**Last Updated**: January 2026
