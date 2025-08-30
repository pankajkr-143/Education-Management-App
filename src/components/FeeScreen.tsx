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
import DatabaseService, { Fee } from '../services/DatabaseService';

interface FeeScreenProps {
  onBack: () => void;
}

const FeeScreen: React.FC<FeeScreenProps> = ({ onBack }) => {
  const [activeTab, setActiveTab] = useState('Academic');
  const [fees, setFees] = useState<Fee[]>([]);
  const [loading, setLoading] = useState(true);
  const { user, logout } = useAuth();

  const tabs = ['Academic', 'Fee', 'Facilities'];

  useEffect(() => {
    loadFees();
  }, []);

  const loadFees = async () => {
    try {
      setLoading(true);
      const feesData = await DatabaseService.getFees(user?.enrollmentNo);
      setFees(feesData);
    } catch (error) {
      console.error('Error loading fees:', error);
    } finally {
      setLoading(false);
    }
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

  const getFeeIcon = (category: string) => {
    switch (category.toLowerCase()) {
      case 'tuition fee':
        return { icon: '📚', color: '#d32f2f' };
      case 'bus fee':
        return { icon: '🚌', color: '#2196f3' };
      case 'book fee':
        return { icon: '📖', color: '#4caf50' };
      case 'training fee':
        return { icon: '🎯', color: '#ff9800' };
      case 'uniform fee':
        return { icon: '👔', color: '#9c27b0' };
      case 't-shirt fee':
        return { icon: '👕', color: '#795548' };
      default:
        return { icon: '💰', color: '#666666' };
    }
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

  const renderFeeCard = (fee: Fee) => {
    const { icon, color } = getFeeIcon(fee.category);
    
    return (
      <View key={fee.id} style={styles.feeCard}>
        <View style={styles.feeHeader}>
          <View style={[styles.feeIcon, { backgroundColor: color }]}>
            <Text style={styles.feeIconText}>{icon}</Text>
          </View>
          <View style={styles.feeInfo}>
            <Text style={styles.feeTitle}>{fee.category}</Text>
            <Text style={styles.feeAmount}>Total: ₹{fee.amount}</Text>
          </View>
        </View>
        
        <View style={styles.feeDetails}>
          <View style={styles.dueSection}>
            <Text style={styles.dueLabel}>Due Amount:</Text>
            <Text style={styles.dueAmount}>₹{fee.dueAmount}</Text>
          </View>
          
          <View style={styles.statusSection}>
            <Text style={styles.statusLabel}>Status:</Text>
            <View style={[styles.statusBadge, { backgroundColor: getStatusColor(fee.status) }]}>
              <Text style={styles.statusText}>{fee.status.toUpperCase()}</Text>
            </View>
          </View>
          
          <View style={styles.actionButtons}>
            <TouchableOpacity style={styles.payButton}>
              <Text style={styles.payButtonText}>Pay Now</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.detailsButton}>
              <Text style={styles.detailsButtonText}>Details</Text>
            </TouchableOpacity>
          </View>
        </View>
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
        <View style={styles.headerLeft}>
          <TouchableOpacity onPress={onBack} style={styles.backButton}>
            <Text style={styles.backButtonText}>←</Text>
          </TouchableOpacity>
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
        {/* Fee Categories */}
        <View style={styles.feeSection}>
          <Text style={styles.sectionTitle}>Fee Categories</Text>
          <View style={styles.feeGrid}>
            {loading ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Loading fees...</Text>
          </View>
        ) : fees.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No fees found</Text>
          </View>
        ) : (
          fees.map(renderFeeCard)
        )}
          </View>
        </View>

        {/* Examination Eligibility */}
        <View style={styles.eligibilitySection}>
          <Text style={styles.sectionTitle}>Examination Eligibility</Text>
          <View style={styles.eligibilityCard}>
            <View style={styles.eligibilityHeader}>
              <Text style={styles.eligibilityTitle}>Current Status</Text>
              <View style={styles.eligibilityBadge}>
                <Text style={styles.eligibilityBadgeText}>Eligible</Text>
              </View>
            </View>
            <Text style={styles.eligibilityDescription}>
              You are eligible to appear for the upcoming examinations. 
              All required fees have been paid and attendance criteria met.
            </Text>
            <View style={styles.eligibilityDetails}>
              <View style={styles.eligibilityItem}>
                <Text style={styles.eligibilityLabel}>Fee Status:</Text>
                <Text style={styles.eligibilityValue}>Paid</Text>
              </View>
              <View style={styles.eligibilityItem}>
                <Text style={styles.eligibilityLabel}>Attendance:</Text>
                <Text style={styles.eligibilityValue}>85%</Text>
              </View>
              <View style={styles.eligibilityItem}>
                <Text style={styles.eligibilityLabel}>Outstanding:</Text>
                <Text style={styles.eligibilityValue}>₹0</Text>
              </View>
            </View>
          </View>
        </View>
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
  backButton: {
    marginRight: 10,
  },
  backButtonText: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: 'bold',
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
  feeSection: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 15,
  },
  feeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  feeCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    width: '48%',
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
    alignItems: 'center',
    marginBottom: 12,
  },
  feeIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  feeIconText: {
    fontSize: 18,
  },
  feeInfo: {
    flex: 1,
  },
  feeTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 2,
  },
  feeAmount: {
    fontSize: 12,
    color: '#666666',
  },
  feeDetails: {
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    paddingTop: 12,
  },
  dueSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  dueLabel: {
    fontSize: 12,
    color: '#666666',
  },
  dueAmount: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#d32f2f',
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  payButton: {
    backgroundColor: '#d32f2f',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
    flex: 1,
    marginRight: 5,
    alignItems: 'center',
  },
  payButtonText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '600',
  },
  detailsButton: {
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
    flex: 1,
    marginLeft: 5,
    alignItems: 'center',
  },
  detailsButtonText: {
    color: '#666666',
    fontSize: 12,
    fontWeight: '600',
  },
  eligibilitySection: {
    marginBottom: 20,
  },
  eligibilityCard: {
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
  eligibilityHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  eligibilityTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333333',
  },
  eligibilityBadge: {
    backgroundColor: '#4caf50',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  eligibilityBadgeText: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  eligibilityDescription: {
    fontSize: 14,
    color: '#666666',
    lineHeight: 20,
    marginBottom: 15,
  },
  eligibilityDetails: {
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    paddingTop: 10,
  },
  eligibilityItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  eligibilityLabel: {
    fontSize: 14,
    color: '#666666',
  },
  eligibilityValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333333',
  },
  statusSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  statusLabel: {
    fontSize: 14,
    color: '#666666',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  statusText: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: 'bold',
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
});

export default FeeScreen; 