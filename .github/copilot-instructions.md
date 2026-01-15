<!-- Use this file to provide workspace-specific custom instructions to Copilot. For more details, visit https://code.visualstudio.com/docs/copilot/copilot-customization#_use-a-githubcopilotinstructionsmd-file -->

# Vehicle Rental App - React Native with Firebase

This is a complete vehicle rental application built with React Native, Expo, and Firebase. The app allows users to browse vehicles, make bookings, and view rental history, with admin features for CRUD operations.

## Project Structure

- `src/screens/` - All screen components (Home, VehicleDetails, Booking, History, Admin)
- `src/components/` - Reusable UI components (VehicleCard, FilterTabs, LoadingSpinner)
- `src/services/` - Firebase configuration and rental service functions
- `src/utils/` - Helper functions and local storage utilities

## Key Features

### User Features
- Browse vehicles with filtering by category (Car/Moto/Truck)
- View detailed vehicle information
- Select rental dates with calendar interface
- Automatic price calculation
- Confirm bookings with Firebase integration
- View rental history

### Admin Features
- Add new vehicles
- Edit existing vehicles
- Delete vehicles
- Complete CRUD operations

## Tech Stack
- React Native with Expo
- Firebase Firestore for backend
- React Navigation for routing
- AsyncStorage for local data persistence
- React Native Calendars for date selection

## Firebase Setup Required
- Update `src/services/firebase.js` with your Firebase configuration
- Collections: `vehicles` and `rentals`
- Sample data is automatically seeded on first app launch

## Development Guidelines
- All components use consistent styling with the `#2E86AB` color scheme
- Error handling with user-friendly alerts
- Local storage backup for offline functionality
- Responsive design for mobile devices
