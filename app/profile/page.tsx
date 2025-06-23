"use client"

import type React from "react"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { GraduationCap, Edit, Save, X, Plus, Loader2 } from "lucide-react"
import { useAuth } from "@/hooks/useAuth"
import ProtectedRoute from "@/components/ProtectedRoute"
import { getUserProfile, saveUserProfile, type UserProfile } from "@/lib/database"

export default function ProfilePage() {
  const { user } = useAuth()
  const [isEditing, setIsEditing] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [isLoadingProfile, setIsLoadingProfile] = useState(true)
  const [error, setError] = useState("")

  // Profile data from database
  const [profileData, setProfileData] = useState<UserProfile | null>(null)

  // Temporary input states for editing
  const [tempInterest, setTempInterest] = useState("")
  const [tempCourse, setTempCourse] = useState("")
  const [tempSkill, setTempSkill] = useState("")
  const [tempLanguage, setTempLanguage] = useState("")
  const [tempDepartment, setTempDepartment] = useState("")

  const years = ["Freshman", "Sophomore", "Junior", "Senior", "Graduate Student", "Other"]
  const departments = [
    "Computer Science", "Engineering", "Biology", "Chemistry", "Physics", "Mathematics",
    "Psychology", "Economics", "Business", "Arts", "Humanities", "Social Sciences",
    "Agriculture", "Veterinary Medicine", "Medicine", "Law", "Education"
  ]

  // Fetch user profile from database
  useEffect(() => {
    const fetchProfile = async () => {
      if (!user?.uid) return
      
      try {
        setIsLoadingProfile(true)
        const profile = await getUserProfile(user.uid)
        
        if (profile) {
          setProfileData(profile)
        } else {
          // Create default profile structure if none exists
          setProfileData({
            userId: user.uid,
            name: user.displayName || "",
            email: user.email || "",
            major: "",
            year: "",
            gpa: "",
            researchInterests: [],
            courses: [],
            skills: [],
            careerGoals: "",
            researchGoals: "",
            previousResearch: "",
            relevantExperience: "",
            languages: [],
            preferredDepartments: [],
            locationPreference: "no-preference",
            timeCommitment: "10-15",
            profileComplete: false
          })
        }
      } catch (err) {
        console.error("Error fetching profile:", err)
        setError("Failed to load profile")
      } finally {
        setIsLoadingProfile(false)
      }
    }

    fetchProfile()
  }, [user?.uid])

  const addItem = (field: keyof UserProfile, value: string) => {
    if (!profileData) return
    
    if (value.trim() && !profileData[field].includes(value.trim())) {
      setProfileData(prev => prev ? ({
        ...prev,
        [field]: [...prev[field], value.trim()]
      }) : null)
    }
  }

  const removeItem = (field: keyof UserProfile, index: number) => {
    if (!profileData) return
    
    setProfileData(prev => prev ? ({
      ...prev,
      [field]: prev[field].filter((_: any, i: number) => i !== index)
    }) : null)
  }

  const handleSave = async () => {
    if (!profileData || !user?.uid) return
    
    setIsLoading(true)
    setError("")

    try {
      // Clean undefined optional fields before saving
      const cleanProfileData = {
        ...profileData,
        gpa: profileData.gpa || "",
        careerGoals: profileData.careerGoals || "",
        researchGoals: profileData.researchGoals || "",
        previousResearch: profileData.previousResearch || "",
        relevantExperience: profileData.relevantExperience || "",
        languages: profileData.languages || [],
        profileComplete: true
      }

      await saveUserProfile(cleanProfileData)
      setIsEditing(false)
    } catch (err) {
      setError("Failed to save profile")
      console.error(err)
    } finally {
      setIsLoading(false)
    }
  }

  // Show loading state while fetching profile
  if (isLoadingProfile) {
    return (
      <ProtectedRoute>
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
            <p>Loading profile...</p>
          </div>
        </div>
      </ProtectedRoute>
    )
  }

  // Show error state if profile failed to load
  if (!profileData) {
    return (
      <ProtectedRoute>
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <p className="text-red-600 mb-4">Failed to load profile</p>
            <Button onClick={() => window.location.reload()}>Retry</Button>
          </div>
        </div>
      </ProtectedRoute>
    )
  }

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <header className="bg-white border-b sticky top-0 z-50">
          <div className="container mx-auto px-4 py-4 flex items-center justify-between">
            <Link href="/" className="flex items-center space-x-2">
              <GraduationCap className="h-8 w-8 text-blue-600" />
              <h1 className="text-2xl font-bold text-gray-900">FindMyProfessor</h1>
            </Link>
            <nav className="flex items-center space-x-4">
              <Link href="/dashboard">
                <Button variant="ghost">Dashboard</Button>
              </Link>
              <Link href="/profile">
                <Button variant="ghost">Profile</Button>
              </Link>
            </nav>
          </div>
        </header>

        <div className="container mx-auto px-4 py-8 max-w-6xl">
          {/* Page Header */}
          <div className="flex justify-between items-center mb-8">
            <div className="flex items-center gap-3">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Profile</h1>
                <p className="text-gray-600">Manage your academic profile and preferences</p>
              </div>
            </div>
            <Button 
              onClick={() => setIsEditing(!isEditing)}
              variant={isEditing ? "outline" : "default"}
              disabled={isLoading}
            >
              {isEditing ? (
                <>
                  <X className="mr-2 h-4 w-4" />
                  Cancel
                </>
              ) : (
                <>
                  <Edit className="mr-2 h-4 w-4" />
                  Edit Profile
                </>
              )}
            </Button>
          </div>

          {error && (
            <div className="bg-red-50 text-red-700 p-4 rounded-md mb-6">
              {error}
            </div>
          )}

          <Tabs defaultValue="overview" className="space-y-6">
            <TabsList>
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="academic">Academic</TabsTrigger>
              <TabsTrigger value="goals">Goals & Experience</TabsTrigger>
              <TabsTrigger value="preferences">Preferences</TabsTrigger>
            </TabsList>

            {/* Overview Tab */}
            <TabsContent value="overview" className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Basic Information */}
                <Card>
                  <CardHeader>
                    <CardTitle>Basic Information</CardTitle>
                    <CardDescription>Your academic background</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Label>Name</Label>
                      <p className="text-sm text-gray-600 mt-1">{user?.displayName || "Not set"}</p>
                    </div>
                    <div>
                      <Label>Email</Label>
                      <p className="text-sm text-gray-600 mt-1">{user?.email}</p>
                    </div>
                    <div>
                      <Label>Major</Label>
                      {isEditing ? (
                        <Input
                          value={profileData.major}
                          onChange={(e) => setProfileData(prev => prev ? ({ ...prev, major: e.target.value }) : null)}
                          className="mt-1"
                        />
                      ) : (
                        <p className="text-sm text-gray-600 mt-1">{profileData.major || "Not set"}</p>
                      )}
                    </div>
                    <div>
                      <Label>Academic Year</Label>
                      {isEditing ? (
                        <Select value={profileData.year} onValueChange={(value) => setProfileData(prev => prev ? ({ ...prev, year: value }) : null)}>
                          <SelectTrigger className="mt-1">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {years.map((year) => (
                              <SelectItem key={year} value={year}>{year}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      ) : (
                        <p className="text-sm text-gray-600 mt-1">{profileData.year || "Not set"}</p>
                      )}
                    </div>
                    <div>
                      <Label>GPA</Label>
                      {isEditing ? (
                        <Input
                          type="number"
                          step="0.01"
                          min="0"
                          max="4"
                          value={profileData.gpa || ""}
                          onChange={(e) => setProfileData(prev => prev ? ({ ...prev, gpa: e.target.value }) : null)}
                          className="mt-1"
                        />
                      ) : (
                        <p className="text-sm text-gray-600 mt-1">{profileData.gpa || "Not set"}</p>
                      )}
                    </div>
                  </CardContent>
                </Card>

                {/* Quick Stats */}
                <Card>
                  <CardHeader>
                    <CardTitle>Quick Stats</CardTitle>
                    <CardDescription>Your profile summary</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="text-center p-4 bg-blue-50 rounded-lg">
                        <div className="text-2xl font-bold text-blue-600">{profileData.researchInterests.length}</div>
                        <div className="text-sm text-gray-600">Areas of Interest</div>
                      </div>
                      <div className="text-center p-4 bg-green-50 rounded-lg">
                        <div className="text-2xl font-bold text-green-600">{profileData.courses.length}</div>
                        <div className="text-sm text-gray-600">Relevant Courses</div>
                      </div>
                      <div className="text-center p-4 bg-purple-50 rounded-lg">
                        <div className="text-2xl font-bold text-purple-600">{profileData.skills.length}</div>
                        <div className="text-sm text-gray-600">Skills</div>
                      </div>
                      <div className="text-center p-4 bg-orange-50 rounded-lg">
                        <div className="text-2xl font-bold text-orange-600">{profileData.preferredDepartments.length}</div>
                        <div className="text-sm text-gray-600">Preferred Departments</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Academic Tab */}
            <TabsContent value="academic" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Academic Information</CardTitle>
                  <CardDescription>Your interests, courses, and skills</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Areas of Interest */}
                  <div>
                    <Label>Areas of Interest</Label>
                    {isEditing && (
                      <div className="flex gap-2 mt-2">
                        <Input
                          placeholder="Add area of interest (e.g., Machine Learning, Art History, etc.)"
                          value={tempInterest}
                          onChange={(e) => setTempInterest(e.target.value)}
                          onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addItem('researchInterests', tempInterest), setTempInterest(''))}
                        />
                        <Button 
                          type="button" 
                          size="sm"
                          onClick={() => (addItem('researchInterests', tempInterest), setTempInterest(''))}
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                    )}
                    <div className="flex flex-wrap gap-2 mt-2">
                      {profileData.researchInterests.map((interest, index) => (
                        <Badge key={index} variant="secondary" className="gap-1">
                          {interest}
                          {isEditing && (
                            <X 
                              className="h-3 w-3 cursor-pointer" 
                              onClick={() => removeItem('researchInterests', index)}
                            />
                          )}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {/* Courses */}
                  <div>
                    <Label>Relevant Courses</Label>
                    {isEditing && (
                      <div className="flex gap-2 mt-2">
                        <Input
                          placeholder="Add course (e.g., CS 161, MAT 21C)"
                          value={tempCourse}
                          onChange={(e) => setTempCourse(e.target.value)}
                          onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addItem('courses', tempCourse), setTempCourse(''))}
                        />
                        <Button 
                          type="button" 
                          size="sm"
                          onClick={() => (addItem('courses', tempCourse), setTempCourse(''))}
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                    )}
                    <div className="flex flex-wrap gap-2 mt-2">
                      {profileData.courses.map((course, index) => (
                        <Badge key={index} variant="outline" className="gap-1">
                          {course}
                          {isEditing && (
                            <X 
                              className="h-3 w-3 cursor-pointer" 
                              onClick={() => removeItem('courses', index)}
                            />
                          )}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {/* Skills */}
                  <div>
                    <Label>Skills & Competencies</Label>
                    {isEditing && (
                      <div className="flex gap-2 mt-2">
                        <Input
                          placeholder="Add skill (e.g., Python, Writing, Lab Techniques)"
                          value={tempSkill}
                          onChange={(e) => setTempSkill(e.target.value)}
                          onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addItem('skills', tempSkill), setTempSkill(''))}
                        />
                        <Button 
                          type="button" 
                          size="sm"
                          onClick={() => (addItem('skills', tempSkill), setTempSkill(''))}
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                    )}
                    <div className="flex flex-wrap gap-2 mt-2">
                      {profileData.skills.map((skill, index) => (
                        <Badge key={index} variant="secondary" className="gap-1">
                          {skill}
                          {isEditing && (
                            <X 
                              className="h-3 w-3 cursor-pointer" 
                              onClick={() => removeItem('skills', index)}
                            />
                          )}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Goals & Experience Tab */}
            <TabsContent value="goals" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Goals & Experience</CardTitle>
                  <CardDescription>Your career goals and relevant experience</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <Label>Career Goals</Label>
                    {isEditing ? (
                      <Textarea
                        value={profileData.careerGoals || ""}
                        onChange={(e) => setProfileData(prev => prev ? ({ ...prev, careerGoals: e.target.value }) : null)}
                        className="mt-2"
                        rows={3}
                        placeholder="What are your career aspirations? (e.g., industry, academia, entrepreneurship, etc.)"
                      />
                    ) : (
                      <p className="text-sm text-gray-600 mt-2">{profileData.careerGoals || "Not set"}</p>
                    )}
                  </div>

                  <div>
                    <Label>Academic Goals</Label>
                    {isEditing ? (
                      <Textarea
                        value={profileData.researchGoals || ""}
                        onChange={(e) => setProfileData(prev => prev ? ({ ...prev, researchGoals: e.target.value }) : null)}
                        className="mt-2"
                        rows={3}
                        placeholder="What are your academic goals? (e.g., specific projects, learning objectives, etc.)"
                      />
                    ) : (
                      <p className="text-sm text-gray-600 mt-2">{profileData.researchGoals || "Not set"}</p>
                    )}
                  </div>

                  <div>
                    <Label>Previous Experience</Label>
                    {isEditing ? (
                      <Textarea
                        value={profileData.previousResearch || ""}
                        onChange={(e) => setProfileData(prev => prev ? ({ ...prev, previousResearch: e.target.value }) : null)}
                        className="mt-2"
                        rows={3}
                        placeholder="Describe any relevant experience (projects, internships, coursework, etc.)"
                      />
                    ) : (
                      <p className="text-sm text-gray-600 mt-2">{profileData.previousResearch || "Not set"}</p>
                    )}
                  </div>

                  <div>
                    <Label>Additional Experience</Label>
                    {isEditing ? (
                      <Textarea
                        value={profileData.relevantExperience || ""}
                        onChange={(e) => setProfileData(prev => prev ? ({ ...prev, relevantExperience: e.target.value }) : null)}
                        className="mt-2"
                        rows={3}
                        placeholder="Any other relevant experience or activities (clubs, volunteering, etc.)"
                      />
                    ) : (
                      <p className="text-sm text-gray-600 mt-2">{profileData.relevantExperience || "Not set"}</p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Preferences Tab */}
            <TabsContent value="preferences" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Preferences</CardTitle>
                  <CardDescription>Your preferences for connecting with professors</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Preferred Departments */}
                  <div>
                    <Label>Preferred Departments</Label>
                    {isEditing && (
                      <div className="flex gap-2 mt-2">
                        <Select value={tempDepartment} onValueChange={setTempDepartment}>
                          <SelectTrigger className="flex-1">
                            <SelectValue placeholder="Select department" />
                          </SelectTrigger>
                          <SelectContent>
                            {departments.map((dept) => (
                              <SelectItem key={dept} value={dept}>{dept}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <Button 
                          type="button" 
                          size="sm"
                          onClick={() => (addItem('preferredDepartments', tempDepartment), setTempDepartment(''))}
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                    )}
                    <div className="flex flex-wrap gap-2 mt-2">
                      {profileData.preferredDepartments.map((dept, index) => (
                        <Badge key={index} variant="outline" className="gap-1">
                          {dept}
                          {isEditing && (
                            <X 
                              className="h-3 w-3 cursor-pointer" 
                              onClick={() => removeItem('preferredDepartments', index)}
                            />
                          )}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label>Meeting Preference</Label>
                      {isEditing ? (
                        <Select value={profileData.locationPreference} onValueChange={(value) => setProfileData(prev => prev ? ({ ...prev, locationPreference: value as any }) : null)}>
                          <SelectTrigger className="mt-2">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="on-campus">On-campus meetings</SelectItem>
                            <SelectItem value="remote">Remote/Online meetings</SelectItem>
                            <SelectItem value="hybrid">Hybrid (both)</SelectItem>
                            <SelectItem value="no-preference">No preference</SelectItem>
                          </SelectContent>
                        </Select>
                      ) : (
                        <p className="text-sm text-gray-600 mt-2">
                          {profileData.locationPreference === "on-campus" && "On-campus meetings"}
                          {profileData.locationPreference === "remote" && "Remote/Online meetings"}
                          {profileData.locationPreference === "hybrid" && "Hybrid (both)"}
                          {profileData.locationPreference === "no-preference" && "No preference"}
                        </p>
                      )}
                    </div>
                    <div>
                      <Label>Time Commitment</Label>
                      {isEditing ? (
                        <Select value={profileData.timeCommitment} onValueChange={(value) => setProfileData(prev => prev ? ({ ...prev, timeCommitment: value as any }) : null)}>
                          <SelectTrigger className="mt-2">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="5-10">5-10 hours/week</SelectItem>
                            <SelectItem value="10-15">10-15 hours/week</SelectItem>
                            <SelectItem value="15-20">15-20 hours/week</SelectItem>
                            <SelectItem value="20+">20+ hours/week</SelectItem>
                            <SelectItem value="flexible">Flexible</SelectItem>
                          </SelectContent>
                        </Select>
                      ) : (
                        <p className="text-sm text-gray-600 mt-2">
                          {profileData.timeCommitment === "5-10" && "5-10 hours/week"}
                          {profileData.timeCommitment === "10-15" && "10-15 hours/week"}
                          {profileData.timeCommitment === "15-20" && "15-20 hours/week"}
                          {profileData.timeCommitment === "20+" && "20+ hours/week"}
                          {profileData.timeCommitment === "flexible" && "Flexible"}
                        </p>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          {/* Save Button */}
          {isEditing && (
            <div className="flex justify-end mt-6">
              <Button onClick={handleSave} disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="mr-2 h-4 w-4" />
                    Save Changes
                  </>
                )}
              </Button>
            </div>
          )}
        </div>
      </div>
    </ProtectedRoute>
  )
} 