# Database Setup Guide

This guide will help you set up a real database for your FindMyProfessor application, replacing the mock data with actual data storage.

## 🗄️ Database Options

### 1. **Firebase Firestore** (Recommended)
- **Pros**: Easy integration with existing Firebase Auth, real-time updates, good free tier
- **Cons**: Can get expensive with high usage
- **Best for**: Prototypes, small-medium apps

### 2. **Supabase** (Alternative)
- **Pros**: PostgreSQL-based, great free tier, real-time features
- **Cons**: Learning curve if you're not familiar with PostgreSQL
- **Best for**: More complex queries, larger datasets

### 3. **PlanetScale** (MySQL)
- **Pros**: Serverless MySQL, great performance
- **Cons**: No real-time features out of the box
- **Best for**: Traditional relational data needs

## 🚀 Firebase Firestore Setup

### Step 1: Enable Firestore in Firebase Console

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project
3. In the left sidebar, click **"Firestore Database"**
4. Click **"Create Database"**
5. Choose **"Start in test mode"** (for development)
6. Select a location close to your users
7. Click **"Done"**

### Step 2: Set Up Security Rules

In the Firestore Database section, go to the **"Rules"** tab and add these rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Allow users to read all professors
    match /professors/{professorId} {
      allow read: if true;
      allow write: if false; // Only admins can modify professors
    }
    
    // Allow users to manage their own profile
    match /userProfiles/{profileId} {
      allow read, write: if request.auth != null && 
        request.auth.uid == resource.data.userId;
    }
    
    // Allow users to create messages
    match /messages/{messageId} {
      allow read, write: if request.auth != null && 
        request.auth.uid == resource.data.fromUserId;
    }
  }
}
```

### Step 3: Install Dependencies

The Firebase dependencies should already be installed. If not:

```bash
npm install firebase
```

### Step 4: Seed Initial Data

1. Start your development server:
   ```bash
   npm run dev
   ```

2. Navigate to `http://localhost:3000/admin/seed`

3. Click **"Seed Database"** to populate with initial professor data

## 📊 Database Schema

### Professors Collection
```typescript
interface Professor {
  id?: string
  name: string
  department: string
  college: string
  title: string
  image?: string
  specialties: string[]
  bio: string
  office: string
  email: string
  phone?: string
  website?: string
  researchInterests: string[]
  publications?: string[]
  awards?: string[]
  education?: string[]
  experience?: string[]
  availability: "accepting" | "limited" | "not-accepting"
  maxStudents?: number
  currentStudents?: number
  rating?: number
  reviewCount?: number
  createdAt?: any
  updatedAt?: any
}
```

### User Profiles Collection
```typescript
interface UserProfile {
  id?: string
  userId: string
  name: string
  email: string
  major: string
  year: string
  gpa?: string
  researchInterests: string[]
  courses: string[]
  skills: string[]
  careerGoals?: string
  researchGoals?: string
  previousResearch?: string
  relevantExperience?: string
  languages: string[]
  preferredDepartments: string[]
  locationPreference: "on-campus" | "remote" | "hybrid" | "no-preference"
  timeCommitment: "5-10" | "10-15" | "15-20" | "20+" | "flexible"
  profileComplete: boolean
  createdAt?: any
  updatedAt?: any
}
```

### Messages Collection
```typescript
interface Message {
  id?: string
  fromUserId: string
  toProfessorId: string
  subject: string
  content: string
  status: "sent" | "delivered" | "read"
  createdAt?: any
}
```

## 🔧 Database Functions

The following functions are available in `lib/database.ts`:

### Professors
- `getAllProfessors()` - Get all professors
- `getProfessorById(id)` - Get specific professor
- `searchProfessors(searchTerm, department, specialties)` - Search professors
- `addProfessor(data)` - Add new professor (admin only)
- `updateProfessor(id, updates)` - Update professor (admin only)

### User Profiles
- `getUserProfile(userId)` - Get user profile
- `saveUserProfile(data)` - Create or update user profile

### Messages
- `saveMessage(data)` - Save a message
- `getUserMessages(userId)` - Get user's messages

## 🎯 Getting Real Professor Data

### Option 1: Manual Entry (Small Scale)
1. Use the admin interface to manually add professors
2. Create an admin dashboard for managing professor data
3. Good for small universities or departments

### Option 2: API Integration (Large Scale)
1. **UC Davis Directory API**: If available, integrate with the university's directory
2. **Scraping**: Create a scraper for department websites (with permission)
3. **CSV Import**: Bulk import from university data exports

### Option 3: Professor Self-Registration
1. Allow professors to create their own profiles
2. Implement verification system (email verification, admin approval)
3. Provide profile management tools for professors

## 🔐 Security Considerations

### Firestore Security Rules
- Professors: Read-only for users, write-only for admins
- User Profiles: Users can only access their own profile
- Messages: Users can only access their own messages

### Authentication
- All database operations require Firebase Auth
- User IDs are used to enforce data ownership
- Admin operations should be protected with role-based access

### Data Validation
- Validate all input data before saving
- Use TypeScript interfaces for type safety
- Implement server-side validation for critical operations

## 📈 Performance Optimization

### Indexing
Create composite indexes for common queries:
- `department` + `availability`
- `specialties` + `availability`
- `researchInterests` + `department`

### Pagination
For large datasets, implement pagination:
```typescript
const getProfessorsPaginated = async (limit: number, startAfter?: any) => {
  let q = query(professorsCollection, orderBy("name"), limit(limit))
  if (startAfter) {
    q = query(q, startAfter(startAfter))
  }
  return getDocs(q)
}
```

### Caching
Consider implementing caching for frequently accessed data:
- Use React Query or SWR for client-side caching
- Implement server-side caching for professor data
- Cache search results to reduce database queries

## 🚀 Deployment Considerations

### Environment Variables
Ensure these are set in production:
```env
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
```

### Production Security Rules
Update Firestore rules for production:
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // More restrictive rules for production
    match /professors/{professorId} {
      allow read: if true;
      allow write: if request.auth != null && 
        request.auth.token.admin == true;
    }
    
    match /userProfiles/{profileId} {
      allow read, write: if request.auth != null && 
        request.auth.uid == resource.data.userId;
    }
    
    match /messages/{messageId} {
      allow read, write: if request.auth != null && 
        request.auth.uid == resource.data.fromUserId;
    }
  }
}
```

## 🔄 Migration from Mock Data

1. **Backup**: Export any existing data
2. **Seed**: Use the seed function to populate initial data
3. **Test**: Verify all functionality works with real data
4. **Deploy**: Update production environment
5. **Monitor**: Watch for any issues in production

## 📊 Monitoring and Analytics

### Firestore Usage
- Monitor read/write operations in Firebase Console
- Set up alerts for high usage
- Track query performance

### Application Metrics
- Track user engagement with professor profiles
- Monitor message sending success rates
- Analyze search patterns and popular departments

## 🆘 Troubleshooting

### Common Issues

1. **Permission Denied**: Check Firestore security rules
2. **Quota Exceeded**: Upgrade Firebase plan or optimize queries
3. **Slow Queries**: Add indexes for complex queries
4. **Data Not Loading**: Check network connectivity and Firebase config

### Debug Tools
- Firebase Console: Real-time database viewer
- Browser DevTools: Network tab for API calls
- React DevTools: Component state inspection

## 📚 Additional Resources

- [Firebase Documentation](https://firebase.google.com/docs)
- [Firestore Security Rules](https://firebase.google.com/docs/firestore/security/get-started)
- [Next.js API Routes](https://nextjs.org/docs/api-routes/introduction)
- [TypeScript with Firebase](https://firebase.google.com/docs/firestore/manage-data/add-data#typescript)

---

This setup provides a solid foundation for your FindMyProfessor application with real data storage, proper security, and scalability for future growth. 