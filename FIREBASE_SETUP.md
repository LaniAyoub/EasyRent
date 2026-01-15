# Firebase Setup Guide

Follow these steps to set up Firebase for your Vehicle Rental App:

## 1. Create a Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add Project" or "Create a project"
3. Enter project name (e.g., "vehicle-rental-app")
4. Choose whether to enable Google Analytics (optional)
5. Click "Create project"

## 2. Set up Firestore Database

1. In your Firebase project, go to "Firestore Database"
2. Click "Create database"
3. Choose "Start in production mode" or "Start in test mode"
   - **Test mode**: For development (data is open to read/write)
   - **Production mode**: For production (requires authentication rules)
4. Choose a location for your database (select closest to your users)

## 3. Configure Firestore Security Rules

For development, you can use these rules (in the Rules tab of Firestore):

```javascript
// Allow read/write access on all documents to any user signed in to the application
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if true;
    }
  }
}
```

⚠️ **Warning**: These rules allow anyone to read/write your database. In production, implement proper security rules.

For production, consider rules like:
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Vehicles can be read by anyone, but only admins can write
    match /vehicles/{vehicleId} {
      allow read: if true;
      allow write: if request.auth != null && request.auth.token.admin == true;
    }
    
    // Rentals can only be accessed by the owner
    match /rentals/{rentalId} {
      allow read, write: if request.auth != null && 
                         request.auth.uid == resource.data.userId;
    }
  }
}
```

## 4. Get Your Firebase Configuration

1. In your Firebase project settings (click the gear icon)
2. Go to "General" tab
3. Scroll down to "Your apps" section
4. Click "Add app" and select the web icon (</>)
5. Enter an app name
6. Copy the Firebase configuration object

It will look like this:
```javascript
const firebaseConfig = {
  apiKey: "AIzaSyC...",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abc123..."
};
```

## 5. Update Your App

1. Open `src/services/firebase.js`
2. Replace the placeholder configuration with your actual Firebase config:

```javascript
// Replace this:
const firebaseConfig = {
  apiKey: "your-api-key",
  authDomain: "your-project-id.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project-id.appspot.com",
  messagingSenderId: "123456789",
  appId: "your-app-id"
};

// With your actual config:
const firebaseConfig = {
  apiKey: "AIzaSyC...",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abc123..."
};
```

## 6. Test the Connection

1. Start your app (`npm start`)
2. The app will automatically seed sample data on first launch
3. Check your Firestore console to see if the `vehicles` collection was created
4. Try making a booking to see if the `rentals` collection is created

## 7. Database Collections Structure

Your Firestore database will have these collections:

### `vehicles` Collection
```javascript
{
  name: "Toyota Yaris",
  type: "car", // "car" | "moto" | "truck"
  pricePerDay: 50,
  image: "https://...",
  seats: 5,
  fuel: "petrol", // "petrol" | "diesel" | "electric"
  transmission: "manual", // "manual" | "automatic"
  description: "..."
}
```

### `rentals` Collection
```javascript
{
  userId: "user_12345",
  vehicleId: "vehicle_doc_id",
  vehicleName: "Toyota Yaris",
  vehicleImage: "https://...",
  startDate: "2025-12-02",
  endDate: "2025-12-04",
  totalDays: 2,
  pricePerDay: 50,
  totalPrice: 100,
  createdAt: "2025-12-02T10:00:00.000Z",
  status: "confirmed"
}
```

## 8. Optional: Set up Authentication

If you want to add user authentication later:

1. In Firebase Console, go to "Authentication"
2. Click "Get started"
3. Enable sign-in methods (Email/Password, Google, etc.)
4. Install Firebase Auth in your app:
   ```bash
   npm install firebase/auth
   ```

## Troubleshooting

### Common Issues:

1. **Permission Denied**: Check your Firestore security rules
2. **Network Error**: Verify your Firebase config is correct
3. **Collection Not Found**: Make sure you've seeded the data (run the app once)

### Testing Firebase Connection:

You can test your Firebase connection by adding this to any component:
```javascript
import { db } from '../services/firebase';
import { collection, getDocs } from 'firebase/firestore';

// Test function
const testFirebase = async () => {
  try {
    const querySnapshot = await getDocs(collection(db, 'vehicles'));
    console.log('Firebase connected! Document count:', querySnapshot.size);
  } catch (error) {
    console.error('Firebase connection failed:', error);
  }
};
```

## Need Help?

- [Firebase Documentation](https://firebase.google.com/docs)
- [Firestore Documentation](https://firebase.google.com/docs/firestore)
- [Firebase Console](https://console.firebase.google.com/)
