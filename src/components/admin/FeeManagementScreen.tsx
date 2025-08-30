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
import DatabaseService, { Fee } from '../../services/DatabaseService';

interface FeeManagementScreenProps {
  onBack: () => void;
}

const FeeManagementScreen = ({ onBack }: FeeManagementScreenProps) => {
  const [activeTab, setActiveTab] = useState<'add' | 'view'>('add');
  const [fees, setFees] = useState<Fee[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingFee, setEditingFee] = useState<Fee | null>(null);
  const [newFee, setNewFee] = useState({
    category: '',
    amount: '',
    dueAmount: '',
    studentRollNo: '',
    status: 'pending' as 'paid' | 'pending' | 'overdue',
    dueDate: '',
  });

  const feeCategories = [
    'Tuition Fee',
    'Bus Fee',
    'Training Fee',
    'Library Fee',
    'Sports Fee',
    'Laboratory Fee',
    'Examination Fee',
    'Other Fee',
  ];

  useEffect(() => {
    loadFees();
  }, []);

  const loadFees = async () => {
    try {
      const feesData = await DatabaseService.getFees();
      const studentsData = await DatabaseService.getAllUsers();
      const studentUsers = studentsData.filter(user => user.role === 'student');
      
      setFees(feesData);
      setStudents(studentUsers);
    } catch (error) {
      console.error('Error loading fees:', error);
    }
  };

  const handleAddFee = async () => {
    if (!newFee.category || !newFee.amount || !newFee.studentRollNo) {
      Alert.alert('Error', 'Please fill all required fields');
      return;
    }

    try {
      if (editingFee) {
        // Update existing fee
        await DatabaseService.updateFee(editingFee.id, {
          category: newFee.category,
          amount: parseFloat(newFee.amount),
          dueAmount: parseFloat(newFee.dueAmount || newFee.amount),
          studentRollNo: newFee.studentRollNo,
          status: newFee.status,
          dueDate: newFee.dueDate,
        });
        Alert.alert('Success', 'Fee updated successfully');
        setEditingFee(null);
      } else {
        // Create new fee
        await DatabaseService.createFee({
          category: newFee.category,
          amount: parseFloat(newFee.amount),
          dueAmount: parseFloat(newFee.dueAmount || newFee.amount),
          studentRollNo: newFee.studentRollNo,
          status: newFee.status,
          dueDate: newFee.dueDate,
        });
        Alert.alert('Success', 'Fee added successfully');
      }
      
      setNewFee({
        category: '',
        amount: '',
        dueAmount: '',
        studentRollNo: '',
        status: 'pending',
        dueDate: '',
      });
      setShowAddForm(false);
      loadFees();
    } catch (error) {
      Alert.alert('Error', 'Failed to save fee');
    }
  };

  const handleEditFee = (fee: Fee) => {
    setEditingFee(fee);
    setNewFee({
      category: fee.category,
      amount: fee.amount.toString(),
      dueAmount: fee.dueAmount.toString(),
      studentRollNo: fee.studentRollNo,
      status: fee.status,
      dueDate: fee.dueDate,
    });
    setActiveTab('add');
  };

  const handleCancelEdit = () => {
    setEditingFee(null);
    setNewFee({
      category: '',
      amount: '',
      dueAmount: '',
      studentRollNo: '',
      status: 'pending',
      dueDate: '',
    });
  };

  const handleDeleteFee = (feeId: number, feeCategory: string) => {
    Alert.alert(
      'Delete Fee',
      `Are you sure you want to delete "${feeCategory}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await DatabaseService.deleteFee(feeId);
              Alert.alert('Success', 'Fee deleted successfully');
              loadFees();
            } catch (error) {
              Alert.alert('Error', 'Failed to delete fee');
            }
          },
        },
      ]
    );
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid':
        return '#4caf50';
      case 'pending':
        return '#ff9800';
      case 'overdue':
        return '#d32f2f';
      default:
        return '#666666';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'paid':
        return 'Paid';
      case 'pending':
        return 'Pending';
      case 'overdue':
        return 'Overdue';
      default:
        return 'Unknown';
    }
  };

  const getFeeSummary = () => {
    const totalAmount = fees.reduce((sum, fee) => sum + fee.amount, 0);
    const totalDue = fees.reduce((sum, fee) => sum + fee.dueAmount, 0);
    const paidCount = fees.filter(fee => fee.status === 'paid').length;
    const pendingCount = fees.filter(fee => fee.status === 'pending').length;
    const overdueCount = fees.filter(fee => fee.status === 'overdue').length;

    return {
      totalAmount,
      totalDue,
      paidCount,
      pendingCount,
      overdueCount,
    };
  };

  const getFeesByStudent = () => {
    const feesByStudent: { [key: string]: { student: any; fees: Fee[]; totalAmount: number; totalDue: number } } = {};
    
    students.forEach(student => {
      const studentFees = fees.filter(fee => fee.studentRollNo === student.enrollmentNo);
      if (studentFees.length > 0) {
        const totalAmount = studentFees.reduce((sum, fee) => sum + fee.amount, 0);
        const totalDue = studentFees.reduce((sum, fee) => sum + fee.dueAmount, 0);
        
        feesByStudent[student.enrollmentNo] = {
          student,
          fees: studentFees,
          totalAmount,
          totalDue,
        };
      }
    });
    
    return Object.values(feesByStudent);
  };

  const renderFeeItem = ({ item }: { item: Fee }) => (
    <View style={styles.feeCard}>
      <View style={styles.feeHeader}>
        <Text style={styles.feeCategory}>{item.category}</Text>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
          <Text style={styles.statusText}>{getStatusText(item.status)}</Text>
        </View>
      </View>
      <View style={styles.feeDetails}>
        <Text style={styles.feeDetail}>Student Roll No: {item.studentRollNo}</Text>
        <Text style={styles.feeDetail}>Total Amount: ₹{item.amount}</Text>
        <Text style={styles.feeDetail}>Due Amount: ₹{item.dueAmount}</Text>
        <Text style={styles.feeDetail}>Due Date: {item.dueDate}</Text>
      </View>
      <View style={styles.feeFooter}>
        <Text style={styles.feeDate}>
          Created: {new Date(item.createdAt).toLocaleDateString()}
        </Text>
        <View style={styles.feeActions}>
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => handleEditFee(item)}
          >
            <Text style={styles.actionButtonText}>Edit</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.actionButton, styles.deleteButton]}
            onPress={() => handleDeleteFee(item.id, item.category)}
          >
            <Text style={[styles.actionButtonText, styles.deleteButtonText]}>Delete</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  const renderStudentFees = ({ item }: { item: { student: any; fees: Fee[]; totalAmount: number; totalDue: number } }) => (
    <View style={styles.studentFeeCard}>
      <View style={styles.studentFeeHeader}>
        <View>
          <Text style={styles.studentName}>{item.student.fullName}</Text>
          <Text style={styles.studentRollNo}>Roll No: {item.student.enrollmentNo}</Text>
          <Text style={styles.studentBranch}>{item.student.department} - {item.student.year}</Text>
        </View>
        <View style={styles.studentFeeSummary}>
          <Text style={styles.studentTotalAmount}>₹{item.totalAmount}</Text>
          <Text style={styles.studentTotalDue}>Due: ₹{item.totalDue}</Text>
        </View>
      </View>
      
      <View style={styles.studentFeesList}>
        {item.fees.map((fee) => (
          <View key={fee.id} style={styles.studentFeeItem}>
            <View style={styles.studentFeeItemHeader}>
              <Text style={styles.studentFeeCategory}>{fee.category}</Text>
              <View style={[styles.statusBadge, { backgroundColor: getStatusColor(fee.status) }]}>
                <Text style={styles.statusText}>{getStatusText(fee.status)}</Text>
              </View>
            </View>
            <View style={styles.studentFeeItemDetails}>
              <Text style={styles.studentFeeDetail}>Amount: ₹{fee.amount}</Text>
              <Text style={styles.studentFeeDetail}>Due: ₹{fee.dueAmount}</Text>
              <Text style={styles.studentFeeDetail}>Due Date: {fee.dueDate}</Text>
            </View>
            <View style={styles.studentFeeItemActions}>
              <TouchableOpacity 
                style={styles.actionButton}
                onPress={() => handleEditFee(fee)}
              >
                <Text style={styles.actionButtonText}>Edit</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.actionButton, styles.deleteButton]}
                onPress={() => handleDeleteFee(fee.id, fee.category)}
              >
                <Text style={[styles.actionButtonText, styles.deleteButtonText]}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </View>
    </View>
  );

  const summary = getFeeSummary();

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
        <Text style={styles.headerTitle}>Fee Management</Text>
        <TouchableOpacity 
          style={styles.addButton}
          onPress={() => setShowAddForm(!showAddForm)}
        >
          <Text style={styles.addButtonText}>{showAddForm ? 'Cancel' : 'Add'}</Text>
        </TouchableOpacity>
      </View>

      {/* Tabs */}
      <View style={styles.tabsContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'add' && styles.activeTab]}
          onPress={() => setActiveTab('add')}
        >
          <Text style={[styles.tabText, activeTab === 'add' && styles.activeTabText]}>
            Add Fee
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'view' && styles.activeTab]}
          onPress={() => setActiveTab('view')}
        >
          <Text style={[styles.tabText, activeTab === 'view' && styles.activeTabText]}>
            View Fees ({fees.length})
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {activeTab === 'add' && (
          <View style={styles.formContainer}>
            <Text style={styles.sectionTitle}>
              {editingFee ? 'Edit Fee' : 'Add New Fee'}
            </Text>
            
            {editingFee && (
              <View style={styles.editNotice}>
                <Text style={styles.editNoticeText}>
                  Editing: {editingFee.category} for {editingFee.studentRollNo}
                </Text>
                <TouchableOpacity onPress={handleCancelEdit} style={styles.cancelEditButton}>
                  <Text style={styles.cancelEditButtonText}>Cancel Edit</Text>
                </TouchableOpacity>
              </View>
            )}
            
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Fee Category *</Text>
              <View style={styles.categoryContainer}>
                {feeCategories.map((category) => (
                  <TouchableOpacity
                    key={category}
                    style={[
                      styles.categoryOption,
                      newFee.category === category && styles.selectedCategory,
                    ]}
                    onPress={() => setNewFee(prev => ({ ...prev, category }))}
                  >
                    <Text style={[
                      styles.categoryOptionText,
                      newFee.category === category && styles.selectedCategoryText
                    ]}>
                      {category}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Student Roll No *</Text>
              <TextInput
                style={styles.input}
                value={newFee.studentRollNo}
                onChangeText={(value) => setNewFee(prev => ({ ...prev, studentRollNo: value }))}
                placeholder="Enter student roll number"
                keyboardType="default"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Total Amount (₹) *</Text>
              <TextInput
                style={styles.input}
                value={newFee.amount}
                onChangeText={(value) => setNewFee(prev => ({ ...prev, amount: value }))}
                placeholder="Enter total amount"
                keyboardType="numeric"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Due Amount (₹)</Text>
              <TextInput
                style={styles.input}
                value={newFee.dueAmount}
                onChangeText={(value) => setNewFee(prev => ({ ...prev, dueAmount: value }))}
                placeholder="Enter due amount"
                keyboardType="numeric"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Due Date</Text>
              <TextInput
                style={styles.input}
                value={newFee.dueDate}
                onChangeText={(value) => setNewFee(prev => ({ ...prev, dueDate: value }))}
                placeholder="YYYY-MM-DD"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Status *</Text>
              <View style={styles.statusContainer}>
                {(['pending', 'paid', 'overdue'] as const).map((status) => (
                  <TouchableOpacity
                    key={status}
                    style={[
                      styles.statusOption,
                      newFee.status === status && styles.selectedStatus,
                      { borderColor: getStatusColor(status) }
                    ]}
                    onPress={() => setNewFee(prev => ({ ...prev, status }))}
                  >
                    <Text style={[
                      styles.statusOptionText,
                      newFee.status === status && styles.selectedStatusText
                    ]}>
                      {getStatusText(status)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <TouchableOpacity style={styles.submitButton} onPress={handleAddFee}>
              <Text style={styles.submitButtonText}>
                {editingFee ? 'Update Fee' : 'Add Fee'}
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {activeTab === 'view' && (
          <View style={styles.viewContainer}>
            {/* Fee Summary */}
            <View style={styles.summaryContainer}>
              <Text style={styles.summaryTitle}>Fee Summary</Text>
              <View style={styles.summaryGrid}>
                <View style={styles.summaryItem}>
                  <Text style={styles.summaryValue}>₹{summary.totalAmount}</Text>
                  <Text style={styles.summaryLabel}>Total Amount</Text>
                </View>
                <View style={styles.summaryItem}>
                  <Text style={styles.summaryValue}>₹{summary.totalDue}</Text>
                  <Text style={styles.summaryLabel}>Total Due</Text>
                </View>
                <View style={styles.summaryItem}>
                  <Text style={[styles.summaryValue, { color: '#4caf50' }]}>{summary.paidCount}</Text>
                  <Text style={styles.summaryLabel}>Paid</Text>
                </View>
                <View style={styles.summaryItem}>
                  <Text style={[styles.summaryValue, { color: '#ff9800' }]}>{summary.pendingCount}</Text>
                  <Text style={styles.summaryLabel}>Pending</Text>
                </View>
                <View style={styles.summaryItem}>
                  <Text style={[styles.summaryValue, { color: '#d32f2f' }]}>{summary.overdueCount}</Text>
                  <Text style={styles.summaryLabel}>Overdue</Text>
                </View>
              </View>
            </View>

            <Text style={styles.sectionTitle}>Fees by Student</Text>
            {fees.length === 0 ? (
              <View style={styles.emptyState}>
                <Text style={styles.emptyStateText}>No fees found</Text>
              </View>
            ) : (
              <FlatList
                data={getFeesByStudent()}
                renderItem={renderStudentFees}
                keyExtractor={(item) => item.student.enrollmentNo}
                showsVerticalScrollIndicator={false}
                scrollEnabled={false}
              />
            )}
          </View>
        )}
      </ScrollView>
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
  addButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  addButtonText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '600',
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
  categoryContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  categoryOption: {
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginBottom: 8,
    width: '48%',
    alignItems: 'center',
  },
  selectedCategory: {
    backgroundColor: '#d32f2f',
    borderColor: '#d32f2f',
  },
  categoryOptionText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666666',
  },
  selectedCategoryText: {
    color: '#ffffff',
  },
  statusContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statusOption: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
    marginHorizontal: 5,
  },
  selectedStatus: {
    backgroundColor: '#d32f2f',
  },
  statusOptionText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666666',
  },
  selectedStatusText: {
    color: '#ffffff',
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
  summaryContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 15,
  },
  summaryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  summaryItem: {
    alignItems: 'center',
    width: '30%',
    marginBottom: 10,
  },
  summaryValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333333',
  },
  summaryLabel: {
    fontSize: 12,
    color: '#666666',
    marginTop: 5,
  },
  feeCard: {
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
  feeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  feeCategory: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333333',
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: '600',
  },
  feeDetails: {
    marginBottom: 10,
  },
  feeDetail: {
    fontSize: 14,
    color: '#666666',
    marginBottom: 2,
  },
  feeFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  feeDate: {
    fontSize: 12,
    color: '#999999',
  },
  feeActions: {
    flexDirection: 'row',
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
  editNotice: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff3cd',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#ffc107',
  },
  editNoticeText: {
    fontSize: 14,
    color: '#856404',
    fontWeight: '500',
  },
  cancelEditButton: {
    backgroundColor: '#dc3545',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
  },
  cancelEditButtonText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '500',
  },
  studentFeeCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  studentFeeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 15,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  studentName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 2,
  },
  studentRollNo: {
    fontSize: 14,
    color: '#666666',
    marginBottom: 2,
  },
  studentBranch: {
    fontSize: 12,
    color: '#999999',
  },
  studentFeeSummary: {
    alignItems: 'flex-end',
  },
  studentTotalAmount: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 2,
  },
  studentTotalDue: {
    fontSize: 14,
    color: '#d32f2f',
    fontWeight: '600',
  },
  studentFeesList: {
    marginTop: 10,
  },
  studentFeeItem: {
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  studentFeeItemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  studentFeeCategory: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333333',
  },
  studentFeeItemDetails: {
    marginBottom: 8,
  },
  studentFeeDetail: {
    fontSize: 12,
    color: '#666666',
    marginBottom: 2,
  },
  studentFeeItemActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
});

export default FeeManagementScreen; 