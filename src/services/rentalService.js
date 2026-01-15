import { 
  collection, 
  addDoc, 
  getDocs, 
  doc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy 
} from 'firebase/firestore';
import { db } from './firebase';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Local storage keys
const VEHICLES_KEY = 'vehicles_local';
const RENTALS_KEY = 'rentals_local';

// Check if Firebase is properly configured
const isFirebaseConfigured = () => {
  try {
    // For now, always use local storage until Firebase is configured
    // You can change this to true when you set up your Firebase project
    return false;
  } catch (error) {
    return false;
  }
};

// Local storage fallback functions
const getLocalVehicles = async () => {
  try {
    const data = await AsyncStorage.getItem(VEHICLES_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.log('Error reading local vehicles:', error);
    return [];
  }
};

const setLocalVehicles = async (vehicles) => {
  try {
    await AsyncStorage.setItem(VEHICLES_KEY, JSON.stringify(vehicles));
  } catch (error) {
    console.log('Error saving local vehicles:', error);
  }
};

const getLocalRentals = async () => {
  try {
    const data = await AsyncStorage.getItem(RENTALS_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.log('Error reading local rentals:', error);
    return [];
  }
};

const setLocalRentals = async (rentals) => {
  try {
    await AsyncStorage.setItem(RENTALS_KEY, JSON.stringify(rentals));
  } catch (error) {
    console.log('Error saving local rentals:', error);
  }
};

// Vehicle Management
export const addVehicle = async (vehicleData) => {
  try {
    if (isFirebaseConfigured()) {
      const docRef = await addDoc(collection(db, 'vehicles'), vehicleData);
      return docRef.id;
    } else {
      // Use local storage
      const vehicles = await getLocalVehicles();
      const newVehicle = {
        id: 'local_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
        ...vehicleData
      };
      vehicles.push(newVehicle);
      await setLocalVehicles(vehicles);
      return newVehicle.id;
    }
  } catch (error) {
    console.error('Error adding vehicle: ', error);
    throw error;
  }
};

export const getVehicles = async (category = null) => {
  try {
    if (isFirebaseConfigured()) {
      let q;
      if (category) {
        q = query(collection(db, 'vehicles'), where('type', '==', category));
      } else {
        q = collection(db, 'vehicles');
      }
      
      const querySnapshot = await getDocs(q);
      const vehicles = [];
      querySnapshot.forEach((doc) => {
        vehicles.push({ id: doc.id, ...doc.data() });
      });
      return vehicles;
    } else {
      // Use local storage
      const vehicles = await getLocalVehicles();
      if (category) {
        return vehicles.filter(vehicle => vehicle.type === category);
      }
      return vehicles;
    }
  } catch (error) {
    console.error('Error getting vehicles: ', error);
    // Fallback to local storage if Firebase fails
    const vehicles = await getLocalVehicles();
    if (category) {
      return vehicles.filter(vehicle => vehicle.type === category);
    }
    return vehicles;
  }
};

export const updateVehicle = async (vehicleId, updateData) => {
  try {
    if (isFirebaseConfigured()) {
      const vehicleRef = doc(db, 'vehicles', vehicleId);
      await updateDoc(vehicleRef, updateData);
    } else {
      // Use local storage
      const vehicles = await getLocalVehicles();
      const index = vehicles.findIndex(v => v.id === vehicleId);
      if (index !== -1) {
        vehicles[index] = { ...vehicles[index], ...updateData };
        await setLocalVehicles(vehicles);
      }
    }
  } catch (error) {
    console.error('Error updating vehicle: ', error);
    throw error;
  }
};

export const deleteVehicle = async (vehicleId) => {
  try {
    if (isFirebaseConfigured()) {
      await deleteDoc(doc(db, 'vehicles', vehicleId));
    } else {
      // Use local storage
      const vehicles = await getLocalVehicles();
      const filtered = vehicles.filter(v => v.id !== vehicleId);
      await setLocalVehicles(filtered);
    }
  } catch (error) {
    console.error('Error deleting vehicle: ', error);
    throw error;
  }
};

// Booking Management
export const addBooking = async (bookingData) => {
  try {
    const booking = {
      ...bookingData,
      createdAt: new Date().toISOString(),
      status: 'confirmed'
    };

    if (isFirebaseConfigured()) {
      const docRef = await addDoc(collection(db, 'rentals'), booking);
      return docRef.id;
    } else {
      // Use local storage
      const rentals = await getLocalRentals();
      const newBooking = {
        id: 'rental_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
        ...booking
      };
      rentals.push(newBooking);
      await setLocalRentals(rentals);
      return newBooking.id;
    }
  } catch (error) {
    console.error('Error adding booking: ', error);
    throw error;
  }
};

export const getUserBookings = async (userId) => {
  try {
    if (isFirebaseConfigured()) {
      const q = query(
        collection(db, 'rentals'), 
        where('userId', '==', userId),
        orderBy('createdAt', 'desc')
      );
      const querySnapshot = await getDocs(q);
      const bookings = [];
      querySnapshot.forEach((doc) => {
        bookings.push({ id: doc.id, ...doc.data() });
      });
      return bookings;
    } else {
      // Use local storage
      const rentals = await getLocalRentals();
      return rentals
        .filter(rental => rental.userId === userId)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }
  } catch (error) {
    console.error('Error getting user bookings: ', error);
    // Fallback to local storage
    const rentals = await getLocalRentals();
    return rentals
      .filter(rental => rental.userId === userId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }
};

// Sample data seeder
export const seedSampleData = async () => {
  const sampleVehicles = [
    {
      name: "Toyota Yaris",
      type: "car",
      pricePerDay: 50,
      image: "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
      seats: 5,
      fuel: "petrol",
      transmission: "manual",
      description: "Compact and fuel-efficient car perfect for city driving."
    },
    {
      name: "Honda Civic",
      type: "car",
      pricePerDay: 65,
      image: "https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
      seats: 5,
      fuel: "petrol",
      transmission: "automatic",
      description: "Reliable sedan with comfortable interior and advanced features."
    },
    {
      name: "BMW X3",
      type: "car",
      pricePerDay: 120,
      image: "https://images.unsplash.com/photo-1555215695-3004980ad54e?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
      seats: 5,
      fuel: "petrol",
      transmission: "automatic",
      description: "Luxury SUV with premium features and excellent performance."
    },
    {
      name: "Yamaha MT-07",
      type: "moto",
      pricePerDay: 35,
      image: "https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
      seats: 2,
      fuel: "petrol",
      transmission: "manual",
      description: "Agile naked bike perfect for urban commuting and weekend rides."
    },
    {
      name: "Harley Davidson Street 750",
      type: "moto",
      pricePerDay: 80,
      image: "https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
      seats: 2,
      fuel: "petrol",
      transmission: "manual",
      description: "Classic cruiser motorcycle with iconic Harley styling."
    },
    {
      name: "Ford Transit",
      type: "truck",
      pricePerDay: 90,
      image: "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
      seats: 3,
      fuel: "diesel",
      transmission: "manual",
      description: "Spacious van perfect for moving and cargo transport."
    },
    {
      name: "Chevrolet Silverado",
      type: "truck",
      pricePerDay: 110,
      image: "https://images.unsplash.com/photo-1563718047-b2d0014d8b5e?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
      seats: 5,
      fuel: "petrol",
      transmission: "automatic",
      description: "Powerful pickup truck for heavy-duty work and towing."
    }
  ];

  try {
    if (isFirebaseConfigured()) {
      for (const vehicle of sampleVehicles) {
        await addVehicle(vehicle);
      }
    } else {
      // Seed to local storage
      const existingVehicles = await getLocalVehicles();
      if (existingVehicles.length === 0) {
        const vehiclesWithIds = sampleVehicles.map((vehicle, index) => ({
          id: 'sample_' + index + '_' + Date.now(),
          ...vehicle
        }));
        await setLocalVehicles(vehiclesWithIds);
        console.log('Sample data seeded to local storage successfully');
      }
    }
  } catch (error) {
    console.error('Error seeding sample data: ', error);
    // Fallback to local storage even if Firebase fails
    const existingVehicles = await getLocalVehicles();
    if (existingVehicles.length === 0) {
      const vehiclesWithIds = sampleVehicles.map((vehicle, index) => ({
        id: 'sample_' + index + '_' + Date.now(),
        ...vehicle
      }));
      await setLocalVehicles(vehiclesWithIds);
      console.log('Sample data seeded to local storage as fallback');
    }
  }
};
