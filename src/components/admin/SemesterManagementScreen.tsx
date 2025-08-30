import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Alert,
  Modal,
} from 'react-native';
import DatabaseService, { SemesterPeriod } from '../../services/DatabaseService';

interface SemesterManagementScreenProps {
  onBack: () => void;
}

const SemesterManagementScreen: React.FC<SemesterManagementScreenProps> = ({ onBack }) => {
  const [periods, setPeriods] = useState<SemesterPeriod[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingPeriod, setEditingPeriod] = useState<SemesterPeriod | null>(null);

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
  const [formData, setFormData] = useState({
    name: '',
    semester: '',
    startDate: '',
    endDate: '',
    isActive: false,
  });

  useEffect(() => {
    loadPeriods();
  }, []);

  const loadPeriods = async () => {
    try {
      const data = await DatabaseService.getSemesterPeriods();
      setPeriods(data);
    } catch (error) {
      console.error('Error loading semester periods:', error);
      Alert.alert('Error', 'Failed to load semester periods');
    }
  };

  const handleAddPeriod = async () => {
    if (!formData.name.trim() || !formData.semester.trim() || !formData.startDate.trim() || !formData.endDate.trim()) {
      Alert.alert('Error', 'Please fill all required fields');
      return;
    }

    try {
      await DatabaseService.createSemesterPeriod({
        name: formData.name.trim(),
        semester: formData.semester,
        startDate: formData.startDate,
        endDate: formData.endDate,
        isActive: formData.isActive,
      });
      
      Alert.alert('Success', 'Semester period added successfully');
      setShowAddModal(false);
      resetForm();
      loadPeriods();
    } catch (error) {
      console.error('Error adding semester period:', error);
      Alert.alert('Error', 'Failed to add semester period');
    }
  };

  const handleEditPeriod = async () => {
    if (!editingPeriod || !formData.name.trim() || !formData.semester.trim() || !formData.startDate.trim() || !formData.endDate.trim()) {
      Alert.alert('Error', 'Please fill all required fields');
      return;
    }

    try {
      await DatabaseService.updateSemesterPeriod(editingPeriod.id, {
        name: formData.name.trim(),
        semester: formData.semester,
        startDate: formData.startDate,
        endDate: formData.endDate,
        isActive: formData.isActive,
      });
      
      Alert.alert('Success', 'Semester period updated successfully');
      setShowEditModal(false);
      setEditingPeriod(null);
      resetForm();
      loadPeriods();
    } catch (error) {
      console.error('Error updating semester period:', error);
      Alert.alert('Error', 'Failed to update semester period');
    }
  };

  const handleDeletePeriod = (period: SemesterPeriod) => {
    Alert.alert(
      'Delete Semester Period',
      `Are you sure you want to delete "${period.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await DatabaseService.deleteSemesterPeriod(period.id);
              Alert.alert('Success', 'Semester period deleted successfully');
              loadPeriods();
            } catch (error) {
              console.error('Error deleting semester period:', error);
              Alert.alert('Error', 'Failed to delete semester period');
            }
          },
        },
      ]
    );
  };

  const handleEdit = (period: SemesterPeriod) => {
    setEditingPeriod(period);
    setFormData({
      name: period.name,
      semester: period.semester,
      startDate: period.startDate,
      endDate: period.endDate,
      isActive: period.isActive,
    });
    setShowEditModal(true);
  };

  const resetForm = () => {
    setFormData({
      name: '',
      semester: '',
      startDate: '',
      endDate: '',
      isActive: false,
    });
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const renderPeriodItem = (period: SemesterPeriod) => (
    <View key={period.id} style={styles.periodCard}>
      <View style={styles.periodHeader}>
        <Text style={styles.periodName}>{period.name}</Text>
        {period.isActive && <View style={styles.activeBadge}><Text style={styles.activeText}>Active</Text></View>}
      </View>
      <Text style={styles.periodDates}>
        {formatDate(period.startDate)} - {formatDate(period.endDate)}
      </Text>
      <View style={styles.periodActions}>
        <TouchableOpacity
          style={styles.editButton}
          onPress={() => handleEdit(period)}
        >
          <Text style={styles.editButtonText}>Edit</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => handleDeletePeriod(period)}
        >
          <Text style={styles.deleteButtonText}>Delete</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#d32f2f" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <Text style={styles.backButtonText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Semester Period Management</Text>
      </View>

      {/* Content */}
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Add Button */}
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => setShowAddModal(true)}
        >
          <Text style={styles.addButtonText}>+ Add Semester Period</Text>
        </TouchableOpacity>

        {/* Periods List */}
        {periods.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No semester periods found</Text>
            <Text style={styles.emptySubtext}>Add a semester period to get started</Text>
          </View>
        ) : (
          <View style={styles.periodsList}>
            {periods.map(renderPeriodItem)}
          </View>
        )}
      </ScrollView>

      {/* Add Modal */}
      <Modal
        visible={showAddModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowAddModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Add Semester Period</Text>
            
            <TextInput
              style={styles.input}
              placeholder="Semester Name (e.g., Fall 2024)"
              value={formData.name}
              onChangeText={(text) => setFormData({ ...formData, name: text })}
            />
            
            <Text style={styles.label}>Semester *</Text>
            <View style={styles.pickerContainer}>
              {semesters.map((semester) => (
                <TouchableOpacity
                  key={semester}
                  style={[
                    styles.pickerOption,
                    formData.semester === semester && styles.pickerOptionSelected,
                  ]}
                  onPress={() => setFormData({ ...formData, semester })}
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
            
            <TextInput
              style={styles.input}
              placeholder="Start Date (YYYY-MM-DD)"
              value={formData.startDate}
              onChangeText={(text) => setFormData({ ...formData, startDate: text })}
            />
            
            <TextInput
              style={styles.input}
              placeholder="End Date (YYYY-MM-DD)"
              value={formData.endDate}
              onChangeText={(text) => setFormData({ ...formData, endDate: text })}
            />
            
            <View style={styles.checkboxContainer}>
              <TouchableOpacity
                style={[styles.checkbox, formData.isActive && styles.checkboxChecked]}
                onPress={() => setFormData({ ...formData, isActive: !formData.isActive })}
              >
                {formData.isActive && <Text style={styles.checkmark}>✓</Text>}
              </TouchableOpacity>
              <Text style={styles.checkboxLabel}>Set as Active Period</Text>
            </View>
            
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => {
                  setShowAddModal(false);
                  resetForm();
                }}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.saveButton}
                onPress={handleAddPeriod}
              >
                <Text style={styles.saveButtonText}>Add</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Edit Modal */}
      <Modal
        visible={showEditModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowEditModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Edit Semester Period</Text>
            
            <TextInput
              style={styles.input}
              placeholder="Semester Name"
              value={formData.name}
              onChangeText={(text) => setFormData({ ...formData, name: text })}
            />
            
            <Text style={styles.label}>Semester *</Text>
            <View style={styles.pickerContainer}>
              {semesters.map((semester) => (
                <TouchableOpacity
                  key={semester}
                  style={[
                    styles.pickerOption,
                    formData.semester === semester && styles.pickerOptionSelected,
                  ]}
                  onPress={() => setFormData({ ...formData, semester })}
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
            
            <TextInput
              style={styles.input}
              placeholder="Start Date (YYYY-MM-DD)"
              value={formData.startDate}
              onChangeText={(text) => setFormData({ ...formData, startDate: text })}
            />
            
            <TextInput
              style={styles.input}
              placeholder="End Date (YYYY-MM-DD)"
              value={formData.endDate}
              onChangeText={(text) => setFormData({ ...formData, endDate: text })}
            />
            
            <View style={styles.checkboxContainer}>
              <TouchableOpacity
                style={[styles.checkbox, formData.isActive && styles.checkboxChecked]}
                onPress={() => setFormData({ ...formData, isActive: !formData.isActive })}
              >
                {formData.isActive && <Text style={styles.checkmark}>✓</Text>}
              </TouchableOpacity>
              <Text style={styles.checkboxLabel}>Set as Active Period</Text>
            </View>
            
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => {
                  setShowEditModal(false);
                  setEditingPeriod(null);
                  resetForm();
                }}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.saveButton}
                onPress={handleEditPeriod}
              >
                <Text style={styles.saveButtonText}>Update</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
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
  addButton: {
    backgroundColor: '#4caf50',
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 20,
  },
  addButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 50,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#666666',
    marginBottom: 5,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999999',
  },
  periodsList: {
    gap: 15,
  },
  periodCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 15,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  periodHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  periodName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333333',
  },
  activeBadge: {
    backgroundColor: '#4caf50',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  activeText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  periodDates: {
    fontSize: 14,
    color: '#666666',
    marginBottom: 15,
  },
  periodActions: {
    flexDirection: 'row',
    gap: 10,
  },
  editButton: {
    backgroundColor: '#2196f3',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 6,
  },
  editButtonText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '600',
  },
  deleteButton: {
    backgroundColor: '#d32f2f',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 6,
  },
  deleteButtonText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 20,
    width: '90%',
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 20,
    textAlign: 'center',
  },
  input: {
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: 12,
    fontSize: 16,
    marginBottom: 15,
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderWidth: 2,
    borderColor: '#d32f2f',
    borderRadius: 4,
    marginRight: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxChecked: {
    backgroundColor: '#d32f2f',
  },
  checkmark: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  checkboxLabel: {
    fontSize: 16,
    color: '#333333',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 15,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#666666',
    fontSize: 16,
    fontWeight: '600',
  },
  saveButton: {
    flex: 1,
    backgroundColor: '#d32f2f',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333333',
    marginBottom: 5,
  },
  pickerContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 15,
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

export default SemesterManagementScreen; 