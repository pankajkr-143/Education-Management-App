import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { FileService, StudentImportData } from '../../services/FileService';
import DatabaseService from '../../services/DatabaseService';

interface BulkImportScreenProps {
  onBack: () => void;
}

const BulkImportScreen: React.FC<BulkImportScreenProps> = ({ onBack }) => {
  const [isImporting, setIsImporting] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  const handleDownloadTemplate = async () => {
    try {
      setIsDownloading(true);
      await FileService.downloadTemplate();
      Alert.alert(
        'Template Ready', 
        'Template download feature is ready!\n\nIn a real implementation, this would download an Excel/CSV template to your device.\n\nFor now, you can proceed with the import feature to see how it works.'
      );
    } catch (error) {
      console.error('Download error:', error);
      Alert.alert('Error', 'Failed to download template. Please try again.');
    } finally {
      setIsDownloading(false);
    }
  };

  const handleImportStudents = async () => {
    try {
      setIsImporting(true);
      
      // Import students from Excel file
      const importedStudents = await FileService.importStudentsFromExcel();
      
      if (importedStudents.length === 0) {
        Alert.alert('No Data', 'No valid student data found in the Excel file.');
        return;
      }

      // Validate each student
      const validStudents: StudentImportData[] = [];
      const invalidStudents: { student: StudentImportData; errors: string[] }[] = [];

      for (const student of importedStudents) {
        const validation = FileService.validateStudentData(student);
        if (validation.isValid) {
          validStudents.push(student);
        } else {
          invalidStudents.push({ student, errors: validation.errors });
        }
      }

      if (validStudents.length === 0) {
        Alert.alert('Validation Error', 'No valid students found. Please check your Excel file format.');
        return;
      }

      // Show validation results
      let message = `Found ${validStudents.length} valid students to import.`;
      if (invalidStudents.length > 0) {
        message += `\n\n${invalidStudents.length} students have validation errors and will be skipped.`;
      }

      Alert.alert(
        'Import Confirmation',
        message,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Import',
            onPress: async () => {
              try {
                // Import valid students to database
                let importedCount = 0;
                for (const student of validStudents) {
                  try {
                    const userData = FileService.convertToUser(student);
                    await DatabaseService.createUser(userData);
                    importedCount++;
                  } catch (error) {
                    console.error('Error importing student:', student.fullName, error);
                  }
                }

                Alert.alert(
                  'Import Complete',
                  `Successfully imported ${importedCount} students out of ${validStudents.length} valid students.\n\nYou can now view these students in the "View Students" section.`
                );
              } catch (error) {
                console.error('Import error:', error);
                Alert.alert('Error', 'Failed to import students. Please try again.');
              }
            },
          },
        ]
      );
    } catch (error) {
      if (error instanceof Error && error.message === 'File selection cancelled') {
        // User cancelled file selection
        return;
      }
      console.error('Import error:', error);
      Alert.alert('Error', 'Failed to import students. Please check your Excel file format.');
    } finally {
      setIsImporting(false);
    }
  };

  const templateColumns = [
    'Roll Number',
    'Full Name',
    'Branch',
    'Date of Birth (DD/MM/YYYY)',
    'Mobile Number',
    'Email Address',
    'Password',
  ];

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#d32f2f" />
      
      {/* Top Spacing */}
      <View style={styles.topSpacing} />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <Text style={styles.backButtonText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>BULK IMPORT STUDENTS</Text>
      </View>

      {/* Content */}
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Template Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Excel Template</Text>
          <View style={styles.templateCard}>
            <Text style={styles.templateDescription}>
              Download the Excel template and fill in the student details. The template includes all required fields for bulk import.
            </Text>
            
            <TouchableOpacity 
              style={[styles.downloadButton, isDownloading && styles.downloadButtonDisabled]}
              onPress={handleDownloadTemplate}
              disabled={isDownloading}
            >
              <Text style={styles.downloadButtonText}>
                {isDownloading ? '⏳ Downloading...' : '📥 Download Template'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Template Columns */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Template Columns</Text>
          <View style={styles.columnsCard}>
            {templateColumns.map((column, index) => (
              <View key={`column-${index}`} style={styles.columnItem}>
                <Text style={styles.columnNumber}>{index + 1}</Text>
                <Text style={styles.columnName}>{column}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Instructions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Instructions</Text>
          <View style={styles.instructionsCard}>
            <View style={styles.instructionItem}>
              <Text style={styles.instructionNumber}>1</Text>
              <Text style={styles.instructionText}>Click "Download Template" to get the format</Text>
            </View>
            <View style={styles.instructionItem}>
              <Text style={styles.instructionNumber}>2</Text>
              <Text style={styles.instructionText}>Prepare your student data in the same format</Text>
            </View>
            <View style={styles.instructionItem}>
              <Text style={styles.instructionNumber}>3</Text>
              <Text style={styles.instructionText}>Ensure all required fields are filled</Text>
            </View>
            <View style={styles.instructionItem}>
              <Text style={styles.instructionNumber}>4</Text>
              <Text style={styles.instructionText}>Click "Import Students" to import your data</Text>
            </View>
            <View style={styles.instructionItem}>
              <Text style={styles.instructionNumber}>5</Text>
              <Text style={styles.instructionText}>Review and confirm the import</Text>
            </View>
          </View>
        </View>

        {/* Import Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Import Students</Text>
          <View style={styles.importCard}>
            <Text style={styles.importDescription}>
              Import students from your Excel file. The system will validate the data and create student accounts.
            </Text>
            
            <TouchableOpacity 
              style={[styles.importButton, isImporting && styles.importButtonDisabled]}
              onPress={handleImportStudents}
              disabled={isImporting}
            >
              <Text style={styles.importButtonText}>
                {isImporting ? '⏳ Importing...' : '📤 Import Students'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Important Notes */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Important Notes</Text>
          <View style={styles.notesCard}>
            <Text style={styles.noteText}>
              • Roll numbers must be unique{'\n'}
              • Email addresses must be valid{'\n'}
              • Mobile numbers should be 10 digits{'\n'}
              • Passwords must be at least 6 characters{'\n'}
              • Date format should be DD/MM/YYYY{'\n'}
              • Username will be the roll number{'\n'}
              • All students will be assigned to year 2024
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  topSpacing: {
    height: 20,
    backgroundColor: '#f8f9fa',
  },
  header: {
    backgroundColor: '#d32f2f',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    marginTop: 10,
    marginHorizontal: 10,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  backButton: {
    marginRight: 15,
  },
  backButtonText: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  headerTitle: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  content: {
    flex: 1,
    padding: 15,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 15,
  },
  templateCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  templateDescription: {
    fontSize: 14,
    color: '#666666',
    lineHeight: 20,
    marginBottom: 15,
  },
  downloadButton: {
    backgroundColor: '#4caf50',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
  },
  downloadButtonDisabled: {
    backgroundColor: '#cccccc',
  },
  downloadButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  columnsCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  columnItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  columnNumber: {
    backgroundColor: '#d32f2f',
    color: '#ffffff',
    width: 24,
    height: 24,
    borderRadius: 12,
    textAlign: 'center',
    lineHeight: 24,
    fontSize: 12,
    fontWeight: 'bold',
    marginRight: 10,
  },
  columnName: {
    fontSize: 14,
    color: '#333333',
    flex: 1,
  },
  instructionsCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  instructionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  instructionNumber: {
    backgroundColor: '#2196f3',
    color: '#ffffff',
    width: 24,
    height: 24,
    borderRadius: 12,
    textAlign: 'center',
    lineHeight: 24,
    fontSize: 12,
    fontWeight: 'bold',
    marginRight: 10,
  },
  instructionText: {
    fontSize: 14,
    color: '#333333',
    flex: 1,
  },
  importCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  importDescription: {
    fontSize: 14,
    color: '#666666',
    lineHeight: 20,
    marginBottom: 15,
  },
  importButton: {
    backgroundColor: '#d32f2f',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
  },
  importButtonDisabled: {
    backgroundColor: '#cccccc',
  },
  importButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  notesCard: {
    backgroundColor: '#fff3e0',
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  noteText: {
    fontSize: 14,
    color: '#e65100',
    lineHeight: 20,
  },
});

export default BulkImportScreen; 