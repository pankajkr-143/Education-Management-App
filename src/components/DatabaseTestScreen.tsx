import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { DatabaseConnectionTest, DatabaseConnectionStatus } from '../services/DatabaseConnectionTest';

const DatabaseTestScreen: React.FC = () => {
  const [connectionStatus, setConnectionStatus] = useState<DatabaseConnectionStatus | null>(null);
  const [databaseInfo, setDatabaseInfo] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);

  const testConnection = async () => {
    setIsLoading(true);
    try {
      const status = await DatabaseConnectionTest.testConnection();
      setConnectionStatus(status);
      
      if (status.isConnected) {
        const info = await DatabaseConnectionTest.getDatabaseInfo();
        setDatabaseInfo(info);
      }
    } catch (error) {
      Alert.alert('Error', `Database test failed: ${error}`);
    } finally {
      setIsLoading(false);
    }
  };

  const resetDatabase = async () => {
    Alert.alert(
      'Reset Database',
      'This will clear all data and reinitialize the database. Are you sure?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: async () => {
            setIsLoading(true);
            try {
              await DatabaseConnectionTest.resetDatabase();
              Alert.alert('Success', 'Database has been reset successfully');
              setConnectionStatus(null);
              setDatabaseInfo(null);
            } catch (error) {
              Alert.alert('Error', `Failed to reset database: ${error}`);
            } finally {
              setIsLoading(false);
            }
          },
        },
      ]
    );
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Database Connection Test</Text>
      
      <TouchableOpacity
        style={styles.button}
        onPress={testConnection}
        disabled={isLoading}
      >
        <Text style={styles.buttonText}>
          {isLoading ? 'Testing...' : 'Test Database Connection'}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.button, styles.resetButton]}
        onPress={resetDatabase}
        disabled={isLoading}
      >
        <Text style={styles.buttonText}>Reset Database</Text>
      </TouchableOpacity>

      {isLoading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.loadingText}>Testing database connection...</Text>
        </View>
      )}

      {connectionStatus && (
        <View style={styles.statusContainer}>
          <Text style={styles.sectionTitle}>Connection Status</Text>
          
          <View style={styles.statusRow}>
            <Text style={styles.label}>Connected:</Text>
            <Text style={[
              styles.value,
              { color: connectionStatus.isConnected ? '#4CAF50' : '#F44336' }
            ]}>
              {connectionStatus.isConnected ? 'Yes' : 'No'}
            </Text>
          </View>

          {connectionStatus.error && (
            <View style={styles.errorContainer}>
              <Text style={styles.errorLabel}>Error:</Text>
              <Text style={styles.errorText}>{connectionStatus.error}</Text>
            </View>
          )}

          {connectionStatus.details && (
            <View style={styles.detailsContainer}>
              <Text style={styles.subTitle}>Test Details:</Text>
              
              <View style={styles.statusRow}>
                <Text style={styles.label}>Read Test:</Text>
                <Text style={[
                  styles.value,
                  { color: connectionStatus.details.canRead ? '#4CAF50' : '#F44336' }
                ]}>
                  {connectionStatus.details.canRead ? 'Passed' : 'Failed'}
                </Text>
              </View>

              <View style={styles.statusRow}>
                <Text style={styles.label}>Write Test:</Text>
                <Text style={[
                  styles.value,
                  { color: connectionStatus.details.canWrite ? '#4CAF50' : '#F44336' }
                ]}>
                  {connectionStatus.details.canWrite ? 'Passed' : 'Failed'}
                </Text>
              </View>

              <View style={styles.statusRow}>
                <Text style={styles.label}>Delete Test:</Text>
                <Text style={[
                  styles.value,
                  { color: connectionStatus.details.canDelete ? '#4CAF50' : '#F44336' }
                ]}>
                  {connectionStatus.details.canDelete ? 'Passed' : 'Failed'}
                </Text>
              </View>

              {connectionStatus.details.storageKeys.length > 0 && (
                <View style={styles.keysContainer}>
                  <Text style={styles.label}>Storage Keys ({connectionStatus.details.storageKeys.length}):</Text>
                  {connectionStatus.details.storageKeys.map((key, index) => (
                    <Text key={`storage-key-${index}`} style={styles.keyText}>• {key}</Text>
                  ))}
                </View>
              )}
            </View>
          )}
        </View>
      )}

      {databaseInfo && (
        <View style={styles.infoContainer}>
          <Text style={styles.sectionTitle}>Database Information</Text>
          
          <View style={styles.infoRow}>
            <Text style={styles.label}>Total Users:</Text>
            <Text style={styles.value}>{databaseInfo.totalUsers}</Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.label}>Total Notices:</Text>
            <Text style={styles.value}>{databaseInfo.totalNotices}</Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.label}>Total Tasks:</Text>
            <Text style={styles.value}>{databaseInfo.totalTasks}</Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.label}>Total Fees:</Text>
            <Text style={styles.value}>{databaseInfo.totalFees}</Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.label}>Time Table Entries:</Text>
            <Text style={styles.value}>{databaseInfo.totalTimeTableEntries}</Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.label}>Attendance Records:</Text>
            <Text style={styles.value}>{databaseInfo.totalAttendanceRecords}</Text>
          </View>
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 30,
    color: '#333',
  },
  button: {
    backgroundColor: '#007AFF',
    padding: 15,
    borderRadius: 8,
    marginBottom: 15,
    alignItems: 'center',
  },
  resetButton: {
    backgroundColor: '#FF3B30',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  loadingContainer: {
    alignItems: 'center',
    marginVertical: 20,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  statusContainer: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 8,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
  },
  subTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 10,
    color: '#555',
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 5,
  },
  label: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  value: {
    fontSize: 14,
    fontWeight: '600',
  },
  errorContainer: {
    marginTop: 10,
    padding: 10,
    backgroundColor: '#FFEBEE',
    borderRadius: 5,
  },
  errorLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#D32F2F',
    marginBottom: 5,
  },
  errorText: {
    fontSize: 12,
    color: '#D32F2F',
  },
  detailsContainer: {
    marginTop: 15,
  },
  keysContainer: {
    marginTop: 10,
  },
  keyText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 10,
    marginTop: 2,
  },
  infoContainer: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 8,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
});

export default DatabaseTestScreen; 