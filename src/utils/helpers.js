// Date utilities
export const formatDate = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
};

export const calculateDaysDifference = (startDate, endDate) => {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const diffTime = Math.abs(end - start);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays === 0 ? 1 : diffDays; // Minimum 1 day
};

export const calculatePrice = (startDate, endDate, pricePerDay) => {
  const days = calculateDaysDifference(startDate, endDate);
  return days * pricePerDay;
};

// Validation utilities
export const validateDates = (startDate, endDate) => {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0); // Reset time part for comparison

  if (start < today) {
    return { isValid: false, error: "Start date cannot be in the past" };
  }

  if (end <= start) {
    return { isValid: false, error: "End date must be after start date" };
  }

  return { isValid: true, error: null };
};

// Generate unique user ID (for demo purposes)
export const generateUserId = () => {
  return 'user_' + Math.random().toString(36).substr(2, 9);
};

// Format currency
export const formatCurrency = (amount) => {
  return `$${amount.toFixed(2)}`;
};

// Vehicle type labels
export const getVehicleTypeLabel = (type) => {
  const labels = {
    car: 'Car',
    moto: 'Motorcycle',
    truck: 'Truck/Van'
  };
  return labels[type] || type;
};
