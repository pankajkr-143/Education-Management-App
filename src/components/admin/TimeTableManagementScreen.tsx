import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  TouchableOpacity,
  ScrollView,
  Alert,
  FlatList,
  TextInput,
  Modal,
} from 'react-native';
import DatabaseService, { TimeTable } from '../../services/DatabaseService';

interface TimeTableManagementScreenProps {
  onBack: () => void;
}

const TimeTableManagementScreen = ({ onBack }: TimeTableManagementScreenProps) => {
  const [activeTab, setActiveTab] = useState<'view' | 'edit'>('view');
  const [selectedDay, setSelectedDay] = useState('Monday');
  const [timeTable, setTimeTable] = useState<TimeTable[]>([]);
  const [editingTimeTable, setEditingTimeTable] = useState<TimeTable | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDayWiseModal, setShowDayWiseModal] = useState(false);
  const [selectedDayForCreation, setSelectedDayForCreation] = useState('Monday');
  const [newTimeTable, setNewTimeTable] = useState({
    day: 'Monday',
    period: 1,
    subject: '',
    teacher: '',
    room: '',
    timeSlot: '',
    branch: '',
    year: '',
  });

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
  const periods = [1, 2, 3, 4, 5, 6];

  useEffect(() => {
    loadTimeTable();
  }, []);

  const loadTimeTable = async () => {
    try {
      const timeTableData = await DatabaseService.getTimeTable();
      setTimeTable(timeTableData);
    } catch (error) {
      console.error('Error loading time table:', error);
    }
  };

  const handleDeleteTimeTable = (timeTableId: number, subject: string) => {
    Alert.alert(
      'Delete Time Table Entry',
      `Are you sure you want to delete "${subject}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await DatabaseService.deleteTimeTable(timeTableId);
              Alert.alert('Success', 'Time table entry deleted successfully');
              loadTimeTable();
            } catch (error) {
              Alert.alert('Error', 'Failed to delete time table entry');
            }
          },
        },
      ]
    );
  };

  const getTimeSlot = (period: number) => {
    const timeSlots = {
      1: '9:00 - 10:00',
      2: '10:00 - 11:00',
      3: '11:15 - 12:15',
      4: '12:15 - 1:15',
      5: '2:00 - 3:00',
      6: '3:00 - 4:00',
    };
    return timeSlots[period as keyof typeof timeSlots] || 'Unknown';
  };

  const getDayTimeTable = (day: string) => {
    return timeTable.filter(tt => tt.day === day);
  };

  const handleEditTimeTable = (timeTable: TimeTable) => {
    setEditingTimeTable(timeTable);
    setNewTimeTable({
      day: timeTable.day,
      period: timeTable.period,
      subject: timeTable.subject,
      teacher: timeTable.teacher,
      room: timeTable.room,
      timeSlot: timeTable.timeSlot,
      branch: timeTable.branch,
      year: timeTable.year,
    });
    setShowEditModal(true);
  };

  const handleCancelEdit = () => {
    setEditingTimeTable(null);
    setShowEditModal(false);
    setNewTimeTable({
      day: 'Monday',
      period: 1,
      subject: '',
      teacher: '',
      room: '',
      timeSlot: '',
      branch: '',
      year: '',
    });
  };

  const handleSubmitTimeTable = async () => {
    if (!newTimeTable.subject || !newTimeTable.teacher || !newTimeTable.room || 
        !newTimeTable.timeSlot || !newTimeTable.branch || !newTimeTable.year) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    try {
      if (editingTimeTable) {
        // Update existing time table entry
        await DatabaseService.updateTimeTable(editingTimeTable.id, newTimeTable);
        Alert.alert('Success', 'Time table entry updated successfully');
      } else {
        // Create new time table entry
        await DatabaseService.createTimeTable(newTimeTable);
        Alert.alert('Success', 'Time table entry created successfully');
      }
      
      handleCancelEdit();
      loadTimeTable();
    } catch (error) {
      Alert.alert('Error', 'Failed to save time table entry');
    }
  };

  const handleCreateDayWise = () => {
    setSelectedDayForCreation(selectedDay);
    setNewTimeTable({
      day: selectedDay,
      period: 1,
      subject: '',
      teacher: '',
      room: '',
      timeSlot: '',
      branch: '',
      year: '',
    });
    setShowDayWiseModal(true);
  };

  const handleCancelDayWise = () => {
    setShowDayWiseModal(false);
    setNewTimeTable({
      day: 'Monday',
      period: 1,
      subject: '',
      teacher: '',
      room: '',
      timeSlot: '',
      branch: '',
      year: '',
    });
  };

  const handleSubmitDayWise = async () => {
    if (!newTimeTable.subject || !newTimeTable.teacher || !newTimeTable.room || 
        !newTimeTable.timeSlot || !newTimeTable.branch || !newTimeTable.year) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    try {
      await DatabaseService.createTimeTable(newTimeTable);
      Alert.alert('Success', 'Time table entry created successfully');
      
      // Reset form for next entry
      setNewTimeTable({
        day: selectedDayForCreation,
        period: newTimeTable.period + 1,
        subject: '',
        teacher: '',
        room: '',
        timeSlot: '',
        branch: '',
        year: '',
      });
      
      loadTimeTable();
    } catch (error) {
      Alert.alert('Error', 'Failed to save time table entry');
    }
  };

  const renderTimeTableItem = ({ item }: { item: TimeTable }) => (
    <View style={styles.timeTableCard}>
      <View style={styles.timeTableHeader}>
        <Text style={styles.periodText}>Period {item.period}</Text>
        <Text style={styles.timeSlotText}>{item.timeSlot}</Text>
      </View>
      <View style={styles.timeTableDetails}>
        <Text style={styles.subjectText}>{item.subject}</Text>
        <Text style={styles.teacherText}>Teacher: {item.teacher}</Text>
        <Text style={styles.roomText}>Room: {item.room}</Text>
        <Text style={styles.branchText}>Branch: {item.branch}</Text>
      </View>
      <View style={styles.timeTableFooter}>
        <Text style={styles.dayText}>{item.day}</Text>
        <View style={styles.timeTableActions}>
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => handleEditTimeTable(item)}
          >
            <Text style={styles.actionButtonText}>Edit</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.actionButton, styles.deleteButton]}
            onPress={() => handleDeleteTimeTable(item.id, item.subject)}
          >
            <Text style={[styles.actionButtonText, styles.deleteButtonText]}>Delete</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  const renderPeriodItem = (period: number) => {
    const dayTimeTable = getDayTimeTable(selectedDay);
    const periodData = dayTimeTable.find(tt => tt.period === period);

    return (
      <View key={period} style={styles.periodCard}>
        <View style={styles.periodHeader}>
          <Text style={styles.periodNumber}>Period {period}</Text>
          <Text style={styles.periodTime}>{getTimeSlot(period)}</Text>
        </View>
        {periodData ? (
          <View style={styles.periodContent}>
            <Text style={styles.periodSubject}>{periodData.subject}</Text>
            <Text style={styles.periodTeacher}>{periodData.teacher}</Text>
            <Text style={styles.periodRoom}>{periodData.room}</Text>
          </View>
        ) : (
          <View style={styles.emptyPeriod}>
            <Text style={styles.emptyPeriodText}>No class scheduled</Text>
          </View>
        )}
      </View>
    );
  };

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
        <Text style={styles.headerTitle}>Time Table Management</Text>
        <View style={styles.headerRight} />
      </View>

      {/* Tabs */}
      <View style={styles.tabsContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'view' && styles.activeTab]}
          onPress={() => setActiveTab('view')}
        >
          <Text style={[styles.tabText, activeTab === 'view' && styles.activeTabText]}>
            View Time Table
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'edit' && styles.activeTab]}
          onPress={() => setActiveTab('edit')}
        >
          <Text style={[styles.tabText, activeTab === 'edit' && styles.activeTabText]}>
            Edit Time Table
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false} contentContainerStyle={styles.contentContainer}>
        {activeTab === 'view' && (
          <View style={styles.viewContainer}>
            <Text style={styles.sectionTitle}>All Time Table Entries</Text>
            {timeTable.length === 0 ? (
              <View style={styles.emptyState}>
                <Text style={styles.emptyStateText}>No time table entries found</Text>
              </View>
            ) : (
              <FlatList
                data={timeTable}
                renderItem={renderTimeTableItem}
                keyExtractor={(item) => item.id.toString()}
                showsVerticalScrollIndicator={false}
                scrollEnabled={false}
              />
            )}
          </View>
        )}

        {activeTab === 'edit' && (
          <View style={styles.editContainer}>
            {/* Day Selection */}
            <View style={styles.daySelection}>
              <Text style={styles.daySelectionTitle}>Select Day:</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {days.map((day) => (
                  <TouchableOpacity
                    key={day}
                    style={[
                      styles.dayButton,
                      selectedDay === day && styles.selectedDayButton,
                    ]}
                    onPress={() => setSelectedDay(day)}
                  >
                    <Text style={[
                      styles.dayButtonText,
                      selectedDay === day && styles.selectedDayButtonText,
                    ]}>
                      {day}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            {/* Time Table for Selected Day */}
            <View style={styles.timeTableSection}>
              <Text style={styles.timeTableTitle}>{selectedDay} Time Table</Text>
              {periods.map(renderPeriodItem)}
            </View>

            {/* Action Buttons */}
            <View style={styles.actionButtonsContainer}>
              <TouchableOpacity 
                style={styles.addButton}
                onPress={() => {
                  setEditingTimeTable(null);
                  setNewTimeTable({
                    day: selectedDay,
                    period: 1,
                    subject: '',
                    teacher: '',
                    room: '',
                    timeSlot: '',
                    branch: '',
                    year: '',
                  });
                  setShowEditModal(true);
                }}
              >
                <Text style={styles.addButtonText}>+ Add Single Entry</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={styles.dayWiseButton}
                onPress={handleCreateDayWise}
              >
                <Text style={styles.dayWiseButtonText}>📅 Create Day-wise</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </ScrollView>

      {/* Edit/Add Modal */}
      <Modal
        visible={showEditModal}
        transparent={true}
        animationType="slide"
        onRequestClose={handleCancelEdit}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>
              {editingTimeTable ? 'Edit Time Table Entry' : 'Add New Time Table Entry'}
            </Text>
            
            <ScrollView style={styles.modalContent} showsVerticalScrollIndicator={false}>
              {/* Day Selection */}
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Day:</Text>
                <View style={styles.dayButtons}>
                  {days.map((day) => (
                    <TouchableOpacity
                      key={day}
                      style={[
                        styles.dayButton,
                        newTimeTable.day === day && styles.selectedDayButton,
                      ]}
                      onPress={() => setNewTimeTable({...newTimeTable, day})}
                    >
                      <Text style={[
                        styles.dayButtonText,
                        newTimeTable.day === day && styles.selectedDayButtonText,
                      ]}>
                        {day}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Period Selection */}
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Period:</Text>
                <View style={styles.periodButtons}>
                  {periods.map((period) => (
                    <TouchableOpacity
                      key={period}
                      style={[
                        styles.periodButton,
                        newTimeTable.period === period && styles.selectedPeriodButton,
                      ]}
                      onPress={() => setNewTimeTable({...newTimeTable, period})}
                    >
                      <Text style={[
                        styles.periodButtonText,
                        newTimeTable.period === period && styles.selectedPeriodButtonText,
                      ]}>
                        {period}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Subject */}
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Subject:</Text>
                <TextInput
                  style={styles.textInput}
                  value={newTimeTable.subject}
                  onChangeText={(text) => setNewTimeTable({...newTimeTable, subject: text})}
                  placeholder="Enter subject name"
                />
              </View>

              {/* Teacher */}
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Teacher:</Text>
                <TextInput
                  style={styles.textInput}
                  value={newTimeTable.teacher}
                  onChangeText={(text) => setNewTimeTable({...newTimeTable, teacher: text})}
                  placeholder="Enter teacher name"
                />
              </View>

              {/* Room */}
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Room:</Text>
                <TextInput
                  style={styles.textInput}
                  value={newTimeTable.room}
                  onChangeText={(text) => setNewTimeTable({...newTimeTable, room: text})}
                  placeholder="Enter room number"
                />
              </View>

              {/* Time Slot */}
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Time Slot:</Text>
                <TextInput
                  style={styles.textInput}
                  value={newTimeTable.timeSlot}
                  onChangeText={(text) => setNewTimeTable({...newTimeTable, timeSlot: text})}
                  placeholder="e.g., 9:00 - 10:00"
                />
              </View>

              {/* Branch */}
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Branch:</Text>
                <TextInput
                  style={styles.textInput}
                  value={newTimeTable.branch}
                  onChangeText={(text) => setNewTimeTable({...newTimeTable, branch: text})}
                  placeholder="Enter branch"
                />
              </View>

              {/* Year */}
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Year:</Text>
                <TextInput
                  style={styles.textInput}
                  value={newTimeTable.year}
                  onChangeText={(text) => setNewTimeTable({...newTimeTable, year: text})}
                  placeholder="Enter year"
                />
              </View>
            </ScrollView>

            {/* Action Buttons */}
            <View style={styles.modalActions}>
              <TouchableOpacity 
                style={styles.cancelButton}
                onPress={handleCancelEdit}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.submitButton}
                onPress={handleSubmitTimeTable}
              >
                <Text style={styles.submitButtonText}>
                  {editingTimeTable ? 'Update' : 'Add'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Day-wise Creation Modal */}
      <Modal
        visible={showDayWiseModal}
        transparent={true}
        animationType="slide"
        onRequestClose={handleCancelDayWise}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>
              Create Time Table for {selectedDayForCreation}
            </Text>
            
            <ScrollView style={styles.modalContent} showsVerticalScrollIndicator={false}>
              {/* Current Period Info */}
              <View style={styles.currentPeriodInfo}>
                <Text style={styles.currentPeriodText}>
                  Creating entry for Period {newTimeTable.period}
                </Text>
                <Text style={styles.currentPeriodTime}>
                  {getTimeSlot(newTimeTable.period)}
                </Text>
              </View>

              {/* Subject */}
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Subject:</Text>
                <TextInput
                  style={styles.textInput}
                  value={newTimeTable.subject}
                  onChangeText={(text) => setNewTimeTable({...newTimeTable, subject: text})}
                  placeholder="Enter subject name"
                />
              </View>

              {/* Teacher */}
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Teacher:</Text>
                <TextInput
                  style={styles.textInput}
                  value={newTimeTable.teacher}
                  onChangeText={(text) => setNewTimeTable({...newTimeTable, teacher: text})}
                  placeholder="Enter teacher name"
                />
              </View>

              {/* Room */}
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Room:</Text>
                <TextInput
                  style={styles.textInput}
                  value={newTimeTable.room}
                  onChangeText={(text) => setNewTimeTable({...newTimeTable, room: text})}
                  placeholder="Enter room number"
                />
              </View>

              {/* Time Slot */}
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Time Slot:</Text>
                <TextInput
                  style={styles.textInput}
                  value={newTimeTable.timeSlot}
                  onChangeText={(text) => setNewTimeTable({...newTimeTable, timeSlot: text})}
                  placeholder="e.g., 9:00 - 10:00"
                />
              </View>

              {/* Branch */}
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Branch:</Text>
                <TextInput
                  style={styles.textInput}
                  value={newTimeTable.branch}
                  onChangeText={(text) => setNewTimeTable({...newTimeTable, branch: text})}
                  placeholder="Enter branch"
                />
              </View>

              {/* Year */}
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Year:</Text>
                <TextInput
                  style={styles.textInput}
                  value={newTimeTable.year}
                  onChangeText={(text) => setNewTimeTable({...newTimeTable, year: text})}
                  placeholder="Enter year"
                />
              </View>
            </ScrollView>

            {/* Action Buttons */}
            <View style={styles.modalActions}>
              <TouchableOpacity 
                style={styles.cancelButton}
                onPress={handleCancelDayWise}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.submitButton}
                onPress={handleSubmitDayWise}
              >
                <Text style={styles.submitButtonText}>Add Entry</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
  contentContainer: {
    paddingBottom: 100, // Add extra padding at bottom to avoid phone nav bar
  },
  viewContainer: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 15,
  },
  timeTableCard: {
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
  timeTableHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  periodText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333333',
  },
  timeSlotText: {
    fontSize: 14,
    color: '#666666',
  },
  timeTableDetails: {
    marginBottom: 10,
  },
  subjectText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 5,
  },
  teacherText: {
    fontSize: 14,
    color: '#666666',
    marginBottom: 2,
  },
  roomText: {
    fontSize: 14,
    color: '#666666',
    marginBottom: 2,
  },
  branchText: {
    fontSize: 14,
    color: '#666666',
    marginBottom: 2,
  },
  timeTableFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dayText: {
    fontSize: 12,
    color: '#999999',
  },
  timeTableActions: {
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
  editContainer: {
    flex: 1,
  },
  daySelection: {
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
  daySelectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 10,
  },
  dayButton: {
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: 8,
    marginRight: 10,
    backgroundColor: '#ffffff',
  },
  selectedDayButton: {
    backgroundColor: '#d32f2f',
    borderColor: '#d32f2f',
  },
  dayButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666666',
  },
  selectedDayButtonText: {
    color: '#ffffff',
  },
  timeTableSection: {
    marginBottom: 20,
  },
  timeTableTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 15,
  },
  periodCard: {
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
  periodHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  periodNumber: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333333',
  },
  periodTime: {
    fontSize: 14,
    color: '#666666',
  },
  periodContent: {
    marginBottom: 10,
  },
  periodSubject: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 5,
  },
  periodTeacher: {
    fontSize: 14,
    color: '#666666',
    marginBottom: 2,
  },
  periodRoom: {
    fontSize: 14,
    color: '#666666',
    marginBottom: 2,
  },
  emptyPeriod: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  emptyPeriodText: {
    fontSize: 14,
    color: '#999999',
    fontStyle: 'italic',
  },
  addButton: {
    backgroundColor: '#d32f2f',
    borderRadius: 8,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 20, // Add bottom margin
  },
  addButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 20,
    margin: 20,
    width: '90%',
    maxWidth: 500,
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
    color: '#333333',
  },
  modalContent: {
    maxHeight: 400,
  },
  formGroup: {
    marginBottom: 15,
  },
  formLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333333',
    marginBottom: 8,
  },
  dayButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  periodButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  periodButton: {
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#ffffff',
  },
  selectedPeriodButton: {
    backgroundColor: '#d32f2f',
    borderColor: '#d32f2f',
  },
  periodButtonText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#666666',
  },
  selectedPeriodButtonText: {
    color: '#ffffff',
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 6,
    padding: 10,
    fontSize: 16,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  cancelButton: {
    backgroundColor: '#666666',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 6,
    flex: 1,
    marginRight: 10,
  },
  cancelButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
  },
  submitButton: {
    backgroundColor: '#d32f2f',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 6,
    flex: 1,
    marginLeft: 10,
  },
  submitButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
  },
  actionButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
    marginBottom: 30, // Add bottom margin to avoid phone nav bar
    gap: 10,
  },
  dayWiseButton: {
    backgroundColor: '#4caf50',
    borderRadius: 8,
    paddingVertical: 15,
    alignItems: 'center',
    flex: 1,
  },
  dayWiseButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  currentPeriodInfo: {
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    padding: 15,
    marginBottom: 15,
    alignItems: 'center',
  },
  currentPeriodText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 5,
  },
  currentPeriodTime: {
    fontSize: 14,
    color: '#666666',
    fontWeight: '500',
  },
});

export default TimeTableManagementScreen; 