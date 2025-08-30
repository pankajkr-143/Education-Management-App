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
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import AppLogo from './common/AppLogo';
import DatabaseService from '../services/DatabaseService';
import AddStudentScreen from './admin/AddStudentScreen';
import BulkImportScreen from './admin/BulkImportScreen';
import NoticeManagementScreen from './admin/NoticeManagementScreen';
import AttendanceManagementScreen from './admin/AttendanceManagementScreen';
import TimeTableManagementScreen from './admin/TimeTableManagementScreen';
import TaskManagementScreen from './admin/TaskManagementScreen';
import FeeManagementScreen from './admin/FeeManagementScreen';
import ViewStudentsScreen from './admin/ViewStudentsScreen';
import EditStudentsScreen from './admin/EditStudentsScreen';
import SemesterManagementScreen from './admin/SemesterManagementScreen';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('Dashboard');
  const [showAddStudent, setShowAddStudent] = useState(false);
  const [showBulkImport, setShowBulkImport] = useState(false);
  const [showNoticeManagement, setShowNoticeManagement] = useState(false);
  const [showAttendanceManagement, setShowAttendanceManagement] = useState(false);
  const [showTimeTableManagement, setShowTimeTableManagement] = useState(false);
  const [showTaskManagement, setShowTaskManagement] = useState(false);
  const [showFeeManagement, setShowFeeManagement] = useState(false);
  const [showViewStudents, setShowViewStudents] = useState(false);
  const [showEditStudents, setShowEditStudents] = useState(false);
  const [showSemesterManagement, setShowSemesterManagement] = useState(false);
  const [dashboardStats, setDashboardStats] = useState({
    totalStudents: 0,
    todayAttendance: 0,
    activeNotices: 0,
    pendingFees: 0,
  });
  const { user, logout, clearAllData } = useAuth();

  const tabs = ['Dashboard', 'Students', 'Notices', 'Attendance', 'TimeTable', 'Tasks', 'Fees'];
  
  const adminFeatures = [
    { id: 1, title: 'Add Student', icon: '👤', color: '#2196f3', onPress: () => setShowAddStudent(true) },
    { id: 2, title: 'Bulk Import', icon: '📁', color: '#4caf50', onPress: () => setShowBulkImport(true) },
    { id: 3, title: 'Manage Notices', icon: '📢', color: '#ff9800', onPress: () => setShowNoticeManagement(true) },
    { id: 4, title: 'Attendance', icon: '📊', color: '#9c27b0', onPress: () => setShowAttendanceManagement(true) },
    { id: 5, title: 'Time Table', icon: '⏰', color: '#795548', onPress: () => setShowTimeTableManagement(true) },
    { id: 6, title: 'Tasks', icon: '📋', color: '#607d8b', onPress: () => setShowTaskManagement(true) },
    { id: 7, title: 'Fee Management', icon: '💰', color: '#d32f2f', onPress: () => setShowFeeManagement(true) },
    { id: 8, title: 'Semester Periods', icon: '📅', color: '#00bcd4', onPress: () => setShowSemesterManagement(true) },
    { id: 9, title: 'Reports', icon: '📈', color: '#ff5722', onPress: () => Alert.alert('Reports', 'Reports feature coming soon!') },
  ];

  useEffect(() => {
    loadDashboardStats();
  }, []);

  // Refresh stats when screens are closed
  useEffect(() => {
    if (!showAddStudent && !showBulkImport && !showNoticeManagement && 
        !showAttendanceManagement && !showTimeTableManagement && 
        !showTaskManagement && !showFeeManagement && 
        !showViewStudents && !showEditStudents && !showSemesterManagement) {
      loadDashboardStats();
    }
  }, [showAddStudent, showBulkImport, showNoticeManagement, 
      showAttendanceManagement, showTimeTableManagement, 
      showTaskManagement, showFeeManagement, 
      showViewStudents, showEditStudents, showSemesterManagement]);

  const loadDashboardStats = async () => {
    try {
      // Get total students
      const allUsers = await DatabaseService.getAllUsers();
      const studentUsers = allUsers.filter(user => user.role === 'student');
      
      // Get active notices
      const notices = await DatabaseService.getNotices();
      
      // Get dues fees (pending + overdue)
      const fees = await DatabaseService.getFees();
      const duesFees = fees.filter(fee => fee.status === 'pending' || fee.status === 'overdue');
      
      // Get today's attendance
      const todayAttendance = await DatabaseService.getTodayAttendance();
      
      setDashboardStats({
        totalStudents: studentUsers.length,
        todayAttendance: todayAttendance.length,
        activeNotices: notices.length,
        pendingFees: duesFees.length,
      });
    } catch (error) {
      console.error('Error loading dashboard stats:', error);
    }
  };

  const handleViewStudents = () => {
    setShowViewStudents(true);
  };

  const handleEditStudents = () => {
    setShowEditStudents(true);
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            await logout();
          },
        },
      ]
    );
  };

  const handleClearData = () => {
    Alert.alert(
      'Database Management',
      'Choose an option:',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Clear All Data',
          style: 'destructive',
          onPress: async () => {
            try {
              await clearAllData();
              Alert.alert('Success', 'All data has been cleared.');
              loadDashboardStats(); // Refresh dashboard
            } catch (error) {
              Alert.alert('Error', 'Failed to clear data');
            }
          },
        },
                  {
            text: 'Reset Database',
            style: 'default',
            onPress: async () => {
              try {
                await DatabaseService.resetDatabase();
                Alert.alert('Success', 'Database reset successfully.');
                loadDashboardStats(); // Refresh dashboard
              } catch (error) {
                Alert.alert('Error', 'Failed to reset database');
              }
            },
          },
      ]
    );
  };

  const renderStatCard = (stat: any) => (
    <View key={stat.id} style={styles.statCard}>
      <View style={[styles.statIcon, { backgroundColor: stat.color }]}>
        <Text style={styles.statIconText}>{stat.icon}</Text>
      </View>
      <View style={styles.statInfo}>
        <Text style={styles.statValue}>{stat.value}</Text>
        <Text style={styles.statTitle}>{stat.title}</Text>
      </View>
    </View>
  );

  const renderFeatureCard = (feature: any) => (
    <TouchableOpacity key={feature.id} style={styles.card} onPress={feature.onPress}>
      <View style={[styles.cardIcon, { backgroundColor: feature.color }]}>
        <Text style={styles.cardIconText}>{feature.icon}</Text>
      </View>
      <Text style={styles.cardTitle}>{feature.title}</Text>
    </TouchableOpacity>
  );

  // Show specific screens
  if (showAddStudent) {
    return <AddStudentScreen onBack={() => setShowAddStudent(false)} onStudentAdded={loadDashboardStats} />;
  }
  if (showBulkImport) {
    return <BulkImportScreen onBack={() => {
      setShowBulkImport(false);
      loadDashboardStats(); // Refresh stats after import
    }} />;
  }
  if (showNoticeManagement) {
    return <NoticeManagementScreen onBack={() => setShowNoticeManagement(false)} />;
  }
  if (showAttendanceManagement) {
    return <AttendanceManagementScreen onBack={() => setShowAttendanceManagement(false)} />;
  }
  if (showTimeTableManagement) {
    return <TimeTableManagementScreen onBack={() => setShowTimeTableManagement(false)} />;
  }
  if (showTaskManagement) {
    return <TaskManagementScreen onBack={() => setShowTaskManagement(false)} />;
  }
  if (showFeeManagement) {
    return <FeeManagementScreen onBack={() => setShowFeeManagement(false)} />;
  }
  if (showViewStudents) {
    return <ViewStudentsScreen onBack={() => setShowViewStudents(false)} onStudentAdded={loadDashboardStats} />;
  }
  if (showEditStudents) {
    return <EditStudentsScreen onBack={() => setShowEditStudents(false)} onStudentAdded={loadDashboardStats} />;
  }
  if (showSemesterManagement) {
    return <SemesterManagementScreen onBack={() => setShowSemesterManagement(false)} />;
  }

  // Create real stats array
  const realStats = [
    { id: 1, title: 'Total Students', value: dashboardStats.totalStudents.toString(), icon: '👥', color: '#2196f3' },
    { id: 2, title: 'Today\'s Attendance', value: `${dashboardStats.todayAttendance}/${dashboardStats.totalStudents}`, icon: '📊', color: '#4caf50' },
    { id: 3, title: 'Active Notices', value: dashboardStats.activeNotices.toString(), icon: '📢', color: '#ff9800' },
    { id: 4, title: 'Dues Fees', value: dashboardStats.pendingFees.toString(), icon: '💰', color: '#d32f2f' },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#d32f2f" />
      
      {/* Top Spacing for Camera */}
      <View style={styles.topSpacing} />
      
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
                  <View style={styles.headerLogo}>
                      <AppLogo size="medium" variant="primary" />
        </View>
          <View style={styles.userInfo}>
            <Text style={styles.userName}>{user?.fullName || 'Admin'}</Text>
            <Text style={styles.userDetails}>
              Administrator • Corporate Group of Institutions, Bhopal 
            </Text>
          </View>
        </View>
        <View style={styles.headerRight}>
          <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Tabs */}
      <View style={styles.tabsContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {tabs.map((tab) => (
            <TouchableOpacity
              key={tab}
              style={[
                styles.tab,
                activeTab === tab && styles.activeTab,
              ]}
              onPress={() => setActiveTab(tab)}
            >
              <Text
                style={[
                  styles.tabText,
                  activeTab === tab && styles.activeTabText,
                ]}
              >
                {tab}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Content */}
      <ScrollView 
        style={styles.content} 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {activeTab === 'Dashboard' && (
          <View>
            {/* Statistics */}
            <View style={styles.statsContainer}>
              {realStats.map(renderStatCard)}
            </View>
            
            {/* Quick Actions */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Quick Actions</Text>
              <View style={styles.cardsContainer}>
                {adminFeatures.map(renderFeatureCard)}
              </View>
            </View>

            {/* Admin Tools */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Admin Tools</Text>
              <TouchableOpacity style={styles.clearDataButton} onPress={handleClearData}>
                <Text style={styles.clearDataButtonText}>🗄️ Database Management</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
        
        {activeTab === 'Students' && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Student Management</Text>
            <View style={styles.cardsContainer}>
              <TouchableOpacity style={styles.card} onPress={() => setShowAddStudent(true)}>
                <View style={[styles.cardIcon, { backgroundColor: '#2196f3' }]}>
                  <Text style={styles.cardIconText}>👤</Text>
                </View>
                <Text style={styles.cardTitle}>Add Student</Text>
              </TouchableOpacity>
              
              <TouchableOpacity style={styles.card} onPress={() => setShowBulkImport(true)}>
                <View style={[styles.cardIcon, { backgroundColor: '#4caf50' }]}>
                  <Text style={styles.cardIconText}>📁</Text>
                </View>
                <Text style={styles.cardTitle}>Bulk Import</Text>
              </TouchableOpacity>
              
              <TouchableOpacity style={styles.card} onPress={handleViewStudents}>
                <View style={[styles.cardIcon, { backgroundColor: '#ff9800' }]}>
                  <Text style={styles.cardIconText}>📋</Text>
                </View>
                <Text style={styles.cardTitle}>View Students</Text>
              </TouchableOpacity>
              
              <TouchableOpacity style={styles.card} onPress={handleEditStudents}>
                <View style={[styles.cardIcon, { backgroundColor: '#9c27b0' }]}>
                  <Text style={styles.cardIconText}>✏️</Text>
                </View>
                <Text style={styles.cardTitle}>Edit Students</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
        
        {activeTab === 'Notices' && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Notice Management</Text>
            <TouchableOpacity style={styles.fullWidthCard} onPress={() => setShowNoticeManagement(true)}>
              <View style={styles.fullWidthCardContent}>
                <View style={[styles.cardIcon, { backgroundColor: '#ff9800' }]}>
                  <Text style={styles.cardIconText}>📢</Text>
                </View>
                <View style={styles.fullWidthCardInfo}>
                  <Text style={styles.fullWidthCardTitle}>Manage Notices</Text>
                  <Text style={styles.fullWidthCardSubtitle}>Create, edit, and publish notices for students</Text>
                </View>
              </View>
            </TouchableOpacity>
          </View>
        )}
        
        {activeTab === 'Attendance' && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Attendance Management</Text>
            <TouchableOpacity style={styles.fullWidthCard} onPress={() => setShowAttendanceManagement(true)}>
              <View style={styles.fullWidthCardContent}>
                <View style={[styles.cardIcon, { backgroundColor: '#9c27b0' }]}>
                  <Text style={styles.cardIconText}>📊</Text>
                </View>
                <View style={styles.fullWidthCardInfo}>
                  <Text style={styles.fullWidthCardTitle}>Manage Attendance</Text>
                  <Text style={styles.fullWidthCardSubtitle}>Mark and manage attendance for all students</Text>
                </View>
              </View>
            </TouchableOpacity>
          </View>
        )}
        
        {activeTab === 'TimeTable' && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Time Table Management</Text>
            <TouchableOpacity style={styles.fullWidthCard} onPress={() => setShowTimeTableManagement(true)}>
              <View style={styles.fullWidthCardContent}>
                <View style={[styles.cardIcon, { backgroundColor: '#795548' }]}>
                  <Text style={styles.cardIconText}>⏰</Text>
                </View>
                <View style={styles.fullWidthCardInfo}>
                  <Text style={styles.fullWidthCardTitle}>Manage Time Table</Text>
                  <Text style={styles.fullWidthCardSubtitle}>Create and manage class schedules</Text>
                </View>
              </View>
            </TouchableOpacity>
          </View>
        )}
        
        {activeTab === 'Tasks' && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Task Management</Text>
            <TouchableOpacity style={styles.fullWidthCard} onPress={() => setShowTaskManagement(true)}>
              <View style={styles.fullWidthCardContent}>
                <View style={[styles.cardIcon, { backgroundColor: '#607d8b' }]}>
                  <Text style={styles.cardIconText}>📋</Text>
                </View>
                <View style={styles.fullWidthCardInfo}>
                  <Text style={styles.fullWidthCardTitle}>Manage Tasks</Text>
                  <Text style={styles.fullWidthCardSubtitle}>Create and assign weekly tasks to students</Text>
                </View>
              </View>
            </TouchableOpacity>
          </View>
        )}
        
        {activeTab === 'Fees' && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Fee Management</Text>
            <TouchableOpacity style={styles.fullWidthCard} onPress={() => setShowFeeManagement(true)}>
              <View style={styles.fullWidthCardContent}>
                <View style={[styles.cardIcon, { backgroundColor: '#d32f2f' }]}>
                  <Text style={styles.cardIconText}>💰</Text>
                </View>
                <View style={styles.fullWidthCardInfo}>
                  <Text style={styles.fullWidthCardTitle}>Manage Fees</Text>
                  <Text style={styles.fullWidthCardSubtitle}>Update fee structure and manage payments</Text>
                </View>
              </View>
            </TouchableOpacity>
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
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  headerLogo: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  headerLogoText: {
    fontSize: 16,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  userDetails: {
    color: '#ffffff',
    fontSize: 12,
    opacity: 0.8,
  },
  headerRight: {
    marginLeft: 10,
  },
  logoutButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  logoutText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '600',
  },
  tabsContainer: {
    backgroundColor: '#ffffff',
    paddingVertical: 10,
    paddingHorizontal: 20,
    marginTop: 10,
  },
  tab: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    marginRight: 8,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
  },
  activeTab: {
    backgroundColor: '#d32f2f',
  },
  tabText: {
    fontSize: 12,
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
  scrollContent: {
    paddingBottom: 100, // Add extra padding to avoid navigation buttons
  },
  statsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  statCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 15,
    marginBottom: 10,
    width: '48%',
    flexDirection: 'row',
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
  statIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  statIconText: {
    fontSize: 18,
  },
  statInfo: {
    flex: 1,
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333333',
  },
  statTitle: {
    fontSize: 12,
    color: '#666666',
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
  cardsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    width: '48%',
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
  cardIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  cardIconText: {
    fontSize: 24,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333333',
    textAlign: 'center',
  },
  fullWidthCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 20,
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
  fullWidthCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  fullWidthCardInfo: {
    flex: 1,
    marginLeft: 15,
  },
  fullWidthCardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 5,
  },
  fullWidthCardSubtitle: {
    fontSize: 14,
    color: '#666666',
  },
  clearDataButton: {
    backgroundColor: '#d32f2f',
    borderRadius: 8,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 10,
  },
  clearDataButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default AdminDashboard; 