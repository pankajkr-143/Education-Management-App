import React, { useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, StatusBar } from 'react-native';
import AppLogo from './common/AppLogo';

interface SplashScreenProps {
  onSplashComplete: () => void;
}

const SplashScreen: React.FC<SplashScreenProps> = ({ onSplashComplete }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onSplashComplete();
    }, 5000); // 5 seconds

    return () => clearTimeout(timer);
  }, [onSplashComplete]);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#d32f2f" />
      
      {/* Red Header Section */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <View style={styles.smallLogoContainer}>
            <AppLogo size="medium" variant="primary" style={styles.smallLogo} />
            <Text style={styles.estdText}>Estd. 1999</Text>
          </View>
          <View style={styles.titleContainer}>
            <Text style={styles.appTitle}>Corporate Group of Institutions, Bhopal </Text>
            <Text style={styles.address}>ANAND NAGAR, BHEL, BHOPAL</Text>
          </View>
        </View>
      </View>

      {/* Main Content */}
      <View style={styles.mainContent}>
        {/* Central Logo */}
        <View style={styles.logoContainer}>
          <View style={styles.mainLogo}>
            <AppLogo size="xlarge" variant="primary" showText={false} style={styles.mainLogo} />
          </View>
        </View>

        {/* Sanskrit Text */}
        <View style={styles.sanskritContainer}>
          <Text style={styles.sanskritText}>विद्या परं भूषणं</Text>
          <Text style={styles.sanskritTranslation}>Vidya Param Bhushanam</Text>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  header: {
    backgroundColor: '#d32f2f',
    paddingTop: 60,
    paddingBottom: 15,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  smallLogoContainer: {
    alignItems: 'center',
    marginRight: 15,
  },
  smallLogo: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  smallLogoText: {
    fontSize: 20,
  },
  estdText: {
    fontSize: 8,
    color: '#ffffff',
    marginTop: 2,
  },
  titleContainer: {
    flex: 1,
  },
  appTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 2,
  },
  address: {
    fontSize: 10,
    color: '#000000',
    fontWeight: '500',
  },
  mainContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  logoContainer: {
    marginBottom: 30,
  },
  mainLogo: {
    width: 1000,
    height: 1000,
    justifyContent: 'center',
    alignItems: 'center',
  },
  gearOutline: {
    width: 180,
    height: 180,
    borderRadius: 90,
    borderWidth: 8,
    borderColor: '#d32f2f',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#ffffff',
  },
  lampAndBook: {
    alignItems: 'center',
  },
  lampIcon: {
    fontSize: 40,
    marginBottom: 10,
  },
  bookIcon: {
    fontSize: 30,
  },
  sanskritContainer: {
    alignItems: 'center',
    backgroundColor: '#d32f2f',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  sanskritText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 5,
  },
  sanskritTranslation: {
    fontSize: 14,
    color: '#ffffff',
    fontStyle: 'italic',
  },
});

export default SplashScreen; 