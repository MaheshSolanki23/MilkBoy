# Google Maps API Key Setup Guide

## Step 1: Get Your Google Maps API Key

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Enable these APIs:
   - **Maps SDK for Android**
   - **Geocoding API** (optional, for address conversion)
   - **Distance Matrix API** (optional, for route calculations)

## Step 2: Create API Key

1. Go to **APIs & Services** > **Credentials**
2. Click **Create Credentials** > **API Key**
3. Copy your API key

## Step 3: Add API Key to AndroidManifest.xml

Open `/Volumes/SSD/MilkBoy/MilkBoy/android/app/src/main/AndroidManifest.xml`

Find this line:
```xml
<meta-data
  android:name="com.google.android.geo.API_KEY"
  android:value="YOUR_GOOGLE_MAPS_API_KEY"/>
```

Replace `YOUR_GOOGLE_MAPS_API_KEY` with your actual API key:
```xml
<meta-data
  android:name="com.google.android.geo.API_KEY"
  android:value="AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX"/>
```

## Step 4: Rebuild the App

After adding your API key, rebuild the app:

```bash
cd /Volumes/SSD/MilkBoy/MilkBoy
npm run android
```

## Step 5: (Optional) Restrict API Key

For security, restrict your API key:
1. Go to Google Cloud Console > Credentials
2. Click on your API key
3. Under **Application restrictions**, select **Android apps**
4. Add your package name: `com.milkboy`
5. Add your SHA-1 certificate fingerprint (get it with: `keytool -list -v -keystore ~/.android/debug.keystore -alias androiddebugkey -storepass android -keypass android`)

## Troubleshooting

- **Error: API key not found** - Make sure you added the meta-data tag inside `<application>` tag
- **Maps not showing** - Verify API key is correct and Maps SDK for Android is enabled
- **Build errors** - Clean and rebuild: `cd android && ./gradlew clean && cd .. && npm run android`

---

**Important:** Never commit your API key to public repositories!
