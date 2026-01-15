import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import VehicleCard from '../components/VehicleCard';
import FilterTabs from '../components/FilterTabs';
import LoadingSpinner from '../components/LoadingSpinner';
import { getVehicles, seedSampleData } from '../services/rentalService';
import { getAppPreferences, storeAppPreferences } from '../utils/storage';

export default function HomeScreen({ navigation }) {
  const [vehicles, setVehicles] = useState([]);
  const [filteredVehicles, setFilteredVehicles] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    initializeApp();
  }, []);

  useEffect(() => {
    filterVehicles();
  }, [vehicles, selectedCategory]);

  const initializeApp = async () => {
    try {
      const preferences = await getAppPreferences();
      
      // Seed sample data on first launch
      if (preferences.isFirstLaunch) {
        await seedSampleData();
        await storeAppPreferences({ ...preferences, isFirstLaunch: false });
      }
      
      setSelectedCategory(preferences.selectedCategory);
      await loadVehicles();
    } catch (error) {
      console.error('Error initializing app:', error);
      Alert.alert('Error', 'Failed to initialize app. Please try again.');
    }
  };

  const loadVehicles = async () => {
    try {
      const vehicleData = await getVehicles();
      setVehicles(vehicleData);
    } catch (error) {
      console.error('Error loading vehicles:', error);
      Alert.alert('Error', 'Failed to load vehicles. Please check your connection.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const filterVehicles = () => {
    if (selectedCategory === 'all') {
      setFilteredVehicles(vehicles);
    } else {
      const filtered = vehicles.filter(vehicle => vehicle.type === selectedCategory);
      setFilteredVehicles(filtered);
    }
  };

  const handleCategoryChange = async (category) => {
    setSelectedCategory(category);
    const preferences = await getAppPreferences();
    await storeAppPreferences({ ...preferences, selectedCategory: category });
  };

  const handleVehiclePress = (vehicle) => {
    navigation.navigate('VehicleDetails', { vehicle });
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadVehicles();
  };

  const renderVehicle = ({ item }) => (
    <VehicleCard
      item={item}
      onPress={() => handleVehiclePress(item)}
    />
  );

  const renderHeader = () => (
    <View style={styles.header}>
      <Text style={styles.title}>Vehicle Rental</Text>
      <Text style={styles.subtitle}>Choose your perfect ride</Text>
      <FilterTabs
        selectedCategory={selectedCategory}
        onCategoryChange={handleCategoryChange}
      />
    </View>
  );

  if (loading) {
    return <LoadingSpinner message="Loading vehicles..." />;
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />
      <FlatList
        data={filteredVehicles}
        renderItem={renderVehicle}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={renderHeader}
        numColumns={1}
        contentContainerStyle={styles.listContainer}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#2E86AB']}
            tintColor="#2E86AB"
          />
        }
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={() => (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>
              No vehicles found in this category
            </Text>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  listContainer: {
    paddingBottom: 20,
  },
  header: {
    backgroundColor: '#fff',
    paddingTop: 20,
    paddingBottom: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 8,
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
    textAlign: 'center',
  },
});
