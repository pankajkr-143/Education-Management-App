// Script to identify files that need SafeAreaView fixes
const fs = require('fs');
const path = require('path');

const componentsDir = './src/components';
const adminDir = './src/components/admin';

function checkFile(filePath) {
  try {
    const content = fs.readFileSync(filePath, 'utf8');
    const hasView = content.includes('<View style={styles.container}>');
    const hasSafeAreaView = content.includes('SafeAreaView');
    const hasScrollView = content.includes('ScrollView');
    
    return {
      file: filePath,
      needsSafeArea: hasView && !hasSafeAreaView,
      hasScrollView: hasScrollView,
      needsBottomPadding: hasScrollView
    };
  } catch (error) {
    return { file: filePath, error: error.message };
  }
}

function scanDirectory(dir) {
  const files = fs.readdirSync(dir);
  const results = [];
  
  files.forEach(file => {
    if (file.endsWith('.tsx') || file.endsWith('.ts')) {
      const filePath = path.join(dir, file);
      results.push(checkFile(filePath));
    }
  });
  
  return results;
}

console.log('Scanning for files that need SafeAreaView fixes...\n');

const mainComponents = scanDirectory(componentsDir);
const adminComponents = scanDirectory(adminDir);

console.log('Main Components:');
mainComponents.forEach(result => {
  if (result.needsSafeArea) {
    console.log(`✅ ${result.file} - Needs SafeAreaView fix`);
  }
});

console.log('\nAdmin Components:');
adminComponents.forEach(result => {
  if (result.needsSafeArea) {
    console.log(`✅ ${result.file} - Needs SafeAreaView fix`);
  }
}); 