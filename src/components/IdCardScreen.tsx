import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import AppLogo from './common/AppLogo';

interface IdCardScreenProps {
  onBack: () => void;
}

const IdCardScreen: React.FC<IdCardScreenProps> = ({ onBack }) => {
  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#424242" />
      
      {/* Top Spacing */}
      <View style={styles.topSpacing} />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <Text style={styles.backButtonText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>ID CARDS</Text>
      </View>

      {/* ID Card */}
      <View style={styles.idCard}>
        {/* Card Header */}
        <View style={styles.cardHeader}>
                  <View style={styles.logoContainer}>
          <View style={styles.logo}>
            <AppLogo size="large" variant="primary" />
          </View>
        </View>
          <Text style={styles.instituteName}>
            TECHNOCRATS INSTITUTE{'\n'}OF TECHNOLOGY (EXCELLENCE)
          </Text>
        </View>

        {/* Card Body */}
        <View style={styles.cardBody}>
          <Text style={styles.identityTitle}>IDENTITY CARD</Text>
          
          {/* Profile Picture Placeholder */}
          <View style={styles.profilePicture}>
            <Text style={styles.profileText}>👤</Text>
          </View>
          
          <Text style={styles.studentName}>Pankaj Kumar</Text>
          
          <View style={styles.studentDetails}>
            <Text style={styles.detailText}>Bachelor Of Technology</Text>
            <Text style={styles.detailText}>Computer Science and Engineering</Text>
            <Text style={styles.detailText}>Mob: 9507022016</Text>
            <Text style={styles.detailText}>Enroll: 0191CS221143</Text>
          </View>

          {/* QR Code Placeholder */}
          <View style={styles.qrCode}>
            <Text style={styles.qrText}>📱</Text>
          </View>
        </View>

        {/* Card Footer */}
        <View style={styles.cardFooter}>
          <Text style={styles.footerText}>UNBEATABLE PLACEMENT</Text>
        </View>
      </View>

      {/* Download Button */}
      <TouchableOpacity style={styles.downloadButton}>
        <Text style={styles.downloadText}>Download Card</Text>
        <Text style={styles.downloadIcon}>⬇️</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#424242',
  },
  topSpacing: {
    height: 20,
    backgroundColor: '#424242',
  },
  header: {
    backgroundColor: '#424242',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    marginTop: 10,
    marginHorizontal: 10,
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
  idCard: {
    backgroundColor: '#ffffff',
    margin: 20,
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
  },
  cardHeader: {
    backgroundColor: '#d32f2f',
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
  },
  logoContainer: {
    marginRight: 10,
  },
  logo: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoText: {
    fontSize: 20,
    color: '#d32f2f',
  },
  instituteName: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: 'bold',
    flex: 1,
    lineHeight: 16,
  },
  cardBody: {
    padding: 20,
    alignItems: 'center',
  },
  identityTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: 20,
  },
  profilePicture: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#e3f2fd',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },
  profileText: {
    fontSize: 40,
  },
  studentName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: 15,
  },
  studentDetails: {
    alignItems: 'center',
    marginBottom: 20,
  },
  detailText: {
    fontSize: 14,
    color: '#333333',
    marginBottom: 5,
    textAlign: 'center',
  },
  qrCode: {
    width: 60,
    height: 60,
    backgroundColor: '#f5f5f5',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  qrText: {
    fontSize: 24,
  },
  cardFooter: {
    backgroundColor: '#d32f2f',
    padding: 10,
    alignItems: 'center',
  },
  footerText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  downloadButton: {
    backgroundColor: '#ffffff',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    marginHorizontal: 20,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#2196f3',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  downloadText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2196f3',
  },
  downloadIcon: {
    fontSize: 18,
  },
});

export default IdCardScreen; 