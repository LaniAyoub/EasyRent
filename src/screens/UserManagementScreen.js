import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  TextInput,
  Modal,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import LoadingSpinner from '../components/LoadingSpinner';

export default function UserManagementScreen() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    role: 'user',
  });

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      setLoading(true);
      
      // Load registered users from AsyncStorage
      const usersData = await AsyncStorage.getItem('registeredUsers');
      const registeredUsers = usersData ? JSON.parse(usersData) : [];
      
      // Add default users (admin and ayoub) to the list
      const defaultUsers = [
        {
          id: 'default_admin',
          username: 'admin',
          email: 'admin@rental.com',
          role: 'admin',
          isDefault: true,
          createdAt: '2025-01-01T00:00:00.000Z'
        },
        {
          id: 'default_user',
          username: 'ayoub',
          email: 'ayoub@rental.com',
          role: 'user',
          isDefault: true,
          createdAt: '2025-01-01T00:00:00.000Z'
        }
      ];
      
      // Combine default users and registered users
      const allUsers = [...defaultUsers, ...registeredUsers];
      setUsers(allUsers);
    } catch (error) {
      console.error('Error loading users:', error);
      Alert.alert('Error', 'Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      username: '',
      email: '',
      password: '',
      role: 'user',
    });
    setEditingUser(null);
  };

  const openAddModal = () => {
    resetForm();
    setModalVisible(true);
  };

  const openEditModal = (user) => {
    if (user.isDefault) {
      Alert.alert('Cannot Edit', 'Default users cannot be edited');
      return;
    }
    
    setFormData({
      username: user.username,
      email: user.email,
      password: user.password || '',
      role: user.role || 'user',
    });
    setEditingUser(user);
    setModalVisible(true);
  };

  const handleSave = async () => {
    // Validation
    if (!formData.username.trim() || formData.username.length < 3) {
      Alert.alert('Error', 'Username must be at least 3 characters');
      return;
    }

    if (!formData.email.trim() || !formData.email.includes('@')) {
      Alert.alert('Error', 'Please enter a valid email address');
      return;
    }

    if (!editingUser && (!formData.password || formData.password.length < 4)) {
      Alert.alert('Error', 'Password must be at least 4 characters');
      return;
    }

    try {
      const usersData = await AsyncStorage.getItem('registeredUsers');
      let users = usersData ? JSON.parse(usersData) : [];

      if (editingUser) {
        // Update existing user
        const index = users.findIndex(u => u.id === editingUser.id);
        if (index !== -1) {
          // Check for duplicate email (excluding current user)
          const emailExists = users.some((u, i) => 
            i !== index && u.email.toLowerCase() === formData.email.toLowerCase()
          );
          
          if (emailExists) {
            Alert.alert('Error', 'Email already exists');
            return;
          }

          users[index] = {
            ...users[index],
            username: formData.username,
            email: formData.email.toLowerCase(),
            role: formData.role,
            ...(formData.password && { password: formData.password }), // Only update password if provided
            updatedAt: new Date().toISOString(),
          };
          
          await AsyncStorage.setItem('registeredUsers', JSON.stringify(users));
          Alert.alert('Success', 'User updated successfully');
        }
      } else {
        // Add new user
        // Check for duplicate email
        const emailExists = users.some(u => 
          u.email.toLowerCase() === formData.email.toLowerCase()
        ) || ['admin@rental.com', 'ayoub@rental.com'].includes(formData.email.toLowerCase());

        if (emailExists) {
          Alert.alert('Error', 'Email already exists');
          return;
        }

        const newUser = {
          id: 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
          username: formData.username,
          email: formData.email.toLowerCase(),
          password: formData.password,
          role: formData.role,
          createdAt: new Date().toISOString(),
        };

        users.push(newUser);
        await AsyncStorage.setItem('registeredUsers', JSON.stringify(users));
        Alert.alert('Success', 'User added successfully');
      }

      setModalVisible(false);
      resetForm();
      loadUsers();
    } catch (error) {
      console.error('Error saving user:', error);
      Alert.alert('Error', 'Failed to save user');
    }
  };

  const handleDelete = (user) => {
    if (user.isDefault) {
      Alert.alert('Cannot Delete', 'Default users cannot be deleted');
      return;
    }

    Alert.alert(
      'Delete User',
      `Are you sure you want to delete ${user.username}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const usersData = await AsyncStorage.getItem('registeredUsers');
              let users = usersData ? JSON.parse(usersData) : [];
              
              users = users.filter(u => u.id !== user.id);
              
              await AsyncStorage.setItem('registeredUsers', JSON.stringify(users));
              Alert.alert('Success', 'User deleted successfully');
              loadUsers();
            } catch (error) {
              console.error('Error deleting user:', error);
              Alert.alert('Error', 'Failed to delete user');
            }
          },
        },
      ]
    );
  };

  const renderUserItem = ({ item }) => (
    <View style={styles.userCard}>
      <View style={styles.userHeader}>
        <View style={styles.avatarContainer}>
          <Ionicons 
            name={item.role === 'admin' ? 'shield-checkmark' : 'person'} 
            size={32} 
            color="#2E86AB" 
          />
        </View>
        <View style={styles.userInfo}>
          <View style={styles.userTitleRow}>
            <Text style={styles.userName}>{item.username}</Text>
            <View style={[
              styles.roleBadge, 
              item.role === 'admin' ? styles.adminBadge : styles.userBadge
            ]}>
              <Text style={styles.roleText}>{item.role}</Text>
            </View>
          </View>
          <Text style={styles.userEmail}>{item.email}</Text>
          {item.isDefault && (
            <Text style={styles.defaultLabel}>Default Account</Text>
          )}
        </View>
      </View>

      {!item.isDefault && (
        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={[styles.actionButton, styles.editButton]}
            onPress={() => openEditModal(item)}
          >
            <Ionicons name="create-outline" size={18} color="#fff" />
            <Text style={styles.actionButtonText}>Edit</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, styles.deleteButton]}
            onPress={() => handleDelete(item)}
          >
            <Ionicons name="trash-outline" size={18} color="#fff" />
            <Text style={styles.actionButtonText}>Delete</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>User Management</Text>
        <TouchableOpacity style={styles.addButton} onPress={openAddModal}>
          <Ionicons name="person-add" size={22} color="#fff" />
        </TouchableOpacity>
      </View>

      <View style={styles.statsContainer}>
        <View style={styles.statBox}>
          <Text style={styles.statNumber}>{users.length}</Text>
          <Text style={styles.statLabel}>Total Users</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statNumber}>{users.filter(u => u.role === 'admin').length}</Text>
          <Text style={styles.statLabel}>Admins</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statNumber}>{users.filter(u => u.role === 'user').length}</Text>
          <Text style={styles.statLabel}>Users</Text>
        </View>
      </View>

      <FlatList
        data={users}
        renderItem={renderUserItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
      />

      {/* Add/Edit User Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => {
          setModalVisible(false);
          resetForm();
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingUser ? 'Edit User' : 'Add New User'}
              </Text>
              <TouchableOpacity
                onPress={() => {
                  setModalVisible(false);
                  resetForm();
                }}
              >
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.form}>
                <Text style={styles.label}>Username *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Enter username"
                  value={formData.username}
                  onChangeText={(text) => setFormData({ ...formData, username: text })}
                  autoCapitalize="none"
                />

                <Text style={styles.label}>Email *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Enter email"
                  value={formData.email}
                  onChangeText={(text) => setFormData({ ...formData, email: text })}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />

                <Text style={styles.label}>
                  Password {editingUser ? '(leave empty to keep current)' : '*'}
                </Text>
                <TextInput
                  style={styles.input}
                  placeholder={editingUser ? "Enter new password" : "Enter password"}
                  value={formData.password}
                  onChangeText={(text) => setFormData({ ...formData, password: text })}
                  secureTextEntry
                />

                <Text style={styles.label}>Role *</Text>
                <View style={styles.roleSelector}>
                  <TouchableOpacity
                    style={[
                      styles.roleOption,
                      formData.role === 'user' && styles.roleOptionSelected,
                    ]}
                    onPress={() => setFormData({ ...formData, role: 'user' })}
                  >
                    <Ionicons 
                      name="person" 
                      size={20} 
                      color={formData.role === 'user' ? '#fff' : '#666'} 
                    />
                    <Text style={[
                      styles.roleOptionText,
                      formData.role === 'user' && styles.roleOptionTextSelected,
                    ]}>
                      User
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.roleOption,
                      formData.role === 'admin' && styles.roleOptionSelected,
                    ]}
                    onPress={() => setFormData({ ...formData, role: 'admin' })}
                  >
                    <Ionicons 
                      name="shield-checkmark" 
                      size={20} 
                      color={formData.role === 'admin' ? '#fff' : '#666'} 
                    />
                    <Text style={[
                      styles.roleOptionText,
                      formData.role === 'admin' && styles.roleOptionTextSelected,
                    ]}>
                      Admin
                    </Text>
                  </TouchableOpacity>
                </View>

                <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
                  <Text style={styles.saveButtonText}>
                    {editingUser ? 'Update User' : 'Add User'}
                  </Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#2E86AB',
  },
  addButton: {
    backgroundColor: '#2E86AB',
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#2E86AB',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 16,
    paddingHorizontal: 20,
    backgroundColor: '#fff',
    marginBottom: 8,
  },
  statBox: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#2E86AB',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  listContainer: {
    padding: 16,
  },
  userCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  userHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  avatarContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#E3F2FD',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  userInfo: {
    flex: 1,
  },
  userTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  userName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginRight: 8,
  },
  roleBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  adminBadge: {
    backgroundColor: '#FF9800',
  },
  userBadge: {
    backgroundColor: '#4CAF50',
  },
  roleText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  userEmail: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  defaultLabel: {
    fontSize: 11,
    color: '#2E86AB',
    fontWeight: '600',
    marginTop: 4,
  },
  actionButtons: {
    flexDirection: 'row',
    marginTop: 12,
    gap: 8,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 8,
    gap: 6,
  },
  editButton: {
    backgroundColor: '#2E86AB',
  },
  deleteButton: {
    backgroundColor: '#F44336',
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '85%',
    paddingBottom: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  form: {
    padding: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
    marginTop: 12,
  },
  input: {
    backgroundColor: '#f8f9fa',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    padding: 14,
    fontSize: 15,
    color: '#333',
  },
  roleSelector: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  roleOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 14,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#ddd',
    backgroundColor: '#f8f9fa',
    gap: 8,
  },
  roleOptionSelected: {
    backgroundColor: '#2E86AB',
    borderColor: '#2E86AB',
  },
  roleOptionText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#666',
  },
  roleOptionTextSelected: {
    color: '#fff',
  },
  saveButton: {
    backgroundColor: '#2E86AB',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 24,
    shadowColor: '#2E86AB',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
