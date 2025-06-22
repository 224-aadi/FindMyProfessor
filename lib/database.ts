import { 
  collection, 
  doc, 
  getDocs, 
  getDoc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy, 
  limit,
  serverTimestamp,
  DocumentData,
  QueryDocumentSnapshot
} from "firebase/firestore"
import { db } from "./firebase"

// Types
export interface Professor {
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

export interface UserProfile {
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

export interface Message {
  id?: string
  fromUserId: string
  toProfessorId: string
  subject: string
  content: string
  status: "sent" | "delivered" | "read"
  createdAt?: any
}

// Professors Collection
export const professorsCollection = collection(db, "professors")

// Get all professors
export const getAllProfessors = async (): Promise<Professor[]> => {
  try {
    const querySnapshot = await getDocs(professorsCollection)
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as Professor[]
  } catch (error) {
    console.error("Error getting professors:", error)
    throw error
  }
}

// Get professor by ID
export const getProfessorById = async (id: string): Promise<Professor | null> => {
  try {
    const docRef = doc(professorsCollection, id)
    const docSnap = await getDoc(docRef)
    
    if (docSnap.exists()) {
      return {
        id: docSnap.id,
        ...docSnap.data()
      } as Professor
    } else {
      return null
    }
  } catch (error) {
    console.error("Error getting professor:", error)
    throw error
  }
}

// Search professors
export const searchProfessors = async (
  searchTerm?: string,
  department?: string,
  specialties?: string[]
): Promise<Professor[]> => {
  try {
    let q = query(professorsCollection)
    
    // Add filters
    if (department && department !== "all") {
      q = query(q, where("department", "==", department))
    }
    
    if (specialties && specialties.length > 0) {
      q = query(q, where("specialties", "array-contains-any", specialties))
    }
    
    const querySnapshot = await getDocs(q)
    let professors = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as Professor[]
    
    // Client-side search if searchTerm is provided
    if (searchTerm) {
      const term = searchTerm.toLowerCase()
      professors = professors.filter(prof => 
        prof.name.toLowerCase().includes(term) ||
        prof.department.toLowerCase().includes(term) ||
        prof.specialties.some(specialty => specialty.toLowerCase().includes(term)) ||
        prof.researchInterests.some(interest => interest.toLowerCase().includes(term))
      )
    }
    
    return professors
  } catch (error) {
    console.error("Error searching professors:", error)
    throw error
  }
}

// Add new professor (admin only)
export const addProfessor = async (professorData: Omit<Professor, "id" | "createdAt" | "updatedAt">): Promise<string> => {
  try {
    const docRef = await addDoc(professorsCollection, {
      ...professorData,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    })
    return docRef.id
  } catch (error) {
    console.error("Error adding professor:", error)
    throw error
  }
}

// Update professor (admin only)
export const updateProfessor = async (id: string, updates: Partial<Professor>): Promise<void> => {
  try {
    const docRef = doc(professorsCollection, id)
    await updateDoc(docRef, {
      ...updates,
      updatedAt: serverTimestamp()
    })
  } catch (error) {
    console.error("Error updating professor:", error)
    throw error
  }
}

// User Profiles Collection
export const userProfilesCollection = collection(db, "userProfiles")

// Get user profile
export const getUserProfile = async (userId: string): Promise<UserProfile | null> => {
  try {
    const q = query(userProfilesCollection, where("userId", "==", userId))
    const querySnapshot = await getDocs(q)
    
    if (!querySnapshot.empty) {
      const doc = querySnapshot.docs[0]
      return {
        id: doc.id,
        ...doc.data()
      } as UserProfile
    } else {
      return null
    }
  } catch (error) {
    console.error("Error getting user profile:", error)
    throw error
  }
}

// Create or update user profile
export const saveUserProfile = async (profileData: Omit<UserProfile, "id" | "createdAt" | "updatedAt">): Promise<string> => {
  try {
    const existingProfile = await getUserProfile(profileData.userId)
    
    if (existingProfile) {
      // Update existing profile
      const docRef = doc(userProfilesCollection, existingProfile.id)
      await updateDoc(docRef, {
        ...profileData,
        updatedAt: serverTimestamp()
      })
      return existingProfile.id
    } else {
      // Create new profile
      const docRef = await addDoc(userProfilesCollection, {
        ...profileData,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      })
      return docRef.id
    }
  } catch (error) {
    console.error("Error saving user profile:", error)
    throw error
  }
}

// Messages Collection
export const messagesCollection = collection(db, "messages")

// Save message
export const saveMessage = async (messageData: Omit<Message, "id" | "createdAt">): Promise<string> => {
  try {
    const docRef = await addDoc(messagesCollection, {
      ...messageData,
      createdAt: serverTimestamp()
    })
    return docRef.id
  } catch (error) {
    console.error("Error saving message:", error)
    throw error
  }
}

// Get user's messages
export const getUserMessages = async (userId: string): Promise<Message[]> => {
  try {
    const q = query(
      messagesCollection, 
      where("fromUserId", "==", userId),
      orderBy("createdAt", "desc")
    )
    const querySnapshot = await getDocs(q)
    
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as Message[]
  } catch (error) {
    console.error("Error getting user messages:", error)
    throw error
  }
}

// Utility function to seed initial data
export const seedInitialData = async () => {
  const initialProfessors: Omit<Professor, "id" | "createdAt" | "updatedAt">[] = [
    {
      name: "Dr. Sarah Chen",
      department: "Computer Science",
      college: "College of Engineering",
      title: "Professor of Machine Learning",
      image: "/placeholder.svg?height=64&width=64",
      specialties: ["AI", "Machine Learning", "Agricultural Technology"],
      bio: "Leading research in AI applications for sustainable agriculture and precision farming at UC Davis.",
      office: "Kemper Hall 3053",
      email: "schen@ucdavis.edu",
      phone: "(530) 752-1234",
      website: "https://www.cs.ucdavis.edu/~schen",
      researchInterests: ["Computer Vision", "Deep Learning", "Precision Agriculture"],
      publications: [
        "Chen, S. et al. (2023). AI-driven crop monitoring systems. Nature AI.",
        "Chen, S. et al. (2022). Machine learning for sustainable farming. Science."
      ],
      awards: ["NSF CAREER Award", "UC Davis Distinguished Professor"],
      education: ["Ph.D. Computer Science, Stanford University", "M.S. Computer Science, MIT"],
      experience: ["Senior Research Scientist, Google AI", "Assistant Professor, UC Berkeley"],
      availability: "accepting",
      maxStudents: 3,
      currentStudents: 1,
      rating: 4.8,
      reviewCount: 12
    },
    {
      name: "Dr. Michael Rodriguez",
      department: "Plant Sciences",
      college: "College of Agricultural & Environmental Sciences",
      title: "Associate Professor of Plant Biotechnology",
      image: "/placeholder.svg?height=64&width=64",
      specialties: ["Plant Genetics", "CRISPR", "Sustainable Agriculture"],
      bio: "Pioneering gene editing research for drought-resistant crops and sustainable farming practices.",
      office: "Plant & Environmental Sciences 2240",
      email: "mrodriguez@ucdavis.edu",
      phone: "(530) 752-5678",
      website: "https://www.plantsciences.ucdavis.edu/~mrodriguez",
      researchInterests: ["Gene Editing", "Crop Improvement", "Climate Resilience"],
      publications: [
        "Rodriguez, M. et al. (2023). CRISPR applications in crop breeding. Plant Cell.",
        "Rodriguez, M. et al. (2022). Drought resistance in wheat. Nature Plants."
      ],
      awards: ["USDA Early Career Award", "UC Davis Chancellor's Fellow"],
      education: ["Ph.D. Plant Biology, UC Berkeley", "B.S. Biology, UCLA"],
      experience: ["Postdoc, UC Davis", "Research Scientist, Monsanto"],
      availability: "limited",
      maxStudents: 2,
      currentStudents: 2,
      rating: 4.6,
      reviewCount: 8
    },
    {
      name: "Dr. Emily Johnson",
      department: "Psychology",
      college: "College of Letters & Science",
      title: "Professor of Cognitive Psychology",
      image: "/placeholder.svg?height=64&width=64",
      specialties: ["Cognitive Science", "Learning Psychology", "Educational Research"],
      bio: "Researching human learning processes and their applications in educational technology.",
      office: "Social Sciences & Humanities 3210",
      email: "ejohnson@ucdavis.edu",
      phone: "(530) 752-9012",
      website: "https://www.psychology.ucdavis.edu/~ejohnson",
      researchInterests: ["Learning Theory", "Educational Technology", "Cognitive Development"],
      publications: [
        "Johnson, E. et al. (2023). Digital learning environments. Psychological Science.",
        "Johnson, E. et al. (2022). Cognitive load in online education. Educational Psychology."
      ],
      awards: ["APA Distinguished Scientist Award", "UC Davis Teaching Award"],
      education: ["Ph.D. Psychology, Harvard University", "B.A. Psychology, Yale University"],
      experience: ["Associate Professor, Stanford", "Research Fellow, MIT"],
      availability: "accepting",
      maxStudents: 4,
      currentStudents: 2,
      rating: 4.9,
      reviewCount: 15
    },
    {
      name: "Dr. James Wilson",
      department: "Veterinary Medicine",
      college: "School of Veterinary Medicine",
      title: "Professor of Animal Health",
      image: "/placeholder.svg?height=64&width=64",
      specialties: ["Animal Health", "Veterinary Research", "One Health"],
      bio: "Leading veterinary research in animal health and zoonotic disease prevention.",
      office: "Veterinary Medicine Teaching Hospital",
      email: "jwilson@ucdavis.edu",
      phone: "(530) 752-3456",
      website: "https://www.vetmed.ucdavis.edu/~jwilson",
      researchInterests: ["Zoonotic Diseases", "Animal Welfare", "Public Health"],
      publications: [
        "Wilson, J. et al. (2023). Emerging zoonotic threats. Veterinary Research.",
        "Wilson, J. et al. (2022). Animal welfare assessment methods. Animal Welfare."
      ],
      awards: ["AVMA Research Award", "UC Davis Excellence in Research"],
      education: ["DVM, UC Davis", "Ph.D. Veterinary Medicine, UC Davis"],
      experience: ["Clinical Professor, UC Davis", "Research Veterinarian, USDA"],
      availability: "accepting",
      maxStudents: 3,
      currentStudents: 1,
      rating: 4.7,
      reviewCount: 10
    },
    {
      name: "Dr. Lisa Thompson",
      department: "Chemistry",
      college: "College of Letters & Science",
      title: "Associate Professor of Environmental Chemistry",
      image: "/placeholder.svg?height=64&width=64",
      specialties: ["Environmental Chemistry", "Analytical Chemistry", "Water Quality"],
      bio: "Researching environmental contaminants and developing analytical methods for water quality assessment.",
      office: "Chemistry Building 2120",
      email: "lthompson@ucdavis.edu",
      phone: "(530) 752-7890",
      website: "https://www.chemistry.ucdavis.edu/~lthompson",
      researchInterests: ["Water Contamination", "Analytical Methods", "Environmental Monitoring"],
      publications: [
        "Thompson, L. et al. (2023). Novel methods for detecting microplastics in water. Environmental Science & Technology.",
        "Thompson, L. et al. (2022). Chemical analysis of agricultural runoff. Journal of Environmental Chemistry."
      ],
      awards: ["ACS Young Investigator Award", "UC Davis Chancellor's Fellow"],
      education: ["Ph.D. Chemistry, UC Berkeley", "B.S. Chemistry, UC San Diego"],
      experience: ["Postdoc, Stanford University", "Research Chemist, EPA"],
      availability: "accepting",
      maxStudents: 2,
      currentStudents: 0,
      rating: 4.5,
      reviewCount: 6
    }
  ]

  try {
    // Check if data already exists
    const existingProfessors = await getAllProfessors()
    if (existingProfessors.length > 0) {
      console.log("Database already has professors, skipping seed")
      return
    }

    // Add professors
    for (const professor of initialProfessors) {
      await addProfessor(professor)
    }
    
    console.log("Successfully seeded initial professor data")
  } catch (error) {
    console.error("Error seeding data:", error)
    throw error
  }
}

// Add a single new professor to existing database
export const addNewProfessor = async () => {
  const newProfessor: Omit<Professor, "id" | "createdAt" | "updatedAt"> = {
    name: "Dr. Lisa Thompson",
    department: "Chemistry",
    college: "College of Letters & Science",
    title: "Associate Professor of Environmental Chemistry",
    image: "/placeholder.svg?height=64&width=64",
    specialties: ["Environmental Chemistry", "Analytical Chemistry", "Water Quality"],
    bio: "Researching environmental contaminants and developing analytical methods for water quality assessment.",
    office: "Chemistry Building 2120",
    email: "lthompson@ucdavis.edu",
    phone: "(530) 752-7890",
    website: "https://www.chemistry.ucdavis.edu/~lthompson",
    researchInterests: ["Water Contamination", "Analytical Methods", "Environmental Monitoring"],
    publications: [
      "Thompson, L. et al. (2023). Novel methods for detecting microplastics in water. Environmental Science & Technology.",
      "Thompson, L. et al. (2022). Chemical analysis of agricultural runoff. Journal of Environmental Chemistry."
    ],
    awards: ["ACS Young Investigator Award", "UC Davis Chancellor's Fellow"],
    education: ["Ph.D. Chemistry, UC Berkeley", "B.S. Chemistry, UC San Diego"],
    experience: ["Postdoc, Stanford University", "Research Chemist, EPA"],
    availability: "accepting",
    maxStudents: 2,
    currentStudents: 0,
    rating: 4.5,
    reviewCount: 6
  }

  try {
    // Check if professor already exists
    const existingProfessors = await getAllProfessors()
    const professorExists = existingProfessors.some(prof => 
      prof.name === newProfessor.name && prof.department === newProfessor.department
    )
    
    if (professorExists) {
      console.log("Professor already exists in database")
      return
    }

    // Add the new professor
    await addProfessor(newProfessor)
    console.log("Successfully added new professor: Dr. Lisa Thompson")
  } catch (error) {
    console.error("Error adding new professor:", error)
    throw error
  }
} 