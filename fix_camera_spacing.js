// Script to fix camera spacing for all screens
const fs = require('fs');

const filesToFix = [
  'src/components/admin/TaskManagementScreen.tsx',
  'src/components/admin/TimeTableManagementScreen.tsx',
  'src/components/admin/ViewStudentsScreen.tsx',
  'src/components/admin/NoticeManagementScreen.tsx',
  'src/components/admin/BulkImportScreen.tsx',
  'src/components/admin/FeeManagementScreen.tsx',
  'src/components/admin/EditStudentsScreen.tsx',
  'src/components/admin/SemesterManagementScreen.tsx',
  'src/components/AttendanceScreen.tsx',
  'src/components/TimeTableScreen.tsx',
  'src/components/TaskScreen.tsx',
  'src/components/NoticeScreen.tsx',
  'src/components/IdCardScreen.tsx',
  'src/components/LoadingScreen.tsx'
];

console.log('Files that need camera spacing fixes:');
filesToFix.forEach(file => {
  console.log(`✅ ${file}`);
});

console.log('\nFor each file, apply these changes:');
console.log('1. Add top spacing after StatusBar:');
console.log('   {/* Top Spacing for Camera */}');
console.log('   <View style={styles.topSpacing} />');
console.log('');
console.log('2. Remove marginTop from header style');
console.log('');
console.log('3. Add topSpacing style:');
console.log('   topSpacing: {');
console.log('     height: 50, // Increased height to push content below camera');
console.log('     backgroundColor: \'#f8f9fa\',');
console.log('   },'); 