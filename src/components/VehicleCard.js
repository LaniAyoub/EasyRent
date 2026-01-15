import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { formatCurrency, getVehicleTypeLabel } from '../utils/helpers';

export default function VehicleCard({ item, onPress }) {
  return (
    <TouchableOpacity 
      onPress={onPress}
      style={styles.card}
      activeOpacity={0.7}
    >
      <View style={styles.imageContainer}>
        <Image 
          source={{ uri: item.image }} 
          style={styles.image}
          resizeMode="cover"
        />
        <View style={styles.typeTag}>
          <Text style={styles.typeText}>{getVehicleTypeLabel(item.type)}</Text>
        </View>
      </View>
      
      <View style={styles.content}>
        <Text style={styles.name}>{item.name}</Text>
        
        <View style={styles.features}>
          <View style={styles.feature}>
            <Ionicons name="people" size={16} color="#666" />
            <Text style={styles.featureText}>{item.seats} seats</Text>
          </View>
          <View style={styles.feature}>
            <Ionicons name="car" size={16} color="#666" />
            <Text style={styles.featureText}>{item.transmission}</Text>
          </View>
          <View style={styles.feature}>
            <Ionicons name="speedometer" size={16} color="#666" />
            <Text style={styles.featureText}>{item.fuel}</Text>
          </View>
        </View>
        
        <View style={styles.priceContainer}>
          <Text style={styles.price}>
            {formatCurrency(item.pricePerDay)}<Text style={styles.priceUnit}>/day</Text>
          </Text>
          <TouchableOpacity style={styles.rentButton} onPress={onPress}>
            <Text style={styles.rentButtonText}>Rent Now</Text>
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    margin: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    overflow: 'hidden',
  },
  imageContainer: {
    position: 'relative',
  },
  image: {
    width: '100%',
    height: 200,
  },
  typeTag: {
    position: 'absolute',
    top: 12,
    left: 12,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  typeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  content: {
    padding: 16,
  },
  name: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  features: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  feature: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  featureText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 4,
  },
  priceContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  price: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2E86AB',
  },
  priceUnit: {
    fontSize: 14,
    fontWeight: 'normal',
    color: '#666',
  },
  rentButton: {
    backgroundColor: '#2E86AB',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  rentButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
});
