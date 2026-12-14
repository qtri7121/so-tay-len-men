import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.ferment.sotaylenmen',
  appName: 'Sổ Tay Lên Men',
  webDir: 'dist',
  server: {
    androidScheme: 'https'
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 1200,
      backgroundColor: '#0c4a6e',
      showSpinner: false
    },
    StatusBar: {
      style: 'LIGHT',
      overlaysWebView: false
    }
  }
};

export default config;
