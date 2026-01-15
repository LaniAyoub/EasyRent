import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { formatCurrency, getVehicleTypeLabel } from '../utils/helpers';

export default function VehicleDetailsScreen({ route, navigation }) {
  const { vehicle } = route.params;

  const handleRentNow = () => {
    navigation.navigate('Booking', { vehicle });
  };

  const features = [
    { icon: 'people', label: 'Seats', value: vehicle.seats },
    { icon: 'car', label: 'Transmission', value: vehicle.transmission },
    { icon: 'speedometer', label: 'Fuel Type', value: vehicle.fuel },
    { icon: 'pricetag', label: 'Type', value: getVehicleTypeLabel(vehicle.type) },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />
      
      {/* Header with back button */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton} 
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Vehicle Details</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Vehicle Image */}
        <View style={styles.imageContainer}>
          <Image source={{ uri: vehicle.image }} style={styles.image} />
          <View style={styles.typeTag}>
            <Text style={styles.typeText}>{getVehicleTypeLabel(vehicle.type)}</Text>
          </View>
        </View>

        {/* Vehicle Info */}
        <View style={styles.infoContainer}>
          <Text style={styles.vehicleName}>{vehicle.name}</Text>
          <Text style={styles.priceText}>
            {formatCurrency(vehicle.pricePerDay)}
            <Text style={styles.priceUnit}> / day</Text>
          </Text>

          {/* Description */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Description</Text>
            <Text style={styles.description}>
              {vehicle.description || 'A reliable and comfortable vehicle perfect for your journey.'}
            </Text>
          </View>

          {/* Features */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Features</Text>
            <View style={styles.featuresGrid}>
              {features.map((feature, index) => (
                <View key={index} style={styles.featureItem}>
                  <View style={styles.featureIcon}>
                    <Ionicons name={feature.icon} size={20} color="#2E86AB" />
                  </View>
                  <Text style={styles.featureLabel}>{feature.label}</Text>
                  <Text style={styles.featureValue}>{feature.value}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Additional Info */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Rental Terms</Text>
            <View style={styles.termsContainer}>
              <Text style={styles.termItem}>• Minimum rental period: 1 day</Text>
              <Text style={styles.termItem}>• Valid driver's license required</Text>
              <Text style={styles.termItem}>• Fuel: Return with same level</Text>
              <Text style={styles.termItem}>• Age requirement: 21+ years</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Bottom Action Bar */}
      <View style={styles.actionBar}>
        <View style={styles.priceContainer}>
          <Text style={styles.actionPrice}>
            {formatCurrency(vehicle.pricePerDay)}
          </Text>
          <Text style={styles.actionPriceUnit}>per day</Text>
        </View>
        <TouchableOpacity style={styles.rentButton} onPress={handleRentNow}>
          <Text style={styles.rentButtonText}>Rent Now</Text>
        </TouchableOpacity>
      </View>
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
    alignItems: 'center',
    backgroundColor: '#2E86AB',
    paddingHorizontal: 16,
    paddingVertical: 12,
    paddingTop: 50,
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginRight: 40, // Compensate for back button
  },
  content: {
    flex: 1,
  },
  imageContainer: {
    position: 'relative',
  },
  image: {
    width: '100%',
    height: 250,
  },
  typeTag: {
    position: 'absolute',
    top: 16,
    left: 16,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  typeText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  infoContainer: {
    backgroundColor: '#fff',
    marginTop: -20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 100, // Space for action bar
  },
  vehicleName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  priceText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2E86AB',
    marginBottom: 24,
  },
  priceUnit: {
    fontSize: 14,
    fontWeight: 'normal',
    color: '#666',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  description: {
    fontSize: 16,
    color: '#666',
    lineHeight: 24,
  },
  featuresGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  featureItem: {
    width: '48%',
    backgroundColor: '#f8f9fa',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    alignItems: 'center',
  },
  featureIcon: {
    marginBottom: 8,
  },
  featureLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  featureValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  termsContainer: {
    backgroundColor: '#f8f9fa',
    padding: 16,
    borderRadius: 12,
  },
  termItem: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
    lineHeight: 20,
  },
  actionBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: '#eee',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: -2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 8,
  },
  priceContainer: {
    flex: 1,
  },
  actionPrice: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2E86AB',
  },
  actionPriceUnit: {
    fontSize: 14,
    color: '#666',
  },
  rentButton: {
    backgroundColor: '#2E86AB',
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 12,
  },
  rentButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
