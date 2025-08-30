// Script to fix all remaining admin screens
const fs = require('fs');

const adminScreens = [
  'src/components/admin/ViewStudentsScreen.tsx',
  'src/components/admin/NoticeManagementScreen.tsx',
  'src/components/admin/BulkImportScreen.tsx',
  'src/components/admin/FeeManagementScreen.tsx',
  'src/components/admin/EditStudentsScreen.tsx',
  'src/components/admin/SemesterManagementScreen.tsx'
];

console.log('Remaining admin screens to fix:');
adminScreens.forEach(screen => {
  console.log(`✅ ${screen}`);
});

console.log('\nFor each file, apply these changes:');
console.log('1. Replace <View style={styles.container}> with <SafeAreaView style={styles.container}>');
console.log('2. Add after StatusBar:');
console.log('   {/* Top Spacing for Camera */}');
console.log('   <View style={styles.topSpacing} />');
console.log('3. Replace closing </View> with </SafeAreaView>');
console.log('4. Add topSpacing style:');
console.log('   topSpacing: {');
console.log('     height: 50, // Increased height to push content below camera');
console.log('     backgroundColor: \'#f8f9fa\',');
console.log('   },');
console.log('5. Remove marginTop from header style'); 