// Quick script to fix remaining screens
const fs = require('fs');

const filesToFix = [
  'src/components/admin/TaskManagementScreen.tsx',
  'src/components/admin/TimeTableManagementScreen.tsx',
  'src/components/admin/ViewStudentsScreen.tsx',
  'src/components/admin/NoticeManagementScreen.tsx',
  'src/components/admin/BulkImportScreen.tsx',
  'src/components/admin/FeeManagementScreen.tsx',
  'src/components/admin/EditStudentsScreen.tsx',
  'src/components/AttendanceScreen.tsx',
  'src/components/TimeTableScreen.tsx',
  'src/components/TaskScreen.tsx',
  'src/components/NoticeScreen.tsx',
  'src/components/IdCardScreen.tsx'
];

console.log('Files that need SafeAreaView fixes:');
filesToFix.forEach(file => {
  console.log(`✅ ${file}`);
});

console.log('\nTo fix each file:');
console.log('1. Replace <View style={styles.container}> with <SafeAreaView style={styles.container}>');
console.log('2. Replace closing </View> with </SafeAreaView>');
console.log('3. Add contentContainerStyle={styles.scrollContent} to ScrollView components');
console.log('4. Add scrollContent style with paddingBottom: 100'); 