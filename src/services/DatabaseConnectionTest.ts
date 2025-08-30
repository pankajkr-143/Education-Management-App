import AsyncStorage from '@react-native-async-storage/async-storage';
import DatabaseService from './DatabaseService';

export interface DatabaseConnectionStatus {
  isConnected: boolean;
  error?: string;
  details?: {
    canRead: boolean;
    canWrite: boolean;
    canDelete: boolean;
    storageKeys: string[];
  };
}

export class DatabaseConnectionTest {
  static async testConnection(): Promise<DatabaseConnectionStatus> {
    const result: DatabaseConnectionStatus = {
      isConnected: false,
      details: {
        canRead: false,
        canWrite: false,
        canDelete: false,
        storageKeys: [],
      },
    };

    try {
      // Test 1: Check if AsyncStorage is available
      if (!AsyncStorage) {
        result.error = 'AsyncStorage is not available';
        return result;
      }

      // Test 2: Test write operation
      const testKey = '__db_connection_test__';
      const testValue = 'test_value_' + Date.now();
      
      try {
        await AsyncStorage.setItem(testKey, testValue);
        result.details!.canWrite = true;
      } catch (error) {
        result.error = `Write test failed: ${error}`;
        return result;
      }

      // Test 3: Test read operation
      try {
        const readValue = await AsyncStorage.getItem(testKey);
        result.details!.canRead = readValue === testValue;
        if (!result.details!.canRead) {
          result.error = 'Read test failed: retrieved value does not match written value';
          return result;
        }
      } catch (error) {
        result.error = `Read test failed: ${error}`;
        return result;
      }

      // Test 4: Test delete operation
      try {
        await AsyncStorage.removeItem(testKey);
        const deletedValue = await AsyncStorage.getItem(testKey);
        result.details!.canDelete = deletedValue === null;
        if (!result.details!.canDelete) {
          result.error = 'Delete test failed: value still exists after deletion';
          return result;
        }
      } catch (error) {
        result.error = `Delete test failed: ${error}`;
        return result;
      }

      // Test 5: Get all storage keys
      try {
        const allKeys = await AsyncStorage.getAllKeys();
        result.details!.storageKeys = [...allKeys];
      } catch (error) {
        console.warn('Could not retrieve all storage keys:', error);
      }

      // Test 6: Test DatabaseService initialization
      try {
        await DatabaseService.initDatabase();
        result.isConnected = true;
      } catch (error) {
        result.error = `DatabaseService initialization failed: ${error}`;
        return result;
      }

      return result;
    } catch (error) {
      result.error = `Database connection test failed: ${error}`;
      return result;
    }
  }

  static async getDatabaseInfo(): Promise<{
    totalUsers: number;
    totalNotices: number;
    totalTasks: number;
    totalFees: number;
    totalTimeTableEntries: number;
    totalAttendanceRecords: number;
  }> {
    try {
      const users = await DatabaseService.getAllUsers();
      const notices = await DatabaseService.getNotices();
      const tasks = await DatabaseService.getTasks();
      const fees = await DatabaseService.getFees();
      const timeTable = await DatabaseService.getTimeTable();
      const attendance = await DatabaseService.getAttendanceByUserId(1); // Get sample attendance

      return {
        totalUsers: users.length,
        totalNotices: notices.length,
        totalTasks: tasks.length,
        totalFees: fees.length,
        totalTimeTableEntries: timeTable.length,
        totalAttendanceRecords: attendance.length,
      };
    } catch (error) {
      console.error('Error getting database info:', error);
      throw error;
    }
  }

  static async resetDatabase(): Promise<void> {
    try {
      await DatabaseService.clearAllData();
      await DatabaseService.initDatabase();
    } catch (error) {
      console.error('Error resetting database:', error);
      throw error;
    }
  }
} 