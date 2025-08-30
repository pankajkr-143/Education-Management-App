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
import DatabaseService, { TimeTable } from '../services/DatabaseService';

interface TimeTableScreenProps {
  onBack: () => void;
}

const TimeTableScreen: React.FC<TimeTableScreenProps> = ({ onBack }) => {
  const [timeTableData, setTimeTableData] = useState<TimeTable[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

  useEffect(() => {
    loadTimeTable();
  }, []);

  const loadTimeTable = async () => {
    try {
      setLoading(true);
      const data = await DatabaseService.getTimeTable(user?.department, user?.year);
      setTimeTableData(data);
    } catch (error) {
      console.error('Error loading time table:', error);
    } finally {
      setLoading(false);
    }
  };

  const getTimeTableForDay = (day: string) => {
    return timeTableData.filter(item => item.day === day);
  };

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
        <Text style={styles.headerTitle}>TIME TABLE</Text>
      </View>

      {/* Main Content */}
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {loading ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Loading time table...</Text>
          </View>
        ) : timeTableData.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No time table data available</Text>
          </View>
        ) : (
          days.map((day) => {
            const daySchedule = getTimeTableForDay(day);
            return (
              <View key={day} style={styles.dayContainer}>
                <Text style={styles.dayTitle}>{day}</Text>
                
                {daySchedule.length === 0 ? (
                  <Text style={styles.noClassesText}>No classes scheduled</Text>
                ) : (
                  daySchedule.map((item, index) => (
                    <View key={index} style={styles.timeSlot}>
                      <View style={styles.timeHeader}>
                        <Text style={styles.timeText}>{item.timeSlot}</Text>
                        <Text style={styles.periodText}>{item.period} Period</Text>
                      </View>
                      
                      <View style={styles.subjectCard}>
                        <Text style={styles.subjectName}>{item.subject}</Text>
                        <Text style={styles.teacherName}>{item.teacher}</Text>
                        <Text style={styles.roomText}>{item.room}</Text>
                      </View>
                    </View>
                  ))
                )}
              </View>
            );
          })
        )}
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
  dayContainer: {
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
  dayTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#d32f2f',
    marginBottom: 15,
    textAlign: 'center',
  },
  timeSlot: {
    marginBottom: 12,
  },
  timeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  timeText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666666',
  },
  periodText: {
    fontSize: 12,
    color: '#999999',
  },
  subjectCard: {
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#d32f2f',
  },
  subjectName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 4,
  },
  teacherName: {
    fontSize: 14,
    color: '#666666',
    marginBottom: 2,
  },
  roomText: {
    fontSize: 12,
    color: '#999999',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  loadingText: {
    fontSize: 16,
    color: '#666666',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 16,
    color: '#666666',
  },
  noClassesText: {
    fontSize: 14,
    color: '#999999',
    textAlign: 'center',
    fontStyle: 'italic',
  },
});

export default TimeTableScreen; 