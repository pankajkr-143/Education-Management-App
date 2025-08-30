import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import DatabaseService, { Attendance } from '../services/DatabaseService';

interface AttendanceScreenProps {
  onBack: () => void;
}

interface DayAttendance {
  day: number;
  status: 'present' | 'absent' | 'halfday' | 'holiday';
  isFutureDate?: boolean;
}

const AttendanceScreen: React.FC<AttendanceScreenProps> = ({ onBack }) => {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [attendanceData, setAttendanceData] = useState<DayAttendance[]>([]);
  const [monthlyStats, setMonthlyStats] = useState({
    present: 0,
    absent: 0,
    halfday: 0,
    holiday: 0,
    total: 0,
  });
  const [semesterStats, setSemesterStats] = useState({
    present: 0,
    absent: 0,
    halfday: 0,
    holiday: 0,
    total: 0,
    percentage: 0,
  });
  const [activeSemester, setActiveSemester] = useState<any>(null);
  const { user } = useAuth();

  const daysOfWeek = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  
  // Generate attendance data for the current month
  useEffect(() => {
    generateAttendanceData();
    loadSemesterAttendance();
  }, [currentMonth, user]);

  const generateAttendanceData = async () => {
    if (!user) return;
    
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstDay = new Date(year, month, 1).getDay();
    
    const data: DayAttendance[] = [];
    
    // Add previous month days
    const prevMonthDays = firstDay === 0 ? 6 : firstDay - 1;
    for (let i = 0; i < prevMonthDays; i++) {
      data.push({ day: 0, status: 'absent' }); // Grey days
    }
    
    try {
      // Get real attendance data for the current user
      const userAttendance = await DatabaseService.getAttendanceByUserId(user.id);
      
      // Add current month days
      for (let day = 1; day <= daysInMonth; day++) {
        const date = new Date(year, month, day);
        const dayOfWeek = date.getDay();
        const dateString = date.toISOString().split('T')[0]; // YYYY-MM-DD format
        const today = new Date();
        const isFutureDate = date > today;
        
        let status: DayAttendance['status'] = 'present';
        
        // Check if it's a future date
        if (isFutureDate) {
          // For future dates, don't show any status (will be handled in getDayStyle)
          status = 'holiday'; // This will be overridden in getDayStyle for future dates
        } else {
          // Saturday and Sunday are holidays
          if (dayOfWeek === 0 || dayOfWeek === 6) {
            status = 'holiday';
          } else {
            // Check if we have real attendance data for this date
            const attendanceRecord = userAttendance.find(a => a.date === dateString);
            if (attendanceRecord) {
              status = attendanceRecord.status;
            } else {
              // If no attendance record exists, show as absent
              status = 'absent';
            }
          }
        }
        
        data.push({ day, status, isFutureDate });
      }
      
      // Add next month days to complete the grid
      const remainingDays = 42 - data.length; // 6 rows * 7 days
      for (let i = 0; i < remainingDays; i++) {
        data.push({ day: 0, status: 'absent' }); // Grey days
      }
      
      setAttendanceData(data);
      calculateStats(data);
    } catch (error) {
      console.error('Error loading attendance data:', error);
      // Fallback to empty data if there's an error
      setAttendanceData(data);
      calculateStats(data);
    }
  };

  const loadSemesterAttendance = async () => {
    if (!user) return;
    
    try {
      // Get semester period based on student's semester
      const studentSemesterPeriod = await DatabaseService.getSemesterPeriodBySemester(user.semester);
      if (!studentSemesterPeriod) {
        setSemesterStats({
          present: 0,
          absent: 0,
          halfday: 0,
          holiday: 0,
          total: 0,
          percentage: 0,
        });
        setActiveSemester(null);
        return;
      }

      setActiveSemester(studentSemesterPeriod);
      const semesterAttendance = await DatabaseService.getAttendanceByUserIdInSemester(user.id, studentSemesterPeriod);
      
      const stats = {
        present: 0,
        absent: 0,
        halfday: 0,
        holiday: 0,
        total: 0,
        percentage: 0,
      };

      semesterAttendance.forEach(attendance => {
        stats.total++;
        switch (attendance.status) {
          case 'present':
            stats.present++;
            break;
          case 'absent':
            stats.absent++;
            break;
          case 'halfday':
            stats.halfday++;
            break;
          case 'holiday':
            stats.holiday++;
            break;
        }
      });

      stats.percentage = stats.total > 0 ? Math.round((stats.present / stats.total) * 100) : 0;
      setSemesterStats(stats);
    } catch (error) {
      console.error('Error loading semester attendance:', error);
    }
  };

  const calculateStats = (data: DayAttendance[]) => {
    const stats = {
      present: 0,
      absent: 0,
      halfday: 0,
      holiday: 0,
      total: 0,
    };
    
    data.forEach(item => {
      if (item.day > 0 && !item.isFutureDate) { // Only count current month days that are not future dates
        stats.total++;
        switch (item.status) {
          case 'present':
            stats.present++;
            break;
          case 'absent':
            stats.absent++;
            break;
          case 'halfday':
            stats.halfday++;
            break;
          case 'holiday':
            stats.holiday++;
            break;
        }
      }
    });
    
    setMonthlyStats(stats);
  };

  const getDayStyle = (day: DayAttendance) => {
    if (day.day === 0) {
      return styles.otherMonthDay; // Grey for other months
    }
    
    // Check if it's a future date
    if (day.isFutureDate) {
      return styles.futureDay; // Special style for future dates
    }
    
    switch (day.status) {
      case 'present':
        return styles.presentDay;
      case 'absent':
        return styles.absentDay;
      case 'halfday':
        return styles.halfdayDay;
      case 'holiday':
        return styles.holidayDay;
      default:
        return styles.otherMonthDay;
    }
  };

  const formatMonthYear = (date: Date) => {
    return date.toLocaleDateString('en-US', { 
      month: 'long', 
      year: 'numeric' 
    });
  };

  const navigateMonth = async (direction: 'prev' | 'next') => {
    const newDate = new Date(currentMonth);
    if (direction === 'prev') {
      newDate.setMonth(newDate.getMonth() - 1);
    } else {
      newDate.setMonth(newDate.getMonth() + 1);
    }
    setCurrentMonth(newDate);
  };

  const calculateAttendancePercentage = (present: number, total: number) => {
    if (total === 0) return 0;
    return Math.round((present / total) * 100);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#d32f2f" />
      
      {/* Top Spacing for Camera */}
      <View style={styles.topSpacing} />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <Text style={styles.backButtonText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>STUDENT ATTENDANCE</Text>
      </View>

      {/* Main Content Card */}
      <View style={styles.mainCard}>
        {/* Calendar Section */}
        <View style={styles.calendarSection}>
          {/* Month Navigation */}
          <View style={styles.monthNavigation}>
            <TouchableOpacity onPress={() => navigateMonth('prev')}>
              <Text style={styles.navArrow}>‹</Text>
            </TouchableOpacity>
            <Text style={styles.monthYear}>{formatMonthYear(currentMonth)}</Text>
            <TouchableOpacity onPress={() => navigateMonth('next')}>
              <Text style={styles.navArrow}>›</Text>
            </TouchableOpacity>
          </View>

          {/* Days of Week */}
          <View style={styles.daysHeader}>
            {daysOfWeek.map((day) => (
              <Text key={day} style={styles.dayHeader}>{day}</Text>
            ))}
          </View>

          {/* Calendar Grid */}
          <View style={styles.calendarGrid}>
            {attendanceData.map((day, index) => (
              <View key={index} style={styles.dayContainer}>
                <Text style={[styles.dayText, getDayStyle(day)]}>
                  {day.day > 0 ? day.day : ''}
                </Text>
              </View>
            ))}
          </View>

          {/* Legend */}
          <View style={styles.legend}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, styles.presentDot]} />
              <Text style={styles.legendText}>Present</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, styles.absentDot]} />
              <Text style={styles.legendText}>Absent</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, styles.halfdayDot]} />
              <Text style={styles.legendText}>Halfday</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, styles.holidayDot]} />
              <Text style={styles.legendText}>Holiday</Text>
            </View>
          </View>
        </View>

        {/* Attendance Summary */}
        <View style={styles.summarySection}>
          <View style={styles.summaryHeader}>
            <Text style={styles.summaryTitle}>Attendance Summary</Text>
          </View>
          
          <View style={styles.summaryContent}>
            {/* This Month */}
            <View style={styles.summaryColumn}>
              <Text style={styles.summarySubtitle}>This month</Text>
              <View style={styles.summaryBadges}>
                <View style={styles.summaryBadge}>
                  <Text style={styles.badgeText}>P-{monthlyStats.present}</Text>
                </View>
                <View style={[styles.summaryBadge, styles.absentBadge]}>
                  <Text style={styles.badgeText}>A-{monthlyStats.absent}</Text>
                </View>
              </View>
              <View style={styles.progressCircle}>
                <Text style={styles.progressText}>
                  {calculateAttendancePercentage(monthlyStats.present, monthlyStats.total)}%
                </Text>
              </View>
            </View>

            {/* Semester Attendance */}
            <View style={styles.summaryColumn}>
              <Text style={styles.summarySubtitle}>
                {activeSemester ? activeSemester.name : 'Semester'}
              </Text>
              {activeSemester ? (
                <>
                  <View style={styles.summaryBadges}>
                    <View style={styles.summaryBadge}>
                      <Text style={styles.badgeText}>P-{semesterStats.present}</Text>
                    </View>
                    <View style={[styles.summaryBadge, styles.absentBadge]}>
                      <Text style={styles.badgeText}>A-{semesterStats.absent}</Text>
                    </View>
                  </View>
                  <View style={styles.progressCircle}>
                    <Text style={styles.progressText}>
                      {semesterStats.percentage}%
                    </Text>
                  </View>
                </>
              ) : (
                <Text style={styles.noSemesterText}>No active semester period</Text>
              )}
            </View>
          </View>
        </View>
      </View>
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
  mainCard: {
    backgroundColor: '#ffffff',
    margin: 10,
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
  calendarSection: {
    marginBottom: 20,
  },
  monthNavigation: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  navArrow: {
    fontSize: 24,
    color: '#d32f2f',
    fontWeight: 'bold',
  },
  monthYear: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333333',
  },
  daysHeader: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  dayHeader: {
    flex: 1,
    textAlign: 'center',
    fontSize: 14,
    fontWeight: '600',
    color: '#666666',
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 20,
  },
  dayContainer: {
    width: '14.28%',
    alignItems: 'center',
    paddingVertical: 8,
  },
  dayText: {
    fontSize: 16,
    fontWeight: '500',
  },
  presentDay: {
    backgroundColor: '#4caf50',
    color: '#ffffff',
    borderRadius: 20,
    width: 30,
    height: 30,
    textAlign: 'center',
    lineHeight: 30,
  },
  absentDay: {
    backgroundColor: '#d32f2f',
    color: '#ffffff',
    borderRadius: 20,
    width: 30,
    height: 30,
    textAlign: 'center',
    lineHeight: 30,
  },
  halfdayDay: {
    backgroundColor: '#2196f3',
    color: '#ffffff',
    borderRadius: 20,
    width: 30,
    height: 30,
    textAlign: 'center',
    lineHeight: 30,
  },
  holidayDay: {
    backgroundColor: '#ffd700',
    color: '#ffffff',
    borderRadius: 20,
    width: 30,
    height: 30,
    textAlign: 'center',
    lineHeight: 30,
  },
  otherMonthDay: {
    backgroundColor: '#cccccc',
    color: '#ffffff',
    borderRadius: 20,
    width: 30,
    height: 30,
    textAlign: 'center',
    lineHeight: 30,
  },
  futureDay: {
    backgroundColor: 'transparent',
    color: '#333333',
    borderRadius: 20,
    width: 30,
    height: 30,
    textAlign: 'center',
    lineHeight: 30,
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    flexWrap: 'wrap',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 15,
    marginBottom: 5,
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 5,
  },
  presentDot: {
    backgroundColor: '#4caf50',
  },
  absentDot: {
    backgroundColor: '#d32f2f',
  },
  halfdayDot: {
    backgroundColor: '#2196f3',
  },
  holidayDot: {
    backgroundColor: '#ffd700',
  },
  legendText: {
    fontSize: 12,
    color: '#666666',
  },
  summarySection: {
    backgroundColor: '#e3f2fd',
    borderRadius: 8,
    padding: 15,
  },
  summaryHeader: {
    marginBottom: 15,
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1976d2',
  },
  summaryContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  summaryColumn: {
    flex: 1,
    alignItems: 'center',
  },
  summarySubtitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333333',
    marginBottom: 10,
  },
  summaryBadges: {
    flexDirection: 'row',
    marginBottom: 15,
  },
  summaryBadge: {
    backgroundColor: '#4caf50',
    borderRadius: 15,
    paddingHorizontal: 10,
    paddingVertical: 5,
    marginHorizontal: 5,
  },
  absentBadge: {
    backgroundColor: '#d32f2f',
  },
  badgeText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  progressCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#d32f2f',
    justifyContent: 'center',
    alignItems: 'center',
  },
  progressText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  noSemesterText: {
    color: '#666666',
    fontSize: 12,
    fontStyle: 'italic',
    textAlign: 'center',
  },
});

export default AttendanceScreen; 