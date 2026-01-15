import AsyncStorage from '@react-native-async-storage/async-storage';

// User ID management
export const getUserId = async () => {
  try {
    let userId = await AsyncStorage.getItem('userId');
    if (!userId) {
      userId = 'user_' + Math.random().toString(36).substr(2, 9);
      await AsyncStorage.setItem('userId', userId);
    }
    return userId;
  } catch (error) {
    console.error('Error getting user ID:', error);
    return null;
  }
};

// Store rental history locally as backup
export const storeRentalHistory = async (rentals) => {
  try {
    await AsyncStorage.setItem('rentalHistory', JSON.stringify(rentals));
  } catch (error) {
    console.error('Error storing rental history:', error);
  }
};

export const getRentalHistory = async () => {
  try {
    const history = await AsyncStorage.getItem('rentalHistory');
    return history ? JSON.parse(history) : [];
  } catch (error) {
    console.error('Error getting rental history:', error);
    return [];
  }
};

// App preferences
export const storeAppPreferences = async (preferences) => {
  try {
    await AsyncStorage.setItem('appPreferences', JSON.stringify(preferences));
  } catch (error) {
    console.error('Error storing preferences:', error);
  }
};

export const getAppPreferences = async () => {
  try {
    const preferences = await AsyncStorage.getItem('appPreferences');
    return preferences ? JSON.parse(preferences) : {
      selectedCategory: 'all',
      isFirstLaunch: true
    };
  } catch (error) {
    console.error('Error getting preferences:', error);
    return {
      selectedCategory: 'all',
      isFirstLaunch: true
    };
  }
};
