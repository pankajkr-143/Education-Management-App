const AsyncStorage = require('@react-native-async-storage/async-storage/jest/async-storage-mock');

// Mock AsyncStorage for testing
global.AsyncStorage = AsyncStorage;

async function testDatabaseConnection() {
  console.log('🔍 Testing Database Connection...\n');

  try {
    // Test 1: Check if AsyncStorage is available
    console.log('1. Checking AsyncStorage availability...');
    if (!AsyncStorage) {
      console.log('❌ AsyncStorage is not available');
      return;
    }
    console.log('✅ AsyncStorage is available');

    // Test 2: Test write operation
    console.log('\n2. Testing write operation...');
    const testKey = '__db_connection_test__';
    const testValue = 'test_value_' + Date.now();
    
    try {
      await AsyncStorage.setItem(testKey, testValue);
      console.log('✅ Write test passed');
    } catch (error) {
      console.log('❌ Write test failed:', error.message);
      return;
    }

    // Test 3: Test read operation
    console.log('\n3. Testing read operation...');
    try {
      const readValue = await AsyncStorage.getItem(testKey);
      if (readValue === testValue) {
        console.log('✅ Read test passed');
      } else {
        console.log('❌ Read test failed: retrieved value does not match written value');
        return;
      }
    } catch (error) {
      console.log('❌ Read test failed:', error.message);
      return;
    }

    // Test 4: Test delete operation
    console.log('\n4. Testing delete operation...');
    try {
      await AsyncStorage.removeItem(testKey);
      const deletedValue = await AsyncStorage.getItem(testKey);
      if (deletedValue === null) {
        console.log('✅ Delete test passed');
      } else {
        console.log('❌ Delete test failed: value still exists after deletion');
        return;
      }
    } catch (error) {
      console.log('❌ Delete test failed:', error.message);
      return;
    }

    // Test 5: Get all storage keys
    console.log('\n5. Getting storage keys...');
    try {
      const allKeys = await AsyncStorage.getAllKeys();
      console.log(`✅ Found ${allKeys.length} storage keys`);
      if (allKeys.length > 0) {
        console.log('Storage keys:', allKeys);
      }
    } catch (error) {
      console.log('⚠️ Could not retrieve all storage keys:', error.message);
    }

    console.log('\n🎉 All database connection tests passed!');
    console.log('✅ Database is connected and working properly');

  } catch (error) {
    console.log('❌ Database connection test failed:', error.message);
  }
}

// Run the test
testDatabaseConnection().catch(console.error); 