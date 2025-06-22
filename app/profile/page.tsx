"use client"

import type React from "react"

import { useState } from "react"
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

export default function ProfilePage() {
  const { user } = useAuth()
  const [isEditing, setIsEditing] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")

  // Mock profile data - in a real app, this would come from your database
  const [profileData, setProfileData] = useState({
    // Basic Info
    major: "Computer Science",
    year: "Junior",
    gpa: "3.75",
    
    // Academic Interests
    researchInterests: ["Machine Learning", "Artificial Intelligence", "Computer Vision"],
    courses: ["CS 161", "MAT 21C", "ECS 36A"],
    skills: ["Python", "JavaScript", "React", "Statistics"],
    
    // Goals
    careerGoals: "I want to pursue a career in AI research and development, potentially in academia or industry research labs.",
    researchGoals: "I'm interested in exploring computer vision applications for autonomous systems and medical imaging.",
    
    // Additional Info
    previousResearch: "Worked on a computer vision project for autonomous vehicle detection during my sophomore year.",
    relevantExperience: "Software engineering internship at a tech startup, TA for CS 10.",
    languages: ["English", "Spanish"],
    
    // Preferences
    preferredDepartments: ["Computer Science", "Engineering"],
    locationPreference: "on-campus",
    timeCommitment: "10-15",
  })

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

  const addItem = (field: keyof typeof profileData, value: string) => {
    if (value.trim() && !profileData[field].includes(value.trim())) {
      setProfileData(prev => ({
        ...prev,
        [field]: [...prev[field], value.trim()]
      }))
    }
  }

  const removeItem = (field: keyof typeof profileData, index: number) => {
    setProfileData(prev => ({
      ...prev,
      [field]: prev[field].filter((_: any, i: number) => i !== index)
    }))
  }

  const handleSave = async () => {
    setIsLoading(true)
    setError("")

    try {
      // Here you would save the profile data to your database
      console.log("Saving profile data:", profileData)
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      setIsEditing(false)
    } catch (err) {
      setError("Failed to save profile")
      console.error(err)
    } finally {
      setIsLoading(false)
    }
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
                          onChange={(e) => setProfileData(prev => ({ ...prev, major: e.target.value }))}
                          className="mt-1"
                        />
                      ) : (
                        <p className="text-sm text-gray-600 mt-1">{profileData.major}</p>
                      )}
                    </div>
                    <div>
                      <Label>Academic Year</Label>
                      {isEditing ? (
                        <Select value={profileData.year} onValueChange={(value) => setProfileData(prev => ({ ...prev, year: value }))}>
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
                        <p className="text-sm text-gray-600 mt-1">{profileData.year}</p>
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
                          value={profileData.gpa}
                          onChange={(e) => setProfileData(prev => ({ ...prev, gpa: e.target.value }))}
                          className="mt-1"
                        />
                      ) : (
                        <p className="text-sm text-gray-600 mt-1">{profileData.gpa}</p>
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
                        <div className="text-sm text-gray-600">Research Interests</div>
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
                  <CardDescription>Your research interests, courses, and skills</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Research Interests */}
                  <div>
                    <Label>Research Interests</Label>
                    {isEditing && (
                      <div className="flex gap-2 mt-2">
                        <Input
                          placeholder="Add research interest"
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
                          placeholder="Add course"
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
                    <Label>Technical Skills</Label>
                    {isEditing && (
                      <div className="flex gap-2 mt-2">
                        <Input
                          placeholder="Add skill"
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
                        value={profileData.careerGoals}
                        onChange={(e) => setProfileData(prev => ({ ...prev, careerGoals: e.target.value }))}
                        className="mt-2"
                        rows={3}
                      />
                    ) : (
                      <p className="text-sm text-gray-600 mt-2">{profileData.careerGoals}</p>
                    )}
                  </div>

                  <div>
                    <Label>Research Goals</Label>
                    {isEditing ? (
                      <Textarea
                        value={profileData.researchGoals}
                        onChange={(e) => setProfileData(prev => ({ ...prev, researchGoals: e.target.value }))}
                        className="mt-2"
                        rows={3}
                      />
                    ) : (
                      <p className="text-sm text-gray-600 mt-2">{profileData.researchGoals}</p>
                    )}
                  </div>

                  <div>
                    <Label>Previous Research Experience</Label>
                    {isEditing ? (
                      <Textarea
                        value={profileData.previousResearch}
                        onChange={(e) => setProfileData(prev => ({ ...prev, previousResearch: e.target.value }))}
                        className="mt-2"
                        rows={3}
                      />
                    ) : (
                      <p className="text-sm text-gray-600 mt-2">{profileData.previousResearch}</p>
                    )}
                  </div>

                  <div>
                    <Label>Relevant Experience</Label>
                    {isEditing ? (
                      <Textarea
                        value={profileData.relevantExperience}
                        onChange={(e) => setProfileData(prev => ({ ...prev, relevantExperience: e.target.value }))}
                        className="mt-2"
                        rows={3}
                      />
                    ) : (
                      <p className="text-sm text-gray-600 mt-2">{profileData.relevantExperience}</p>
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
                  <CardDescription>Your research preferences and requirements</CardDescription>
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
                      <Label>Location Preference</Label>
                      {isEditing ? (
                        <Select value={profileData.locationPreference} onValueChange={(value) => setProfileData(prev => ({ ...prev, locationPreference: value }))}>
                          <SelectTrigger className="mt-2">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="on-campus">On-campus research</SelectItem>
                            <SelectItem value="remote">Remote/Online research</SelectItem>
                            <SelectItem value="hybrid">Hybrid (both)</SelectItem>
                            <SelectItem value="no-preference">No preference</SelectItem>
                          </SelectContent>
                        </Select>
                      ) : (
                        <p className="text-sm text-gray-600 mt-2">
                          {profileData.locationPreference === "on-campus" && "On-campus research"}
                          {profileData.locationPreference === "remote" && "Remote/Online research"}
                          {profileData.locationPreference === "hybrid" && "Hybrid (both)"}
                          {profileData.locationPreference === "no-preference" && "No preference"}
                        </p>
                      )}
                    </div>
                    <div>
                      <Label>Time Commitment</Label>
                      {isEditing ? (
                        <Select value={profileData.timeCommitment} onValueChange={(value) => setProfileData(prev => ({ ...prev, timeCommitment: value }))}>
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