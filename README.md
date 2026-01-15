# Vehicle Rental App 🚗

A complete vehicle rental application built with React Native, Expo, and Firebase. Users can browse vehicles, make bookings, view rental history, and administrators can manage vehicle inventory.

## Features

### 👤 User Features
- **Browse Vehicles**: View list of available vehicles with filtering
- **Filter by Category**: Car, Motorcycle, Truck categories
- **Vehicle Details**: Detailed information with images and specifications
- **Date Selection**: Interactive calendar for rental period
- **Price Calculation**: Automatic total price calculation
- **Booking Confirmation**: Secure booking with Firebase backend
- **Rental History**: View past and current bookings

### 🛠️ Admin Features
- **Add Vehicles**: Add new vehicles to inventory
- **Edit Vehicles**: Update vehicle information
- **Delete Vehicles**: Remove vehicles from inventory
- **Full CRUD Operations**: Complete vehicle management

## Tech Stack

- **Frontend**: React Native with Expo
- **Backend**: Firebase Firestore
- **Navigation**: React Navigation
- **Storage**: AsyncStorage for local data
- **UI Components**: Custom components with consistent styling
- **Calendar**: React Native Calendars

## Project Structure

```
/src
  /screens
    HomeScreen.js          # Vehicle browsing and filtering
    VehicleDetailsScreen.js # Detailed vehicle information
    BookingScreen.js       # Date selection and booking
    HistoryScreen.js       # Rental history display
    AdminScreen.js         # Admin panel for CRUD operations
  /components
    VehicleCard.js         # Vehicle listing card component
    FilterTabs.js          # Category filter tabs
    LoadingSpinner.js      # Loading indicator
  /services
    firebase.js            # Firebase configuration
    rentalService.js       # API functions for vehicles and bookings
  /utils
    helpers.js             # Utility functions (date, price calculations)
    storage.js             # AsyncStorage management
```

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- Expo CLI
- Firebase project

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd vehicle-rental-app
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Firebase Setup**
   - Create a new Firebase project
   - Enable Firestore database
   - Add your Firebase configuration to `src/services/firebase.js`
   ```javascript
   const firebaseConfig = {
     apiKey: "your-api-key",
     authDomain: "your-project-id.firebaseapp.com",
     projectId: "your-project-id",
     storageBucket: "your-project-id.appspot.com",
     messagingSenderId: "123456789",
     appId: "your-app-id"
   };
   ```

4. **Run the app**
   ```bash
   # For development
   npm start
   
   # For specific platforms
   npm run android
   npm run ios
   npm run web
   ```

### Firebase Database Structure

#### Vehicles Collection
```javascript
{
  id: "auto-generated",
  name: "Toyota Yaris",
  type: "car", // "car" | "moto" | "truck"
  pricePerDay: 50,
  image: "https://image-url.com",
  seats: 5,
  fuel: "petrol", // "petrol" | "diesel" | "electric"
  transmission: "manual", // "manual" | "automatic"
  description: "Vehicle description"
}
```

#### Rentals Collection
```javascript
{
  id: "auto-generated",
  userId: "user_12345",
  vehicleId: "vehicle_id",
  vehicleName: "Toyota Yaris",
  vehicleImage: "https://image-url.com",
  startDate: "2025-12-02",
  endDate: "2025-12-04",
  totalDays: 2,
  pricePerDay: 50,
  totalPrice: 100,
  createdAt: "2025-12-02T10:00:00.000Z",
  status: "confirmed"
}
```

## Usage

### For Users

1. **Browse Vehicles**: Open the app to see available vehicles
2. **Filter**: Use category tabs to filter by vehicle type
3. **View Details**: Tap on a vehicle to see detailed information
4. **Book**: Tap "Rent Now" to start the booking process
5. **Select Dates**: Choose start and end dates using the calendar
6. **Confirm**: Review the booking summary and confirm
7. **View History**: Check the History tab to see your bookings

### For Administrators

1. **Access Admin Panel**: Navigate to the Admin tab
2. **Add Vehicle**: Tap the "+" button to add a new vehicle
3. **Edit Vehicle**: Tap the edit icon on any vehicle card
4. **Delete Vehicle**: Tap the delete icon (confirmation required)
5. **Manage Inventory**: View all vehicles in a list format

## Key Features

### 🎨 UI/UX
- Modern, clean design with consistent color scheme
- Responsive layout for different screen sizes
- Smooth animations and transitions
- Intuitive navigation with bottom tabs

### 🔒 Data Management
- Firebase Firestore for real-time data
- Local storage backup with AsyncStorage
- Automatic data synchronization
- Error handling with user feedback

### 📱 Mobile Features
- Native calendar integration
- Pull-to-refresh functionality
- Optimized images and performance
- Offline capability for viewing history

### 🛡️ Validation & Error Handling
- Date validation (no past dates, end after start)
- Form validation for admin operations
- Network error handling
- User-friendly error messages

## Customization

### Colors
The app uses a consistent color scheme. Main colors are defined in each component:
- Primary: `#2E86AB` (Blue)
- Background: `#f8f9fa` (Light gray)
- Text: `#333` (Dark gray)

### Sample Data
Sample vehicles are automatically added on first app launch. You can modify the sample data in `src/services/rentalService.js`.

### Adding New Features
1. Create new components in `/src/components`
2. Add new screens in `/src/screens`
3. Update navigation in `App.js`
4. Add new Firebase functions in `/src/services`

## Development

### Running in Development
```bash
npm start
```

### Building for Production
```bash
# Android
expo build:android

# iOS (requires Mac)
expo build:ios
```

### Testing
The app includes error handling and user feedback for all operations. Test the following scenarios:

- Add/edit/delete vehicles (Admin)
- Browse and filter vehicles
- Select dates and make bookings
- View booking history
- Network connectivity issues

## Troubleshooting

### Common Issues

1. **Firebase Connection**
   - Ensure your Firebase config is correct
   - Check that Firestore is enabled
   - Verify internet connection

2. **Date Selection**
   - Dates are validated to prevent past dates
   - End date must be after start date
   - Calendar shows available dates only

3. **Image Loading**
   - Sample images use Unsplash URLs
   - Replace with your own image hosting
   - Placeholder images are provided for missing URLs

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support and questions:
- Check the troubleshooting section
- Review Firebase documentation
- Check React Native documentation

---

**Happy Coding!** 🚀
