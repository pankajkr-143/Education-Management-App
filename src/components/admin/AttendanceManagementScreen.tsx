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
  Modal,
  TextInput,
} from 'react-native';
import DatabaseService, { User, Attendance } from '../../services/DatabaseService';

interface AttendanceManagementScreenProps {
  onBack: () => void;
}

const AttendanceManagementScreen = ({ onBack }: AttendanceManagementScreenProps) => {
  const [activeTab, setActiveTab] = useState<'mark' | 'view'>('mark');
  const [students, setStudents] = useState<User[]>([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [attendanceData, setAttendanceData] = useState<{[key: number]: 'present' | 'absent' | 'halfday' | 'holiday'}>({});
  const [allAttendance, setAllAttendance] = useState<Attendance[]>([]);
  const [editingAttendance, setEditingAttendance] = useState<Attendance | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showFilterDatePicker, setShowFilterDatePicker] = useState(false);
  const [filterDate, setFilterDate] = useState(new Date().toISOString().split('T')[0]);
  const [filteredAttendance, setFilteredAttendance] = useState<Attendance[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<User | null>(null);
  const [showStudentPicker, setShowStudentPicker] = useState(false);

  useEffect(() => {
    loadStudents();
    loadAllAttendance();
  }, []);

  useEffect(() => {
    loadAttendanceForDate();
  }, [selectedDate]);

  const loadStudents = async () => {
    try {
      const allUsers = await DatabaseService.getAllUsers();
      const studentUsers = allUsers.filter(user => user.role === 'student');
      setStudents(studentUsers);
    } catch (error) {
      console.error('Error loading students:', error);
    }
  };

  const loadAllAttendance = async () => {
    try {
      const attendanceData = await DatabaseService.getAllAttendance();
      setAllAttendance(attendanceData);
      filterAttendanceByDate(attendanceData, filterDate);
    } catch (error) {
      console.error('Error loading attendance:', error);
    }
  };

  const filterAttendanceByDate = (attendance: Attendance[], date: string) => {
    const filtered = attendance.filter(a => a.date === date);
    setFilteredAttendance(filtered);
  };

  const loadAttendanceForDate = async () => {
    try {
      const allAttendance = await DatabaseService.getAllAttendance();
      const dateAttendance = allAttendance.filter(a => a.date === selectedDate);
      
      // Pre-populate attendance data for the selected date
      const existingAttendance: {[key: number]: 'present' | 'absent' | 'halfday' | 'holiday'} = {};
      dateAttendance.forEach(att => {
        existingAttendance[att.userId] = att.status as 'present' | 'absent' | 'halfday' | 'holiday';
      });
      
      setAttendanceData(existingAttendance);
    } catch (error) {
      console.error('Error loading attendance for date:', error);
    }
  };

  const isHoliday = (date: string): boolean => {
    const dayOfWeek = new Date(date).getDay();
    // Saturday (6) and Sunday (0) are holidays
    return dayOfWeek === 0 || dayOfWeek === 6;
  };

  const markAttendance = (studentId: number, status: 'present' | 'absent' | 'halfday') => {
    // Check if the selected date is a holiday
    if (isHoliday(selectedDate)) {
      Alert.alert(
        'Holiday Date',
        'This date is a holiday (Saturday/Sunday). Attendance will be marked as holiday.',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Mark as Holiday',
            onPress: () => {
              setAttendanceData(prev => ({
                ...prev,
                [studentId]: 'holiday',
              }));
            },
          },
        ]
      );
      return;
    }

    setAttendanceData(prev => ({
      ...prev,
      [studentId]: status,
    }));
  };

  const handleEditAttendance = (attendance: Attendance) => {
    setEditingAttendance(attendance);
    setSelectedDate(attendance.date);
    setActiveTab('mark');
    
    // Pre-populate the attendance data for editing
    setAttendanceData({
      [attendance.userId]: attendance.status as 'present' | 'absent' | 'halfday',
    });
  };

  const handleCancelEdit = () => {
    setEditingAttendance(null);
    setAttendanceData({});
    setSelectedStudent(null);
    loadAttendanceForDate();
  };

  const handleMarkIndividualAttendance = (student: User) => {
    setSelectedStudent(student);
    setAttendanceData({});
    setEditingAttendance(null);
  };

  const saveIndividualAttendance = async () => {
    if (!selectedStudent || Object.keys(attendanceData).length === 0) {
      Alert.alert('Warning', 'Please select a student and mark attendance');
      return;
    }

    try {
      const status = Object.values(attendanceData)[0] as 'present' | 'absent' | 'halfday' | 'holiday';
      
      // Check if attendance already exists for this student and date
      const existingAttendance = allAttendance.find(
        a => a.userId === selectedStudent.id && a.date === selectedDate
      );

      if (existingAttendance) {
        // Update existing attendance
        await DatabaseService.updateAttendance(existingAttendance.id, { status });
        Alert.alert('Success', 'Attendance updated successfully');
      } else {
        // Create new attendance
        await DatabaseService.markAttendance({
          userId: selectedStudent.id,
          date: selectedDate,
          status,
        });
        Alert.alert('Success', 'Attendance marked successfully');
      }

      setSelectedStudent(null);
      setAttendanceData({});
      loadAllAttendance();
    } catch (error) {
      console.error('Save individual attendance error:', error);
      Alert.alert('Error', 'Failed to save attendance');
    }
  };

  const handleDeleteAttendance = (attendanceId: number, studentName: string) => {
    Alert.alert(
      'Delete Attendance',
      `Are you sure you want to delete attendance for "${studentName}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await DatabaseService.deleteAttendance(attendanceId);
              Alert.alert('Success', 'Attendance deleted successfully');
              loadAllAttendance();
            } catch (error) {
              Alert.alert('Error', 'Failed to delete attendance');
            }
          },
        },
      ]
    );
  };

  const handleDateChange = (newDate: string) => {
    setFilterDate(newDate);
    filterAttendanceByDate(allAttendance, newDate);
  };

  const renderDatePicker = () => (
    <Modal
      visible={showDatePicker}
      transparent={true}
      animationType="slide"
      onRequestClose={() => setShowDatePicker(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.datePickerContainer}>
          <Text style={styles.datePickerTitle}>Select Date</Text>
          
          {/* Quick date buttons */}
          <View style={styles.quickDateButtons}>
            <TouchableOpacity 
              style={styles.quickDateButton}
              onPress={() => {
                const today = new Date().toISOString().split('T')[0];
                setSelectedDate(today);
                setShowDatePicker(false);
              }}
            >
              <Text style={styles.quickDateButtonText}>Today</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.quickDateButton}
              onPress={() => {
                const yesterday = new Date();
                yesterday.setDate(yesterday.getDate() - 1);
                const yesterdayStr = yesterday.toISOString().split('T')[0];
                setSelectedDate(yesterdayStr);
                setShowDatePicker(false);
              }}
            >
              <Text style={styles.quickDateButtonText}>Yesterday</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.quickDateButton}
              onPress={() => {
                const lastWeek = new Date();
                lastWeek.setDate(lastWeek.getDate() - 7);
                const lastWeekStr = lastWeek.toISOString().split('T')[0];
                setSelectedDate(lastWeekStr);
                setShowDatePicker(false);
              }}
            >
              <Text style={styles.quickDateButtonText}>Last Week</Text>
            </TouchableOpacity>
          </View>

          {/* Manual date input */}
          <View style={styles.manualDateInput}>
            <Text style={styles.dateInputLabel}>Or enter date (YYYY-MM-DD):</Text>
            <TextInput
              style={styles.dateInput}
              value={selectedDate}
              onChangeText={setSelectedDate}
              placeholder="2024-01-15"
              keyboardType="default"
            />
            <TouchableOpacity 
              style={styles.applyDateButton}
              onPress={() => {
                setShowDatePicker(false);
              }}
            >
              <Text style={styles.applyDateButtonText}>Apply Date</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity 
            style={styles.cancelDateButton}
            onPress={() => setShowDatePicker(false)}
          >
            <Text style={styles.cancelDateButtonText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  const renderFilterDatePicker = () => (
    <Modal
      visible={showFilterDatePicker}
      transparent={true}
      animationType="slide"
      onRequestClose={() => setShowFilterDatePicker(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.datePickerContainer}>
          <Text style={styles.datePickerTitle}>Select Filter Date</Text>
          
          {/* Quick date buttons */}
          <View style={styles.quickDateButtons}>
            <TouchableOpacity 
              style={styles.quickDateButton}
              onPress={() => {
                const today = new Date().toISOString().split('T')[0];
                handleDateChange(today);
                setShowFilterDatePicker(false);
              }}
            >
              <Text style={styles.quickDateButtonText}>Today</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.quickDateButton}
              onPress={() => {
                const yesterday = new Date();
                yesterday.setDate(yesterday.getDate() - 1);
                const yesterdayStr = yesterday.toISOString().split('T')[0];
                handleDateChange(yesterdayStr);
                setShowFilterDatePicker(false);
              }}
            >
              <Text style={styles.quickDateButtonText}>Yesterday</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.quickDateButton}
              onPress={() => {
                const lastWeek = new Date();
                lastWeek.setDate(lastWeek.getDate() - 7);
                const lastWeekStr = lastWeek.toISOString().split('T')[0];
                handleDateChange(lastWeekStr);
                setShowFilterDatePicker(false);
              }}
            >
              <Text style={styles.quickDateButtonText}>Last Week</Text>
            </TouchableOpacity>
          </View>

          {/* Manual date input */}
          <View style={styles.manualDateInput}>
            <Text style={styles.dateInputLabel}>Or enter date (YYYY-MM-DD):</Text>
            <TextInput
              style={styles.dateInput}
              value={filterDate}
              onChangeText={setFilterDate}
              placeholder="2024-01-15"
              keyboardType="default"
            />
            <TouchableOpacity 
              style={styles.applyDateButton}
              onPress={() => {
                handleDateChange(filterDate);
                setShowFilterDatePicker(false);
              }}
            >
              <Text style={styles.applyDateButtonText}>Apply Date</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity 
            style={styles.cancelDateButton}
            onPress={() => setShowFilterDatePicker(false)}
          >
            <Text style={styles.cancelDateButtonText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  const saveAttendance = async () => {
    try {
      if (Object.keys(attendanceData).length === 0) {
        Alert.alert('Warning', 'Please mark attendance for at least one student');
        return;
      }

      console.log('Saving attendance for date:', selectedDate);
      console.log('Attendance data:', attendanceData);

      if (editingAttendance) {
        // Update existing attendance
        await DatabaseService.updateAttendance(editingAttendance.id, {
          status: Object.values(attendanceData)[0] as 'present' | 'absent' | 'halfday',
        });
        Alert.alert('Success', 'Attendance updated successfully');
        setEditingAttendance(null);
      } else {
        // Save new attendance
        const attendanceEntries = Object.entries(attendanceData).map(([studentId, status]) => ({
          userId: parseInt(studentId),
          date: selectedDate,
          status: status as 'present' | 'absent' | 'halfday' | 'holiday',
        }));

        console.log('Attendance entries to save:', attendanceEntries);

        for (const entry of attendanceEntries) {
          console.log('Saving entry:', entry);
          await DatabaseService.markAttendance(entry);
        }
        Alert.alert('Success', 'Attendance saved successfully');
      }

      setAttendanceData({});
      loadAllAttendance();
    } catch (error) {
      console.error('Save attendance error:', error);
      Alert.alert('Error', 'Failed to save attendance');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'present':
        return '#4caf50';
      case 'absent':
        return '#d32f2f';
      case 'halfday':
        return '#2196f3';
      case 'holiday':
        return '#ff9800';
      default:
        return '#666666';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'present':
        return 'Present';
      case 'absent':
        return 'Absent';
      case 'halfday':
        return 'Half Day';
      case 'holiday':
        return 'Holiday';
      default:
        return 'Not Marked';
    }
  };

  const renderStudentItem = ({ item }: { item: User }) => (
    <View style={styles.studentCard}>
      <View style={styles.studentInfo}>
        <Text style={styles.studentName}>{item.fullName}</Text>
        <Text style={styles.studentDetails}>Roll No: {item.enrollmentNo}</Text>
        <Text style={styles.studentDetails}>Branch: {item.department}</Text>
      </View>
      <View style={styles.attendanceButtons}>
        <TouchableOpacity
          style={[
            styles.statusButton,
            { backgroundColor: attendanceData[item.id] === 'present' ? '#4caf50' : '#f0f0f0' }
          ]}
          onPress={() => markAttendance(item.id, 'present')}
        >
          <Text style={[
            styles.statusButtonText,
            { color: attendanceData[item.id] === 'present' ? '#ffffff' : '#333333' }
          ]}>
            Present
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.statusButton,
            { backgroundColor: attendanceData[item.id] === 'halfday' ? '#2196f3' : '#f0f0f0' }
          ]}
          onPress={() => markAttendance(item.id, 'halfday')}
        >
          <Text style={[
            styles.statusButtonText,
            { color: attendanceData[item.id] === 'halfday' ? '#ffffff' : '#333333' }
          ]}>
            Half Day
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.statusButton,
            { backgroundColor: attendanceData[item.id] === 'absent' ? '#d32f2f' : '#f0f0f0' }
          ]}
          onPress={() => markAttendance(item.id, 'absent')}
        >
          <Text style={[
            styles.statusButtonText,
            { color: attendanceData[item.id] === 'absent' ? '#ffffff' : '#333333' }
          ]}>
            Absent
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderAttendanceItem = ({ item }: { item: Attendance }) => {
    const student = students.find(s => s.id === item.userId);
    return (
      <View style={styles.attendanceCard}>
        <View style={styles.attendanceInfo}>
          <Text style={styles.attendanceStudentName}>
            {student?.fullName || 'Unknown Student'}
          </Text>
          <Text style={styles.attendanceDetails}>
            Roll No: {student?.enrollmentNo || 'N/A'}
          </Text>
          <Text style={styles.attendanceDetails}>
            Date: {new Date(item.date).toLocaleDateString()}
          </Text>
        </View>
        <View style={styles.attendanceActions}>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
            <Text style={styles.statusBadgeText}>{getStatusText(item.status)}</Text>
          </View>
          <View style={styles.actionButtons}>
            <TouchableOpacity 
              style={styles.actionButton}
              onPress={() => handleEditAttendance(item)}
            >
              <Text style={styles.actionButtonText}>Edit</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.actionButton, styles.deleteButton]}
              onPress={() => handleDeleteAttendance(item.id, student?.fullName || 'Unknown Student')}
            >
              <Text style={[styles.actionButtonText, styles.deleteButtonText]}>Delete</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  const getAttendanceSummary = () => {
    // Exclude holidays from the count
    const nonHolidayData = Object.entries(attendanceData).filter(([_, status]) => status !== 'holiday');
    const markedCount = nonHolidayData.length;
    const presentCount = nonHolidayData.filter(([_, status]) => status === 'present').length;
    const absentCount = nonHolidayData.filter(([_, status]) => status === 'absent').length;
    const halfDayCount = nonHolidayData.filter(([_, status]) => status === 'halfday').length;
    const holidayCount = Object.values(attendanceData).filter(status => status === 'holiday').length;

    return {
      marked: markedCount,
      present: presentCount,
      absent: absentCount,
      halfDay: halfDayCount,
      holiday: holidayCount,
    };
  };

  const summary = getAttendanceSummary();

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
        <Text style={styles.headerTitle}>Attendance Management</Text>
        <View style={styles.headerRight} />
      </View>

      {/* Tabs */}
      <View style={styles.tabsContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'mark' && styles.activeTab]}
          onPress={() => setActiveTab('mark')}
        >
          <Text style={[styles.tabText, activeTab === 'mark' && styles.activeTabText]}>
            Mark Attendance
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'view' && styles.activeTab]}
          onPress={() => setActiveTab('view')}
        >
          <Text style={[styles.tabText, activeTab === 'view' && styles.activeTabText]}>
            View Attendance
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView 
        style={styles.content} 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {activeTab === 'mark' && (
          <View>
            {/* Date Selection */}
            <View style={styles.dateContainer}>
              <Text style={styles.dateLabel}>Select Date:</Text>
              <Text style={styles.selectedDate}>{selectedDate}</Text>
              <View style={styles.dateButtons}>
                <TouchableOpacity 
                  style={styles.dateButton}
                  onPress={() => {
                    const today = new Date().toISOString().split('T')[0];
                    setSelectedDate(today);
                  }}
                >
                  <Text style={styles.dateButtonText}>Today</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={styles.dateButton}
                  onPress={() => {
                    const yesterday = new Date();
                    yesterday.setDate(yesterday.getDate() - 1);
                    const yesterdayStr = yesterday.toISOString().split('T')[0];
                    setSelectedDate(yesterdayStr);
                  }}
                >
                  <Text style={styles.dateButtonText}>Yesterday</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={styles.dateButton}
                  onPress={() => setShowDatePicker(true)}
                >
                  <Text style={styles.dateButtonText}>Custom Date</Text>
                </TouchableOpacity>
              </View>
              {editingAttendance && (
                <TouchableOpacity 
                  style={styles.dateButton}
                  onPress={handleCancelEdit}
                >
                  <Text style={styles.dateButtonText}>Cancel Edit</Text>
                </TouchableOpacity>
              )}
            </View>

            {/* Attendance Summary */}
            <View style={styles.summaryContainer}>
              <Text style={styles.summaryTitle}>Attendance Summary</Text>
              <View style={styles.summaryGrid}>
                <View style={styles.summaryItem}>
                  <Text style={styles.summaryValue}>{summary.marked}</Text>
                  <Text style={styles.summaryLabel}>Marked</Text>
                </View>
                <View style={styles.summaryItem}>
                  <Text style={[styles.summaryValue, { color: '#4caf50' }]}>{summary.present}</Text>
                  <Text style={styles.summaryLabel}>Present</Text>
                </View>
                <View style={styles.summaryItem}>
                  <Text style={[styles.summaryValue, { color: '#2196f3' }]}>{summary.halfDay}</Text>
                  <Text style={styles.summaryLabel}>Half Day</Text>
                </View>
                <View style={styles.summaryItem}>
                  <Text style={[styles.summaryValue, { color: '#d32f2f' }]}>{summary.absent}</Text>
                  <Text style={styles.summaryLabel}>Absent</Text>
                </View>
                {summary.holiday > 0 && (
                  <View style={styles.summaryItem}>
                    <Text style={[styles.summaryValue, { color: '#ff9800' }]}>{summary.holiday}</Text>
                    <Text style={styles.summaryLabel}>Holiday</Text>
                  </View>
                )}
              </View>
            </View>

            {/* Individual Attendance Section */}
            <View style={styles.individualSection}>
              <Text style={styles.sectionTitle}>Mark Individual Attendance</Text>
              <Text style={styles.sectionSubtitle}>
                Mark attendance for a specific student on any date
              </Text>
              
              {selectedStudent ? (
                <View style={styles.selectedStudentCard}>
                  <Text style={styles.selectedStudentName}>{selectedStudent.fullName}</Text>
                  <Text style={styles.selectedStudentDetails}>
                    Roll No: {selectedStudent.enrollmentNo} • {selectedStudent.department}
                  </Text>
                  
                  <View style={styles.individualAttendanceButtons}>
                    <TouchableOpacity
                      style={[
                        styles.statusButton,
                        { backgroundColor: attendanceData[selectedStudent.id] === 'present' ? '#4caf50' : '#f0f0f0' }
                      ]}
                      onPress={() => markAttendance(selectedStudent.id, 'present')}
                    >
                      <Text style={[
                        styles.statusButtonText,
                        { color: attendanceData[selectedStudent.id] === 'present' ? '#ffffff' : '#333333' }
                      ]}>
                        Present
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[
                        styles.statusButton,
                        { backgroundColor: attendanceData[selectedStudent.id] === 'halfday' ? '#2196f3' : '#f0f0f0' }
                      ]}
                      onPress={() => markAttendance(selectedStudent.id, 'halfday')}
                    >
                      <Text style={[
                        styles.statusButtonText,
                        { color: attendanceData[selectedStudent.id] === 'halfday' ? '#ffffff' : '#333333' }
                      ]}>
                        Half Day
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[
                        styles.statusButton,
                        { backgroundColor: attendanceData[selectedStudent.id] === 'absent' ? '#d32f2f' : '#f0f0f0' }
                      ]}
                      onPress={() => markAttendance(selectedStudent.id, 'absent')}
                    >
                      <Text style={[
                        styles.statusButtonText,
                        { color: attendanceData[selectedStudent.id] === 'absent' ? '#ffffff' : '#333333' }
                      ]}>
                        Absent
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[
                        styles.statusButton,
                        { backgroundColor: attendanceData[selectedStudent.id] === 'holiday' ? '#ff9800' : '#f0f0f0' }
                      ]}
                      onPress={() => {
                        setAttendanceData(prev => ({
                          ...prev,
                          [selectedStudent.id]: 'holiday',
                        }));
                      }}
                    >
                      <Text style={[
                        styles.statusButtonText,
                        { color: attendanceData[selectedStudent.id] === 'holiday' ? '#ffffff' : '#333333' }
                      ]}>
                        Holiday
                      </Text>
                    </TouchableOpacity>
                  </View>
                  
                  <View style={styles.individualActions}>
                    <TouchableOpacity
                      style={styles.saveIndividualButton}
                      onPress={saveIndividualAttendance}
                    >
                      <Text style={styles.saveIndividualButtonText}>Save Attendance</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.cancelIndividualButton}
                      onPress={() => {
                        setSelectedStudent(null);
                        setAttendanceData({});
                      }}
                    >
                      <Text style={styles.cancelIndividualButtonText}>Cancel</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ) : (
                <TouchableOpacity
                  style={styles.selectStudentButton}
                  onPress={() => setShowStudentPicker(true)}
                >
                  <Text style={styles.selectStudentButtonText}>Select Student</Text>
                </TouchableOpacity>
              )}
            </View>

            {/* Students List */}
            <View style={styles.studentsSection}>
              <Text style={styles.sectionTitle}>Mark Attendance for All Students</Text>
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
                  scrollEnabled={false}
                />
              )}
            </View>

            {/* Save Button */}
            {summary.marked > 0 && (
              <View style={styles.saveButtonContainer}>
                <TouchableOpacity style={styles.saveButton} onPress={saveAttendance}>
                  <Text style={styles.saveButtonText}>
                    {editingAttendance ? 'Update Attendance' : 'Save Attendance'}
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}

        {activeTab === 'view' && (
          <View style={styles.viewContainer}>
            {/* Date Filter */}
            <View style={styles.dateFilterContainer}>
              <Text style={styles.dateFilterLabel}>Filter by Date:</Text>
              <View style={styles.dateFilterRow}>
                <Text style={styles.selectedFilterDate}>{filterDate}</Text>
                <TouchableOpacity 
                  style={styles.dateFilterButton}
                  onPress={() => setShowFilterDatePicker(true)}
                >
                  <Text style={styles.dateFilterButtonText}>📅 Select Date</Text>
                </TouchableOpacity>
              </View>
            </View>

            <Text style={styles.sectionTitle}>
              Attendance Records for {new Date(filterDate).toLocaleDateString()}
            </Text>
            {filteredAttendance.length === 0 ? (
              <View style={styles.emptyState}>
                <Text style={styles.emptyStateText}>
                  No attendance records found for {new Date(filterDate).toLocaleDateString()}
                </Text>
              </View>
            ) : (
              <FlatList
                data={filteredAttendance}
                renderItem={renderAttendanceItem}
                keyExtractor={(item) => item.id.toString()}
                showsVerticalScrollIndicator={false}
                scrollEnabled={false}
              />
            )}
          </View>
        )}
      </ScrollView>
      
      {/* Date Picker Modal */}
      {renderDatePicker()}

      {/* Filter Date Picker Modal */}
      {renderFilterDatePicker()}

      {/* Student Picker Modal */}
      <Modal
        visible={showStudentPicker}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowStudentPicker(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.datePickerContainer}>
            <Text style={styles.datePickerTitle}>Select Student</Text>
            
            <ScrollView style={{ maxHeight: 300 }}>
              {students.map((student) => (
                <TouchableOpacity
                  key={student.id}
                  style={styles.studentPickerItem}
                  onPress={() => {
                    setSelectedStudent(student);
                    setShowStudentPicker(false);
                  }}
                >
                  <Text style={styles.studentPickerName}>{student.fullName}</Text>
                  <Text style={styles.studentPickerDetails}>
                    {student.enrollmentNo} • {student.department}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            
            <TouchableOpacity
              style={styles.cancelDateButton}
              onPress={() => setShowStudentPicker(false)}
            >
              <Text style={styles.cancelDateButtonText}>Cancel</Text>
            </TouchableOpacity>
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
  dateContainer: {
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
  dateLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333333',
    marginBottom: 5,
  },
  selectedDate: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#d32f2f',
  },
  summaryContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 15,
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
  summaryTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 15,
  },
  summaryGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  summaryItem: {
    alignItems: 'center',
    flex: 1,
  },
  summaryValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333333',
  },
  summaryLabel: {
    fontSize: 12,
    color: '#666666',
    marginTop: 5,
  },
  studentsSection: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 15,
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
  attendanceButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statusButton: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 6,
    alignItems: 'center',
    marginHorizontal: 2,
  },
  statusButtonText: {
    fontSize: 12,
    fontWeight: '600',
  },
  saveButton: {
    backgroundColor: '#d32f2f',
    borderRadius: 8,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 20,
  },
  saveButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  viewContainer: {
    flex: 1,
  },
  attendanceCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 15,
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  attendanceInfo: {
    flex: 1,
  },
  attendanceStudentName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 5,
  },
  attendanceDetails: {
    fontSize: 14,
    color: '#666666',
    marginBottom: 2,
  },
  attendanceStatus: {
    marginLeft: 10,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusBadgeText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '600',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyStateText: {
    fontSize: 16,
    color: '#666666',
  },
  dateButton: {
    backgroundColor: '#d32f2f',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
    marginTop: 8,
  },
  dateButtonText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '500',
  },
  attendanceActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    backgroundColor: '#2196f3',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
  },
  actionButtonText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '500',
  },
  deleteButton: {
    backgroundColor: '#d32f2f',
  },
  deleteButtonText: {
    color: '#ffffff',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  datePickerContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 20,
    margin: 20,
    width: '90%',
    maxWidth: 400,
  },
  datePickerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
    color: '#333333',
  },
  quickDateButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 20,
  },
  quickDateButton: {
    backgroundColor: '#d32f2f',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
  },
  quickDateButtonText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '500',
  },
  manualDateInput: {
    marginBottom: 20,
  },
  dateInputLabel: {
    fontSize: 14,
    color: '#666666',
    marginBottom: 8,
  },
  dateInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 6,
    padding: 10,
    fontSize: 16,
    marginBottom: 10,
  },
  applyDateButton: {
    backgroundColor: '#4caf50',
    paddingVertical: 10,
    borderRadius: 6,
    alignItems: 'center',
  },
  applyDateButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '500',
  },
  cancelDateButton: {
    backgroundColor: '#666666',
    paddingVertical: 10,
    borderRadius: 6,
    alignItems: 'center',
  },
  cancelDateButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '500',
  },
  dateFilterContainer: {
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
  dateFilterLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333333',
    marginBottom: 10,
  },
  dateFilterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  selectedFilterDate: {
    fontSize: 16,
    color: '#666666',
    fontWeight: '500',
  },
  dateFilterButton: {
    backgroundColor: '#d32f2f',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 6,
  },
  dateFilterButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '500',
  },
  individualSection: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 15,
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
  sectionSubtitle: {
    fontSize: 12,
    color: '#666666',
    marginBottom: 15,
  },
  selectedStudentCard: {
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 15,
    marginBottom: 15,
  },
  selectedStudentName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 5,
  },
  selectedStudentDetails: {
    fontSize: 14,
    color: '#666666',
    marginBottom: 15,
  },
  individualAttendanceButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 15,
  },
  individualActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  saveIndividualButton: {
    flex: 1,
    backgroundColor: '#4caf50',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  saveIndividualButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
  },
  cancelIndividualButton: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelIndividualButtonText: {
    color: '#666666',
    fontSize: 14,
    fontWeight: '600',
  },
  selectStudentButton: {
    backgroundColor: '#2196f3',
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  selectStudentButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  studentPickerItem: {
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 15,
    marginBottom: 8,
  },
  studentPickerName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 5,
  },
  studentPickerDetails: {
    fontSize: 14,
    color: '#666666',
  },
  dateButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  scrollContent: {
    paddingBottom: 100, // Add extra padding to avoid navigation buttons
  },
  saveButtonContainer: {
    marginTop: 20,
    marginBottom: 20,
    paddingHorizontal: 15,
  },
});

export default AttendanceManagementScreen; 