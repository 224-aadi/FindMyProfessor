# Firebase Authentication Setup Guide

This guide will help you set up Firebase Authentication for your FindMyProfessor application.

## 1. Create a Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Create a project" or "Add project"
3. Enter a project name (e.g., "findmyprofessor")
4. Choose whether to enable Google Analytics (optional)
5. Click "Create project"

## 2. Enable Authentication

1. In your Firebase project, go to "Authentication" in the left sidebar
2. Click "Get started"
3. Go to the "Sign-in method" tab
4. Enable "Email/Password" authentication:
   - Click on "Email/Password"
   - Toggle "Enable"
   - Click "Save"

## 3. Get Firebase Configuration

1. In your Firebase project, click the gear icon (⚙️) next to "Project Overview"
2. Select "Project settings"
3. Scroll down to "Your apps" section
4. Click the web icon (</>)
5. Register your app with a nickname (e.g., "FindMyProfessor Web")
6. Copy the configuration object

## 4. Set Up Environment Variables

1. Create a `.env.local` file in your project root
2. Add the following variables with your Firebase configuration values:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key_here
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project_id.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
```

## 5. Install Dependencies

The Firebase dependency has already been installed. If you need to reinstall:

```bash
npm install firebase
```

## 6. Usage

### Protecting Routes

Wrap your protected pages with the `ProtectedRoute` component:

```tsx
import ProtectedRoute from "@/components/ProtectedRoute"

export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <div>Your protected content here</div>
    </ProtectedRoute>
  )
}
```

### Using Authentication in Components

Use the `useAuth` hook to access authentication state:

```tsx
import { useAuth } from "@/hooks/useAuth"

export default function MyComponent() {
  const { user, loading, isAuthenticated } = useAuth()

  if (loading) return <div>Loading...</div>
  
  if (!isAuthenticated) return <div>Please sign in</div>

  return <div>Welcome, {user?.displayName}!</div>
}
```

### Sign Out

```tsx
import { signOutWithFirebase } from "@/lib/firebase-auth"

const handleSignOut = async () => {
  const result = await signOutWithFirebase()
  if (result.success) {
    // Redirect to home page or sign in page
    router.push("/")
  }
}
```

## 7. Features Included

- ✅ Email/Password authentication
- ✅ User registration with name and user type
- ✅ Automatic session management
- ✅ Protected routes
- ✅ Authentication state management
- ✅ Sign out functionality
- ✅ Error handling for common auth errors

## 8. Security Rules (Optional)

If you plan to use Firestore for storing user data, you can set up security rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

## 9. Testing

1. Start your development server: `npm run dev`
2. Navigate to `/auth/signup` to create a new account
3. Navigate to `/auth/signin` to sign in with existing credentials
4. Try accessing protected routes to verify authentication works

## 10. Troubleshooting

### Common Issues

1. **"Firebase App named '[DEFAULT]' already exists"**
   - This is normal and handled by the configuration

2. **Authentication not working**
   - Check that all environment variables are set correctly
   - Verify that Email/Password authentication is enabled in Firebase Console

3. **TypeScript errors**
   - Make sure you have the latest Firebase types installed
   - Check that your `tsconfig.json` includes the necessary configurations

### Getting Help

- [Firebase Documentation](https://firebase.google.com/docs)
- [Firebase Auth Documentation](https://firebase.google.com/docs/auth)
- [Next.js Documentation](https://nextjs.org/docs) 