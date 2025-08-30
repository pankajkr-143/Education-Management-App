import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import AppLogo from './common/AppLogo';

const LoadingScreen = () => {
  return (
    <View style={styles.container}>
      <View style={styles.logoContainer}>
        <View style={styles.logo}>
          <AppLogo size="xlarge" variant="white" />
        </View>
      </View>
      <Text style={styles.appTitle}>Corporate Group of Institutions, Bhopal </Text>
      <Text style={styles.loadingText}>Initializing...</Text>
      <ActivityIndicator size="large" color="#d32f2f" style={styles.spinner} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  logoContainer: {
    marginBottom: 20,
  },
  logo: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#d32f2f',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoText: {
    fontSize: 40,
    color: '#ffffff',
  },
  appTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#d32f2f',
    marginBottom: 10,
  },
  loadingText: {
    fontSize: 16,
    color: '#666666',
    marginBottom: 20,
  },
  spinner: {
    marginTop: 10,
  },
});

export default LoadingScreen; 