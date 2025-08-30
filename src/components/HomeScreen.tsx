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
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import AppLogo from './common/AppLogo';
import NoticeScreen from './NoticeScreen';
import AttendanceScreen from './AttendanceScreen';
import IdCardScreen from './IdCardScreen';
import FeeScreen from './FeeScreen';
import TimeTableScreen from './TimeTableScreen';
import TaskScreen from './TaskScreen';

const HomeScreen = () => {
  const [activeTab, setActiveTab] = useState('Academic');
  const [showNotices, setShowNotices] = useState(false);
  const [showAttendance, setShowAttendance] = useState(false);
  const [showIdCards, setShowIdCards] = useState(false);
  const [showFee, setShowFee] = useState(false);
  const [showTimeTable, setShowTimeTable] = useState(false);
  const [showTasks, setShowTasks] = useState(false);
  const { user, logout } = useAuth();

  const tabs = ['Academic', 'Fee', 'Facilities'];
  const academicFeatures = [
    { id: 1, title: 'Notice', icon: '📢', color: '#ffd700', onPress: () => setShowNotices(true) },
    { id: 2, title: 'Task', icon: '📋', color: '#d32f2f', onPress: () => setShowTasks(true) },
    { id: 3, title: 'Attendance', icon: '📅', color: '#2196f3', onPress: () => setShowAttendance(true) },
    { id: 4, title: 'ID/Admit Cards', icon: '🆔', color: '#000000', onPress: () => setShowIdCards(true) },
    { id: 5, title: 'Time Table', icon: '⏰', color: '#000000', onPress: () => setShowTimeTable(true) },
  ];

  const facilitiesFeatures = [
    { id: 1, title: 'Scholarship', icon: '🎓', color: '#00bcd4', onPress: () => Alert.alert('Scholarship', 'Scholarship feature coming soon!') },
    { id: 2, title: 'Medical Facility', icon: '🏥', color: '#000000', onPress: () => Alert.alert('Medical Facility', 'Medical Facility feature coming soon!') },
    { id: 3, title: 'Events', icon: '📅', color: '#4caf50', onPress: () => Alert.alert('Events', 'Events feature coming soon!') },
    { id: 4, title: 'Campus Drive', icon: '🔍', color: '#2196f3', onPress: () => Alert.alert('Campus Drive', 'Campus Drive feature coming soon!') },
    { id: 5, title: 'Library', icon: '📚', color: '#795548', onPress: () => Alert.alert('Library', 'Library feature coming soon!') },
    { id: 6, title: 'Sports', icon: '⚽', color: '#ff9800', onPress: () => Alert.alert('Sports', 'Sports feature coming soon!') },
  ];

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

  const renderFeatureCard = (feature: any) => (
    <TouchableOpacity key={feature.id} style={styles.card} onPress={feature.onPress}>
      <View style={[styles.cardIcon, { backgroundColor: feature.color }]}>
        <Text style={styles.cardIconText}>{feature.icon}</Text>
      </View>
      <Text style={styles.cardTitle}>{feature.title}</Text>
    </TouchableOpacity>
  );

  const getFeaturesByTab = () => {
    switch (activeTab) {
      case 'Academic':
        return academicFeatures;
      case 'Fee':
        return [];
      case 'Facilities':
        return facilitiesFeatures;
      default:
        return academicFeatures;
    }
  };

  // Show specific screens
  if (showNotices) {
    return <NoticeScreen onBack={() => setShowNotices(false)} />;
  }
  if (showAttendance) {
    return <AttendanceScreen onBack={() => setShowAttendance(false)} />;
  }
  if (showIdCards) {
    return <IdCardScreen onBack={() => setShowIdCards(false)} />;
  }
  if (showFee) {
    return <FeeScreen onBack={() => setShowFee(false)} />;
  }
  if (showTimeTable) {
    return <TimeTableScreen onBack={() => setShowTimeTable(false)} />;
  }
  if (showTasks) {
    return <TaskScreen onBack={() => setShowTasks(false)} />;
  }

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
            <Text style={styles.userName}>{user?.fullName || 'User'}</Text>
            <Text style={styles.userDetails}>
              {user?.department} • {user?.year}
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
        {activeTab === 'Academic' && (
          <View style={styles.cardsContainer}>
            {getFeaturesByTab().map(renderFeatureCard)}
          </View>
        )}
        
        {activeTab === 'Fee' && (
          <View style={styles.feeContainer}>
            <View style={styles.feeHeader}>
              <Text style={styles.feeTitle}>Fee Management</Text>
              <Text style={styles.feeSubtitle}>Manage your academic fees and payments</Text>
            </View>
            
            <View style={styles.feeCards}>
              <TouchableOpacity style={styles.feeCard} onPress={() => setShowFee(true)}>
                <View style={styles.feeCardIcon}>
                  <Text style={styles.feeCardIconText}>💰</Text>
                </View>
                <Text style={styles.feeCardTitle}>View Fee Details</Text>
                <Text style={styles.feeCardSubtitle}>Check your fee structure and dues</Text>
              </TouchableOpacity>
              
              <TouchableOpacity style={styles.feeCard}>
                <View style={[styles.feeCardIcon, { backgroundColor: '#4caf50' }]}>
                  <Text style={styles.feeCardIconText}>💳</Text>
                </View>
                <Text style={styles.feeCardTitle}>Pay Fees</Text>
                <Text style={styles.feeCardSubtitle}>Make online fee payments</Text>
              </TouchableOpacity>
              
              <TouchableOpacity style={styles.feeCard}>
                <View style={[styles.feeCardIcon, { backgroundColor: '#2196f3' }]}>
                  <Text style={styles.feeCardIconText}>📊</Text>
                </View>
                <Text style={styles.feeCardTitle}>Fee History</Text>
                <Text style={styles.feeCardSubtitle}>View payment history</Text>
              </TouchableOpacity>
              
              <TouchableOpacity style={styles.feeCard}>
                <View style={[styles.feeCardIcon, { backgroundColor: '#ff9800' }]}>
                  <Text style={styles.feeCardIconText}>📄</Text>
                </View>
                <Text style={styles.feeCardTitle}>Download Receipt</Text>
                <Text style={styles.feeCardSubtitle}>Get payment receipts</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
        
        {activeTab === 'Facilities' && (
          <View style={styles.cardsContainer}>
            {getFeaturesByTab().map(renderFeatureCard)}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fefefe',
  },
  topSpacing: {
    height: 50, // Increased height to push content below camera
    backgroundColor: '#fefefe',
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
    paddingHorizontal: 20,
    paddingVertical: 8,
    marginRight: 10,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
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
  scrollContent: {
    paddingBottom: 100, // Add extra padding to avoid navigation buttons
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
    color: '#000000',
    textAlign: 'center',
  },
  // Fee Tab Styles
  feeContainer: {
    flex: 1,
  },
  feeHeader: {
    marginBottom: 20,
  },
  feeTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 5,
  },
  feeSubtitle: {
    fontSize: 16,
    color: '#666666',
  },
  feeCards: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  feeCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 20,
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
  feeCardIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#d32f2f',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  feeCardIconText: {
    fontSize: 28,
  },
  feeCardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 5,
    textAlign: 'center',
  },
  feeCardSubtitle: {
    fontSize: 12,
    color: '#666666',
    textAlign: 'center',
    lineHeight: 16,
  },
});

export default HomeScreen; 