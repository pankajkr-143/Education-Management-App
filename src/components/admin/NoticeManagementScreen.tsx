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
import DatabaseService, { Notice } from '../../services/DatabaseService';

interface NoticeManagementScreenProps {
  onBack: () => void;
}

const NoticeManagementScreen = ({ onBack }: NoticeManagementScreenProps) => {
  const [activeTab, setActiveTab] = useState<'add' | 'view'>('add');
  const [notices, setNotices] = useState<Notice[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingNotice, setEditingNotice] = useState<Notice | null>(null);
  const [newNotice, setNewNotice] = useState({
    title: '',
    content: '',
    priority: 'medium' as 'low' | 'medium' | 'high',
  });

  useEffect(() => {
    loadNotices();
  }, []);

  const loadNotices = async () => {
    try {
      const noticesData = await DatabaseService.getNotices();
      setNotices(noticesData);
    } catch (error) {
      console.error('Error loading notices:', error);
    }
  };

  const handleEditNotice = (notice: Notice) => {
    setEditingNotice(notice);
    setNewNotice({
      title: notice.title,
      content: notice.content,
      priority: notice.priority,
    });
    setActiveTab('add');
  };

  const handleCancelEdit = () => {
    setEditingNotice(null);
    setNewNotice({ title: '', content: '', priority: 'medium' });
  };

  const handleAddNotice = async () => {
    if (!newNotice.title.trim() || !newNotice.content.trim()) {
      Alert.alert('Error', 'Please fill all fields');
      return;
    }

    try {
      if (editingNotice) {
        // Update existing notice
        await DatabaseService.updateNotice(editingNotice.id, {
          title: newNotice.title,
          content: newNotice.content,
          priority: newNotice.priority,
        });
        Alert.alert('Success', 'Notice updated successfully');
        setEditingNotice(null);
      } else {
        // Create new notice
        await DatabaseService.createNotice({
          ...newNotice,
          isActive: true,
        });
        Alert.alert('Success', 'Notice added successfully');
      }
      
      setNewNotice({ title: '', content: '', priority: 'medium' });
      setShowAddForm(false);
      loadNotices();
    } catch (error) {
      Alert.alert('Error', 'Failed to save notice');
    }
  };

  const handleDeleteNotice = (noticeId: number, noticeTitle: string) => {
    Alert.alert(
      'Delete Notice',
      `Are you sure you want to delete "${noticeTitle}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await DatabaseService.deleteNotice(noticeId);
              Alert.alert('Success', 'Notice deleted successfully');
              loadNotices();
            } catch (error) {
              Alert.alert('Error', 'Failed to delete notice');
            }
          },
        },
      ]
    );
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return '#d32f2f';
      case 'medium':
        return '#ff9800';
      case 'low':
        return '#4caf50';
      default:
        return '#666666';
    }
  };

  const getPriorityText = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'High Priority';
      case 'medium':
        return 'Medium Priority';
      case 'low':
        return 'Low Priority';
      default:
        return 'Unknown';
    }
  };

  const renderNoticeItem = ({ item }: { item: Notice }) => (
    <View style={styles.noticeCard}>
      <View style={styles.noticeHeader}>
        <Text style={styles.noticeTitle}>{item.title}</Text>
        <View style={[styles.priorityBadge, { backgroundColor: getPriorityColor(item.priority) }]}>
          <Text style={styles.priorityText}>{getPriorityText(item.priority)}</Text>
        </View>
      </View>
      <Text style={styles.noticeContent}>{item.content}</Text>
      <View style={styles.noticeFooter}>
        <Text style={styles.noticeDate}>
          {new Date(item.createdAt).toLocaleDateString()}
        </Text>
        <View style={styles.noticeActions}>
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => handleEditNotice(item)}
          >
            <Text style={styles.actionButtonText}>Edit</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.actionButton, styles.deleteButton]}
            onPress={() => handleDeleteNotice(item.id, item.title)}
          >
            <Text style={[styles.actionButtonText, styles.deleteButtonText]}>Delete</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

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
        <Text style={styles.headerTitle}>Notice Management</Text>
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
            Add Notice
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'view' && styles.activeTab]}
          onPress={() => setActiveTab('view')}
        >
          <Text style={[styles.tabText, activeTab === 'view' && styles.activeTabText]}>
            View Notices ({notices.length})
          </Text>
        </TouchableOpacity>
      </View>

              {activeTab === 'add' && (
          <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
            <View style={styles.formContainer}>
              <Text style={styles.sectionTitle}>
                {editingNotice ? 'Edit Notice' : 'Add New Notice'}
              </Text>
              
              {editingNotice && (
                <View style={styles.editNotice}>
                  <Text style={styles.editNoticeText}>
                    Editing: {editingNotice.title}
                  </Text>
                  <TouchableOpacity onPress={handleCancelEdit} style={styles.cancelEditButton}>
                    <Text style={styles.cancelEditButtonText}>Cancel Edit</Text>
                  </TouchableOpacity>
                </View>
              )}
            
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Notice Title *</Text>
              <TextInput
                style={styles.input}
                value={newNotice.title}
                onChangeText={(value) => setNewNotice(prev => ({ ...prev, title: value }))}
                placeholder="Enter notice title"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Notice Content *</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={newNotice.content}
                onChangeText={(value) => setNewNotice(prev => ({ ...prev, content: value }))}
                placeholder="Enter notice content"
                multiline
                numberOfLines={4}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Priority *</Text>
              <View style={styles.priorityContainer}>
                {(['low', 'medium', 'high'] as const).map((priority) => (
                  <TouchableOpacity
                    key={priority}
                    style={[
                      styles.priorityOption,
                      newNotice.priority === priority && styles.selectedPriority,
                      { borderColor: getPriorityColor(priority) }
                    ]}
                    onPress={() => setNewNotice(prev => ({ ...prev, priority }))}
                  >
                    <Text style={[
                      styles.priorityOptionText,
                      newNotice.priority === priority && styles.selectedPriorityText
                    ]}>
                      {getPriorityText(priority)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <TouchableOpacity style={styles.submitButton} onPress={handleAddNotice}>
              <Text style={styles.submitButtonText}>
                {editingNotice ? 'Update Notice' : 'Add Notice'}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      )}

      {activeTab === 'view' && (
        <View style={styles.content}>
          <View style={styles.viewContainer}>
            <Text style={styles.sectionTitle}>All Notices</Text>
            {notices.length === 0 ? (
              <View style={styles.emptyState}>
                <Text style={styles.emptyStateText}>No notices found</Text>
              </View>
            ) : (
              <FlatList
                data={notices}
                renderItem={renderNoticeItem}
                keyExtractor={(item) => item.id.toString()}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.flatListContent}
              />
            )}
          </View>
        </View>
      )}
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
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  priorityContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  priorityOption: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
    marginHorizontal: 5,
  },
  selectedPriority: {
    backgroundColor: '#d32f2f',
  },
  priorityOptionText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666666',
  },
  selectedPriorityText: {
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
  noticeCard: {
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
  noticeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  noticeTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333333',
    flex: 1,
  },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  priorityText: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: '600',
  },
  noticeContent: {
    fontSize: 14,
    color: '#666666',
    lineHeight: 20,
    marginBottom: 10,
  },
  noticeFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  noticeDate: {
    fontSize: 12,
    color: '#999999',
  },
  noticeActions: {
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
  flatListContent: {
    paddingBottom: 20,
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
});

export default NoticeManagementScreen; 