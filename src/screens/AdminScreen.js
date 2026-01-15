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
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import LoadingSpinner from '../components/LoadingSpinner';
import UserManagementScreen from './UserManagementScreen';
import { 
  getVehicles, 
  addVehicle, 
  updateVehicle, 
  deleteVehicle 
} from '../services/rentalService';
import { formatCurrency } from '../utils/helpers';

export default function AdminScreen() {
  const [activeTab, setActiveTab] = useState('vehicles'); // 'vehicles' or 'users'
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    type: 'car',
    pricePerDay: '',
    image: '',
    seats: '',
    fuel: 'petrol',
    transmission: 'manual',
    description: '',
  });

  useEffect(() => {
    loadVehicles();
  }, []);

  const loadVehicles = async () => {
    try {
      const vehicleData = await getVehicles();
      setVehicles(vehicleData);
    } catch (error) {
      console.error('Error loading vehicles:', error);
      Alert.alert('Error', 'Failed to load vehicles');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      type: 'car',
      pricePerDay: '',
      image: '',
      seats: '',
      fuel: 'petrol',
      transmission: 'manual',
      description: '',
    });
    setEditingVehicle(null);
  };

  const openAddModal = () => {
    resetForm();
    setModalVisible(true);
  };

  const openEditModal = (vehicle) => {
    setFormData({
      name: vehicle.name,
      type: vehicle.type,
      pricePerDay: vehicle.pricePerDay.toString(),
      image: vehicle.image,
      seats: vehicle.seats.toString(),
      fuel: vehicle.fuel,
      transmission: vehicle.transmission,
      description: vehicle.description || '',
    });
    setEditingVehicle(vehicle);
    setModalVisible(true);
  };

  const handleSave = async () => {
    // Validation
    if (!formData.name.trim()) {
      Alert.alert('Error', 'Please enter vehicle name');
      return;
    }
    
    if (!formData.pricePerDay || isNaN(parseFloat(formData.pricePerDay))) {
      Alert.alert('Error', 'Please enter a valid price');
      return;
    }
    
    if (!formData.seats || isNaN(parseInt(formData.seats)) || parseInt(formData.seats) <= 0) {
      Alert.alert('Error', 'Please enter valid number of seats');
      return;
    }

    const vehicleData = {
      name: formData.name.trim(),
      type: formData.type,
      pricePerDay: parseFloat(formData.pricePerDay),
      image: formData.image.trim() || 'https://images.unsplash.com/photo-1550355291-bbee04a92027?w=400',
      seats: parseInt(formData.seats),
      fuel: formData.fuel,
      transmission: formData.transmission,
      description: formData.description.trim(),
    };

    try {
      if (editingVehicle) {
        await updateVehicle(editingVehicle.id, vehicleData);
        Alert.alert(
          'Success', 
          'Vehicle updated successfully!', 
          [{ text: 'OK', onPress: () => {} }]
        );
      } else {
        await addVehicle(vehicleData);
        Alert.alert(
          'Success', 
          'Vehicle added successfully!', 
          [{ text: 'OK', onPress: () => {} }]
        );
      }

      setModalVisible(false);
      resetForm();
      loadVehicles();
    } catch (error) {
      console.error('Error saving vehicle:', error);
      Alert.alert(
        'Error', 
        'Failed to save vehicle. Please try again.',
        [{ text: 'OK', onPress: () => {} }]
      );
    }
  };

  const handleDelete = (vehicle) => {
    Alert.alert(
      'Delete Vehicle',
      `Are you sure you want to delete "${vehicle.name}"?`,
      [
        { 
          text: 'Cancel', 
          style: 'cancel' 
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteVehicle(vehicle.id);
              Alert.alert(
                'Success', 
                'Vehicle deleted successfully!',
                [{ text: 'OK', onPress: () => {} }]
              );
              loadVehicles();
            } catch (error) {
              console.error('Error deleting vehicle:', error);
              Alert.alert(
                'Error', 
                'Failed to delete vehicle. Please try again.',
                [{ text: 'OK', onPress: () => {} }]
              );
            }
          },
        },
      ]
    );
  };

  const renderVehicle = ({ item }) => (
    <View style={styles.vehicleCard}>
      <Image source={{ uri: item.image }} style={styles.vehicleImage} />
      <View style={styles.vehicleInfo}>
        <Text style={styles.vehicleName}>{item.name}</Text>
        <Text style={styles.vehicleType}>{item.type.toUpperCase()}</Text>
        <Text style={styles.vehiclePrice}>{formatCurrency(item.pricePerDay)}/day</Text>
        <Text style={styles.vehicleDetails}>
          {item.seats} seats • {item.transmission} • {item.fuel}
        </Text>
      </View>
      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.editButton}
          onPress={() => openEditModal(item)}
        >
          <Ionicons name="pencil" size={16} color="#fff" />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => handleDelete(item)}
        >
          <Ionicons name="trash" size={16} color="#fff" />
        </TouchableOpacity>
      </View>
    </View>
  );

  // If User Management tab is active, show UserManagementScreen
  if (activeTab === 'users') {
    return <UserManagementScreen />;
  }

  if (loading) {
    return <LoadingSpinner message="Loading vehicles..." />;
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />
      
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Admin Panel</Text>
        <TouchableOpacity style={styles.addButton} onPress={openAddModal}>
          <Ionicons name="add" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Tab Switcher */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'vehicles' && styles.activeTab]}
          onPress={() => setActiveTab('vehicles')}
        >
          <Ionicons 
            name="car-sport" 
            size={20} 
            color={activeTab === 'vehicles' ? '#2E86AB' : '#666'} 
          />
          <Text style={[styles.tabText, activeTab === 'vehicles' && styles.activeTabText]}>
            Vehicles
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab, activeTab === 'users' && styles.activeTab]}
          onPress={() => setActiveTab('users')}
        >
          <Ionicons 
            name="people" 
            size={20} 
            color={activeTab === 'users' ? '#2E86AB' : '#666'} 
          />
          <Text style={[styles.tabText, activeTab === 'users' && styles.activeTabText]}>
            Users
          </Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={vehicles}
        renderItem={renderVehicle}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={() => (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No vehicles found</Text>
          </View>
        )}
      />

      {/* Add/Edit Modal */}
      <Modal
        animationType="slide"
        transparent={false}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <SafeAreaView style={styles.modalContainer} edges={['top', 'bottom']}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setModalVisible(false)} style={styles.closeButton}>
              <Ionicons name="close" size={24} color="#333" />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>
              {editingVehicle ? 'Edit Vehicle' : 'Add Vehicle'}
            </Text>
            <TouchableOpacity onPress={handleSave} style={styles.saveButtonContainer}>
              <Text style={styles.saveButton}>Save</Text>
            </TouchableOpacity>
          </View>

          <ScrollView 
            style={styles.modalContent}
            contentContainerStyle={styles.modalContentContainer}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <Text style={styles.label}>Vehicle Name *</Text>
            <TextInput
              style={styles.input}
              value={formData.name}
              onChangeText={(text) => setFormData({ ...formData, name: text })}
              placeholder="Enter vehicle name"
              maxLength={50}
            />

            <Text style={styles.label}>Type *</Text>
            <View style={styles.typeContainer}>
              {['car', 'moto', 'truck'].map((type) => (
                <TouchableOpacity
                  key={type}
                  style={[
                    styles.typeButton,
                    formData.type === type && styles.selectedType
                  ]}
                  onPress={() => setFormData({ ...formData, type })}
                >
                  <Text style={[
                    styles.typeText,
                    formData.type === type && styles.selectedTypeText
                  ]}>
                    {type.charAt(0).toUpperCase() + type.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.label}>Price Per Day * ($)</Text>
            <TextInput
              style={styles.input}
              value={formData.pricePerDay}
              onChangeText={(text) => {
                // Only allow numbers and decimal point
                const cleanedText = text.replace(/[^0-9.]/g, '');
                setFormData({ ...formData, pricePerDay: cleanedText });
              }}
              placeholder="Enter price (e.g., 50.00)"
              keyboardType="numeric"
              maxLength={10}
            />

            <Text style={styles.label}>Seats *</Text>
            <TextInput
              style={styles.input}
              value={formData.seats}
              onChangeText={(text) => {
                // Only allow numbers
                const cleanedText = text.replace(/[^0-9]/g, '');
                setFormData({ ...formData, seats: cleanedText });
              }}
              placeholder="Number of seats (e.g., 4)"
              keyboardType="numeric"
              maxLength={2}
            />

            <Text style={styles.label}>Fuel Type</Text>
            <View style={styles.typeContainer}>
              {['petrol', 'diesel', 'electric'].map((fuel) => (
                <TouchableOpacity
                  key={fuel}
                  style={[
                    styles.typeButton,
                    formData.fuel === fuel && styles.selectedType
                  ]}
                  onPress={() => setFormData({ ...formData, fuel })}
                >
                  <Text style={[
                    styles.typeText,
                    formData.fuel === fuel && styles.selectedTypeText
                  ]}>
                    {fuel.charAt(0).toUpperCase() + fuel.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.label}>Transmission</Text>
            <View style={styles.typeContainer}>
              {['manual', 'automatic'].map((trans) => (
                <TouchableOpacity
                  key={trans}
                  style={[
                    styles.typeButton,
                    formData.transmission === trans && styles.selectedType
                  ]}
                  onPress={() => setFormData({ ...formData, transmission: trans })}
                >
                  <Text style={[
                    styles.typeText,
                    formData.transmission === trans && styles.selectedTypeText
                  ]}>
                    {trans.charAt(0).toUpperCase() + trans.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.label}>Image URL</Text>
            <TextInput
              style={styles.input}
              value={formData.image}
              onChangeText={(text) => setFormData({ ...formData, image: text })}
              placeholder="Enter image URL (optional)"
              multiline
              autoCapitalize="none"
              autoCorrect={false}
            />
            <Text style={styles.helperText}>Leave empty to use default image</Text>

            <Text style={styles.label}>Description</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={formData.description}
              onChangeText={(text) => setFormData({ ...formData, description: text })}
              placeholder="Enter vehicle description"
              multiline
              numberOfLines={3}
            />
          </ScrollView>
        </SafeAreaView>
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
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    minHeight: 56,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  addButton: {
    backgroundColor: '#2E86AB',
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContainer: {
    padding: 12,
  },
  vehicleCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 10,
    flexDirection: 'row',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  vehicleImage: {
    width: 80,
    height: 80,
    backgroundColor: '#f0f0f0',
  },
  vehicleInfo: {
    flex: 1,
    padding: 10,
  },
  vehicleName: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 2,
  },
  vehicleType: {
    fontSize: 11,
    color: '#666',
    marginBottom: 2,
  },
  vehiclePrice: {
    fontSize: 13,
    fontWeight: '600',
    color: '#2E86AB',
    marginBottom: 2,
  },
  vehicleDetails: {
    fontSize: 11,
    color: '#666',
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  editButton: {
    backgroundColor: '#FF9800',
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  deleteButton: {
    backgroundColor: '#F44336',
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
  },
  // Modal styles
  modalContainer: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    minHeight: 56,
  },
  closeButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  saveButtonContainer: {
    width: 60,
    height: 40,
    justifyContent: 'center',
    alignItems: 'flex-end',
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
    textAlign: 'center',
  },
  saveButton: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2E86AB',
  },
  modalContent: {
    flex: 1,
  },
  modalContentContainer: {
    padding: 16,
    paddingBottom: 30,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
    marginBottom: 6,
    marginTop: 12,
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#333',
    minHeight: 44,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
    paddingTop: 10,
  },
  typeContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 6,
  },
  typeButton: {
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    marginBottom: 8,
    minHeight: 36,
    justifyContent: 'center',
  },
  selectedType: {
    backgroundColor: '#2E86AB',
  },
  typeText: {
    fontSize: 13,
    color: '#666',
  },
  selectedTypeText: {
    color: '#fff',
  },
  helperText: {
    fontSize: 11,
    color: '#666',
    marginTop: 4,
    fontStyle: 'italic',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 10,
    marginHorizontal: 4,
    gap: 8,
  },
  activeTab: {
    backgroundColor: '#E3F2FD',
  },
  tabText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#666',
  },
  activeTabText: {
    color: '#2E86AB',
  },
});
