import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const categories = [
  { id: 'all', label: 'All', icon: 'grid' },
  { id: 'car', label: 'Cars', icon: 'car' },
  { id: 'moto', label: 'Motorcycles', icon: 'bicycle' },
  { id: 'truck', label: 'Trucks', icon: 'bus' },
];

export default function FilterTabs({ selectedCategory, onCategoryChange }) {
  return (
    <View style={styles.container}>
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContainer}
      >
        {categories.map((category) => {
          const isSelected = selectedCategory === category.id;
          return (
            <TouchableOpacity
              key={category.id}
              style={[
                styles.tab,
                isSelected && styles.selectedTab
              ]}
              onPress={() => onCategoryChange(category.id)}
              activeOpacity={0.7}
            >
              <Ionicons 
                name={category.icon} 
                size={20} 
                color={isSelected ? '#fff' : '#2E86AB'} 
              />
              <Text style={[
                styles.tabText,
                isSelected && styles.selectedTabText
              ]}>
                {category.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 16,
    backgroundColor: '#fff',
  },
  scrollContainer: {
    paddingHorizontal: 16,
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    marginRight: 12,
    borderRadius: 25,
    backgroundColor: '#f0f8ff',
    borderWidth: 2,
    borderColor: '#2E86AB',
    minWidth: 100,
    justifyContent: 'center',
  },
  selectedTab: {
    backgroundColor: '#2E86AB',
    borderColor: '#2E86AB',
  },
  tabText: {
    marginLeft: 8,
    fontSize: 14,
    fontWeight: '600',
    color: '#2E86AB',
  },
  selectedTabText: {
    color: '#fff',
  },
});
