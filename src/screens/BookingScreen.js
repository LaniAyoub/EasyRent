import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { Calendar } from 'react-native-calendars';
import { addBooking } from '../services/rentalService';
import { getUserId } from '../utils/storage';
import { 
  formatCurrency, 
  calculatePrice, 
  validateDates, 
  formatDate 
} from '../utils/helpers';

export default function BookingScreen({ route, navigation }) {
  const { vehicle } = route.params;
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [isSelectingStartDate, setIsSelectingStartDate] = useState(true);
  const [loading, setLoading] = useState(false);

  const today = new Date().toISOString().split('T')[0];
  const totalPrice = startDate && endDate ? calculatePrice(startDate, endDate, vehicle.pricePerDay) : 0;
  const totalDays = startDate && endDate ? calculatePrice(startDate, endDate, 1) : 0;

  const getMarkedDates = () => {
    const marked = {};
    
    if (startDate && !endDate) {
      marked[startDate] = {
        selected: true,
        selectedColor: '#2E86AB',
        selectedTextColor: '#fff'
      };
    } else if (startDate && endDate) {
      // Mark the range
      const start = new Date(startDate);
      const end = new Date(endDate);
      
      for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
        const dateStr = d.toISOString().split('T')[0];
        
        if (dateStr === startDate) {
          marked[dateStr] = {
            selected: true,
            startingDay: true,
            selectedColor: '#2E86AB',
            selectedTextColor: '#fff'
          };
        } else if (dateStr === endDate) {
          marked[dateStr] = {
            selected: true,
            endingDay: true,
            selectedColor: '#2E86AB',
            selectedTextColor: '#fff'
          };
        } else {
          marked[dateStr] = {
            selected: true,
            selectedColor: '#E3F2FD',
            selectedTextColor: '#2E86AB'
          };
        }
      }
    }
    
    return marked;
  };

  const handleDateSelect = (date) => {
    const selectedDate = date.dateString;
    
    if (isSelectingStartDate) {
      setStartDate(selectedDate);
      setEndDate('');
      setIsSelectingStartDate(false);
    } else {
      if (selectedDate <= startDate) {
        Alert.alert('Invalid Date', 'End date must be after start date');
        return;
      }
      setEndDate(selectedDate);
    }
  };

  const resetDates = () => {
    setStartDate('');
    setEndDate('');
    setIsSelectingStartDate(true);
  };

  const handleConfirmBooking = async () => {
    if (!startDate || !endDate) {
      Alert.alert('Error', 'Please select both start and end dates');
      return;
    }

    const validation = validateDates(startDate, endDate);
    if (!validation.isValid) {
      Alert.alert('Invalid Dates', validation.error);
      return;
    }

    setLoading(true);

    try {
      const userId = await getUserId();
      
      const bookingData = {
        userId,
        vehicleId: vehicle.id,
        vehicleName: vehicle.name,
        vehicleImage: vehicle.image,
        startDate,
        endDate,
        totalDays,
        pricePerDay: vehicle.pricePerDay,
        totalPrice,
        bookingDate: new Date().toISOString(),
      };

      await addBooking(bookingData);
      
      Alert.alert(
        'Booking Confirmed!',
        `Your ${vehicle.name} has been booked for ${totalDays} day${totalDays > 1 ? 's' : ''}.\n\nTotal: ${formatCurrency(totalPrice)}`,
        [
          {
            text: 'OK',
            onPress: () => {
              // Go back to home screen
              navigation.navigate('Home');
            }
          }
        ]
      );
    } catch (error) {
      console.error('Error confirming booking:', error);
      Alert.alert('Error', 'Failed to confirm booking. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton} 
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Book Vehicle</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Vehicle Info */}
        <View style={styles.vehicleInfo}>
          <Text style={styles.vehicleName}>{vehicle.name}</Text>
          <Text style={styles.vehiclePrice}>
            {formatCurrency(vehicle.pricePerDay)} per day
          </Text>
        </View>

        {/* Date Selection Instructions */}
        <View style={styles.instructionCard}>
          <Text style={styles.instructionTitle}>
            {isSelectingStartDate ? 'Select Start Date' : 'Select End Date'}
          </Text>
          <Text style={styles.instructionText}>
            {isSelectingStartDate 
              ? 'Choose when you want to start your rental'
              : 'Choose when you want to return the vehicle'
            }
          </Text>
        </View>

        {/* Selected Dates */}
        {(startDate || endDate) && (
          <View style={styles.selectedDatesCard}>
            <View style={styles.dateRow}>
              <Text style={styles.dateLabel}>Start Date:</Text>
              <Text style={styles.dateValue}>
                {startDate ? formatDate(startDate) : 'Not selected'}
              </Text>
            </View>
            <View style={styles.dateRow}>
              <Text style={styles.dateLabel}>End Date:</Text>
              <Text style={styles.dateValue}>
                {endDate ? formatDate(endDate) : 'Not selected'}
              </Text>
            </View>
            <TouchableOpacity style={styles.resetButton} onPress={resetDates}>
              <Ionicons name="refresh" size={16} color="#2E86AB" />
              <Text style={styles.resetText}>Reset Dates</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Calendar */}
        <View style={styles.calendarCard}>
          <Calendar
            onDayPress={handleDateSelect}
            markedDates={getMarkedDates()}
            markingType="period"
            minDate={today}
            theme={{
              backgroundColor: '#ffffff',
              calendarBackground: '#ffffff',
              textSectionTitleColor: '#2E86AB',
              selectedDayBackgroundColor: '#2E86AB',
              selectedDayTextColor: '#ffffff',
              todayTextColor: '#2E86AB',
              dayTextColor: '#2d4150',
              textDisabledColor: '#d9e1e8',
              dotColor: '#00adf5',
              selectedDotColor: '#ffffff',
              arrowColor: '#2E86AB',
              monthTextColor: '#2E86AB',
              textDayFontWeight: '300',
              textMonthFontWeight: 'bold',
              textDayHeaderFontWeight: '300',
              textDayFontSize: 16,
              textMonthFontSize: 16,
              textDayHeaderFontSize: 13
            }}
          />
        </View>

        {/* Price Summary */}
        {startDate && endDate && (
          <View style={styles.summaryCard}>
            <Text style={styles.summaryTitle}>Booking Summary</Text>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Duration:</Text>
              <Text style={styles.summaryValue}>
                {totalDays} day{totalDays > 1 ? 's' : ''}
              </Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Price per day:</Text>
              <Text style={styles.summaryValue}>
                {formatCurrency(vehicle.pricePerDay)}
              </Text>
            </View>
            <View style={[styles.summaryRow, styles.totalRow]}>
              <Text style={styles.totalLabel}>Total Price:</Text>
              <Text style={styles.totalValue}>{formatCurrency(totalPrice)}</Text>
            </View>
          </View>
        )}
      </ScrollView>

      {/* Bottom Action */}
      {startDate && endDate && (
        <View style={styles.actionBar}>
          <View style={styles.totalContainer}>
            <Text style={styles.totalText}>Total: {formatCurrency(totalPrice)}</Text>
          </View>
          <TouchableOpacity 
            style={[styles.confirmButton, loading && styles.disabledButton]}
            onPress={handleConfirmBooking}
            disabled={loading}
          >
            <Text style={styles.confirmButtonText}>
              {loading ? 'Confirming...' : 'Confirm Booking'}
            </Text>
          </TouchableOpacity>
        </View>
      )}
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
    marginRight: 40,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  vehicleInfo: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    marginBottom: 16,
    alignItems: 'center',
  },
  vehicleName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  vehiclePrice: {
    fontSize: 16,
    color: '#2E86AB',
    fontWeight: '600',
  },
  instructionCard: {
    backgroundColor: '#E3F2FD',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  instructionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2E86AB',
    marginBottom: 4,
  },
  instructionText: {
    fontSize: 14,
    color: '#1976D2',
  },
  selectedDatesCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  dateRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  dateLabel: {
    fontSize: 14,
    color: '#666',
  },
  dateValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  resetButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    paddingVertical: 8,
  },
  resetText: {
    marginLeft: 4,
    fontSize: 14,
    color: '#2E86AB',
    fontWeight: '600',
  },
  calendarCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  summaryCard: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    marginBottom: 100,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  summaryLabel: {
    fontSize: 14,
    color: '#666',
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  totalRow: {
    marginTop: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  totalValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2E86AB',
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
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 8,
  },
  totalContainer: {
    flex: 1,
  },
  totalText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2E86AB',
  },
  confirmButton: {
    backgroundColor: '#2E86AB',
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 12,
  },
  disabledButton: {
    opacity: 0.6,
  },
  confirmButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
