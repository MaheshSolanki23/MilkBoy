# 🚀 MilkBoy Setup Guide

## Quick Start

### 1. Install Dependencies
```bash
cd /Volumes/SSD/MilkBoy/MilkBoy
npm install
```

### 2. Configure Google Maps API Key

**For Android:**
1. Get API key from [Google Cloud Console](https://console.cloud.google.com)
2. Enable "Maps SDK for Android"
3. Add to `android/app/src/main/AndroidManifest.xml`:
```xml
<application>
  <meta-data
    android:name="com.google.android.geo.API_KEY"
    android:value="YOUR_API_KEY_HERE"/>
</application>
```

**For iOS (macOS only):**
1. Enable "Maps SDK for iOS"
2. Add to `ios/MilkBoy/Info.plist`:
```xml
<key>GMSApiKey</key>
<string>YOUR_API_KEY_HERE</string>
```

3. Update `src/config/constants.ts`:
```typescript
export const GOOGLE_MAPS_API_KEY = 'YOUR_API_KEY_HERE';
```

### 3. Run the App

**Android:**
```bash
npm run android
```

**iOS (macOS only):**
```bash
cd ios && pod install && cd ..
npm run ios
```

## 🔑 Login Credentials

The app uses mock authentication. You can use any email/password to login.

## 📱 Features Available

✅ Login Screen  
✅ Dashboard with deliveries  
✅ Interactive Map  
✅ Add New Locations  
✅ Route Optimization  
✅ Delivery Details  
✅ Live Location Tracking  

## ⚠️ Important Notes

1. **Location Permissions**: The app requires location permissions. Grant them when prompted.

2. **Google Maps**: Without a valid API key, maps will not display. Get a free key from Google Cloud Console.

3. **Mock Data**: Currently using mock Firebase service. Replace with real Firebase for production.

4. **Android Build**: Make sure Android Studio and SDK are properly configured.

## 🐛 Troubleshooting

**Maps not showing?**
- Check API key is correct
- Verify API is enabled in Google Cloud Console
- Rebuild the app after adding API key

**Location not working?**
- Check permissions are granted
- Verify location services are enabled on device
- Check AndroidManifest.xml has location permissions

**Build errors?**
- Run `npm install` again
- Clear cache: `npm start -- --reset-cache`
- Clean build: `cd android && ./gradlew clean`

## 📚 Next Steps

1. Integrate real Firebase (replace mock service)
2. Add push notifications
3. Implement customer app
4. Add analytics
5. Deploy to Play Store / App Store

---

Happy Coding! 🎉

