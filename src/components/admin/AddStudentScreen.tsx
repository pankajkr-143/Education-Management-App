import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Alert,
  FlatList,
} from 'react-native';
import DatabaseService, { User } from '../../services/DatabaseService';

interface AddStudentScreenProps {
  onBack: () => void;
  onStudentAdded?: () => void; // Callback to refresh dashboard
}

const AddStudentScreen = ({ onBack, onStudentAdded }: AddStudentScreenProps) => {
  const [activeTab, setActiveTab] = useState<'add' | 'view'>('add');
  const [students, setStudents] = useState<User[]>([]);
  const [editingStudent, setEditingStudent] = useState<User | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    rollNo: '',
    branch: '',
    semester: '',
    dateOfBirth: '',
    password: '',
    confirmPassword: '',
    mobileNo: '',
    email: '',
  });

  const branches = [
    'Computer Science Engineering',
    'Information Technology',
    'Electronics & Communication',
    'Mechanical Engineering',
    'Civil Engineering',
    'Electrical Engineering',
  ];

  const semesters = [
    '1st Semester',
    '2nd Semester',
    '3rd Semester',
    '4th Semester',
    '5th Semester',
    '6th Semester',
    '7th Semester',
    '8th Semester',
  ];

  useEffect(() => {
    loadStudents();
  }, []);

  const loadStudents = async () => {
    try {
      const allUsers = await DatabaseService.getAllUsers();
      const studentUsers = allUsers.filter(user => user.role === 'student');
      setStudents(studentUsers);
    } catch (error) {
      console.error('Error loading students:', error);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const resetForm = () => {
    setFormData({
      name: '',
      rollNo: '',
      branch: '',
      semester: '',
      dateOfBirth: '',
      password: '',
      confirmPassword: '',
      mobileNo: '',
      email: '',
    });
    setEditingStudent(null);
  };

  const validateForm = () => {
    if (!formData.name || !formData.rollNo || !formData.branch || !formData.semester || !formData.dateOfBirth || 
        !formData.mobileNo || !formData.email) {
      Alert.alert('Error', 'Please fill all required fields');
      return false;
    }
    
    // Only validate password for new students
    if (!editingStudent) {
      if (!formData.password) {
        Alert.alert('Error', 'Please enter password');
        return false;
      }
      if (formData.password !== formData.confirmPassword) {
        Alert.alert('Error', 'Passwords do not match');
        return false;
      }
      if (formData.password.length < 6) {
        Alert.alert('Error', 'Password must be at least 6 characters');
        return false;
      }
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    try {
      if (editingStudent) {
        // Update existing student
        const updatedStudent = {
          ...editingStudent,
          fullName: formData.name,
          department: formData.branch,
          enrollmentNo: formData.rollNo,
          mobileNo: formData.mobileNo,
          email: formData.email,
        };

        await DatabaseService.updateUser(editingStudent.id, updatedStudent);
        Alert.alert('Success', 'Student updated successfully');
      } else {
        // Add new student
        const studentData = {
          username: formData.rollNo,
          password: formData.password,
          fullName: formData.name,
          department: formData.branch,
          year: '2024',
          semester: formData.semester,
          enrollmentNo: formData.rollNo,
          mobileNo: formData.mobileNo,
          email: formData.email,
          role: 'student' as const,
        };

        await DatabaseService.createUser(studentData);
        Alert.alert('Success', 'Student added successfully');
      }
      
      // Reset form and reload students
      resetForm();
      loadStudents();
      
      // Notify parent component to refresh dashboard
      if (onStudentAdded) {
        onStudentAdded();
      }
    } catch (error) {
      Alert.alert('Error', editingStudent ? 'Failed to update student' : 'Failed to add student');
    }
  };

  const handleEditStudent = (student: User) => {
    setEditingStudent(student);
    setFormData({
      name: student.fullName,
      rollNo: student.enrollmentNo,
      branch: student.department,
      semester: student.semester,
      dateOfBirth: '', // Not stored in User model
      password: '',
      confirmPassword: '',
      mobileNo: student.mobileNo,
      email: student.email,
    });
    setActiveTab('add');
  };

  const handleCancelEdit = () => {
    resetForm();
  };

  const handleDeleteStudent = (studentId: number, studentName: string) => {
    Alert.alert(
      'Delete Student',
      `Are you sure you want to delete ${studentName}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await DatabaseService.deleteUser(studentId);
              Alert.alert('Success', 'Student deleted successfully');
              loadStudents();
              
              // Notify parent component to refresh dashboard
              if (onStudentAdded) {
                onStudentAdded();
              }
            } catch (error) {
              Alert.alert('Error', 'Failed to delete student');
            }
          },
        },
      ]
    );
  };

  const renderStudentItem = ({ item }: { item: User }) => (
    <View style={styles.studentCard}>
      <View style={styles.studentInfo}>
        <Text style={styles.studentName}>{item.fullName}</Text>
        <Text style={styles.studentDetails}>Roll No: {item.enrollmentNo}</Text>
        <Text style={styles.studentDetails}>Branch: {item.department}</Text>
        <Text style={styles.studentDetails}>Mobile: {item.mobileNo}</Text>
        <Text style={styles.studentDetails}>Email: {item.email}</Text>
      </View>
      <View style={styles.studentActions}>
        <TouchableOpacity 
          style={styles.actionButton}
          onPress={() => handleEditStudent(item)}
        >
          <Text style={styles.actionButtonText}>Edit</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.actionButton, styles.deleteButton]}
          onPress={() => handleDeleteStudent(item.id, item.fullName)}
        >
          <Text style={[styles.actionButtonText, styles.deleteButtonText]}>Delete</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#d32f2f" />
      
      {/* Top Spacing for Camera */}
      <View style={styles.topSpacing} />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {editingStudent ? 'Edit Student' : 'Student Management'}
        </Text>
        <View style={styles.headerRight} />
      </View>

      {/* Tabs */}
      <View style={styles.tabsContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'add' && styles.activeTab]}
          onPress={() => {
            setActiveTab('add');
            if (!editingStudent) {
              resetForm();
            }
          }}
        >
          <Text style={[styles.tabText, activeTab === 'add' && styles.activeTabText]}>
            {editingStudent ? 'Edit Student' : 'Add Student'}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'view' && styles.activeTab]}
          onPress={() => setActiveTab('view')}
        >
          <Text style={[styles.tabText, activeTab === 'view' && styles.activeTabText]}>
            View Students ({students.length})
          </Text>
        </TouchableOpacity>
      </View>

      {activeTab === 'add' && (
        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.formContainer}>
            <Text style={styles.sectionTitle}>
              {editingStudent ? 'Edit Student' : 'Add New Student'}
            </Text>
            
            {editingStudent && (
              <View style={styles.editNotice}>
                <Text style={styles.editNoticeText}>
                  Editing: {editingStudent.fullName}
                </Text>
                <TouchableOpacity onPress={handleCancelEdit} style={styles.cancelEditButton}>
                  <Text style={styles.cancelEditButtonText}>Cancel Edit</Text>
                </TouchableOpacity>
              </View>
            )}
            
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Full Name *</Text>
              <TextInput
                style={styles.input}
                value={formData.name}
                onChangeText={(value) => handleInputChange('name', value)}
                placeholder="Enter full name"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Roll Number *</Text>
              <TextInput
                style={styles.input}
                value={formData.rollNo}
                onChangeText={(value) => handleInputChange('rollNo', value)}
                placeholder="Enter roll number"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Branch *</Text>
              <TextInput
                style={styles.input}
                value={formData.branch}
                onChangeText={(value) => handleInputChange('branch', value)}
                placeholder="Enter branch"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Semester *</Text>
              <View style={styles.pickerContainer}>
                {semesters.map((semester) => (
                  <TouchableOpacity
                    key={semester}
                    style={[
                      styles.pickerOption,
                      formData.semester === semester && styles.pickerOptionSelected,
                    ]}
                    onPress={() => handleInputChange('semester', semester)}
                  >
                    <Text
                      style={[
                        styles.pickerOptionText,
                        formData.semester === semester && styles.pickerOptionTextSelected,
                      ]}
                    >
                      {semester}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Date of Birth *</Text>
              <TextInput
                style={styles.input}
                value={formData.dateOfBirth}
                onChangeText={(value) => handleInputChange('dateOfBirth', value)}
                placeholder="DD/MM/YYYY"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Mobile Number *</Text>
              <TextInput
                style={styles.input}
                value={formData.mobileNo}
                onChangeText={(value) => handleInputChange('mobileNo', value)}
                placeholder="Enter mobile number"
                keyboardType="phone-pad"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Email *</Text>
              <TextInput
                style={styles.input}
                value={formData.email}
                onChangeText={(value) => handleInputChange('email', value)}
                placeholder="Enter email address"
                keyboardType="email-address"
              />
            </View>

            {!editingStudent && (
              <>
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Password *</Text>
                  <TextInput
                    style={styles.input}
                    value={formData.password}
                    onChangeText={(value) => handleInputChange('password', value)}
                    placeholder="Enter password"
                    secureTextEntry
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Confirm Password *</Text>
                  <TextInput
                    style={styles.input}
                    value={formData.confirmPassword}
                    onChangeText={(value) => handleInputChange('confirmPassword', value)}
                    placeholder="Confirm password"
                    secureTextEntry
                  />
                </View>
              </>
            )}

            <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
              <Text style={styles.submitButtonText}>
                {editingStudent ? 'Update Student' : 'Add Student'}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      )}

      {activeTab === 'view' && (
        <View style={styles.content}>
          <View style={styles.viewContainer}>
            <Text style={styles.sectionTitle}>All Students</Text>
            {students.length === 0 ? (
              <View style={styles.emptyState}>
                <Text style={styles.emptyStateText}>No students found</Text>
              </View>
            ) : (
              <FlatList
                data={students}
                renderItem={renderStudentItem}
                keyExtractor={(item) => item.id.toString()}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.flatListContent}
              />
            )}
          </View>
        </View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  topSpacing: {
    height: 50, // Increased height to push content below camera
    backgroundColor: '#f8f9fa',
  },
  header: {
    backgroundColor: '#d32f2f',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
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
    paddingHorizontal: 10,
  },
  backButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  headerTitle: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  headerRight: {
    width: 60,
  },
  tabsContainer: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    marginHorizontal: 15,
    marginTop: 15,
    borderRadius: 8,
    padding: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 6,
  },
  activeTab: {
    backgroundColor: '#d32f2f',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666666',
  },
  activeTabText: {
    color: '#ffffff',
  },
  content: {
    flex: 1,
    padding: 15,
  },
  formContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 20,
  },
  editNotice: {
    backgroundColor: '#e3f2fd',
    borderRadius: 8,
    padding: 15,
    marginBottom: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  editNoticeText: {
    fontSize: 14,
    color: '#1976d2',
    fontWeight: '600',
  },
  cancelEditButton: {
    backgroundColor: '#f44336',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  cancelEditButtonText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '600',
  },
  inputGroup: {
    marginBottom: 15,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333333',
    marginBottom: 5,
  },
  input: {
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    backgroundColor: '#ffffff',
  },
  submitButton: {
    backgroundColor: '#d32f2f',
    borderRadius: 8,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 20,
  },
  submitButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  viewContainer: {
    flex: 1,
  },
  studentCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 15,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  studentInfo: {
    marginBottom: 10,
  },
  studentName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 5,
  },
  studentDetails: {
    fontSize: 14,
    color: '#666666',
    marginBottom: 2,
  },
  studentActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  actionButton: {
    backgroundColor: '#2196f3',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 6,
    marginLeft: 10,
  },
  actionButtonText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '600',
  },
  deleteButton: {
    backgroundColor: '#d32f2f',
  },
  deleteButtonText: {
    color: '#ffffff',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyStateText: {
    fontSize: 16,
    color: '#666666',
  },
  flatListContent: {
    paddingBottom: 20,
  },
  pickerContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  pickerOption: {
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#ffffff',
  },
  pickerOptionSelected: {
    backgroundColor: '#d32f2f',
    borderColor: '#d32f2f',
  },
  pickerOptionText: {
    fontSize: 14,
    color: '#333333',
  },
  pickerOptionTextSelected: {
    color: '#ffffff',
    fontWeight: '600',
  },
});

export default AddStudentScreen; 