"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { GraduationCap, Loader2, Plus, X } from "lucide-react"
import { useAuth } from "@/hooks/useAuth"
import ProtectedRoute from "@/components/ProtectedRoute"
import { saveUserProfile, UserProfile } from "@/lib/database"

export default function ProfileSetupPage() {
  const router = useRouter()
  const { user } = useAuth()
  const [isLoading, setIsLoading] = useState(false)
  const [currentStep, setCurrentStep] = useState(1)
  const [error, setError] = useState("")

  // Profile data
  const [profileData, setProfileData] = useState({
    // Basic Info
    major: "",
    year: "",
    gpa: "",
    
    // Academic Interests
    researchInterests: [] as string[],
    courses: [] as string[],
    skills: [] as string[],
    
    // Goals
    careerGoals: "",
    researchGoals: "",
    
    // Additional Info
    previousResearch: "",
    relevantExperience: "",
    languages: [] as string[],
    
    // Preferences
    preferredDepartments: [] as string[],
    locationPreference: "",
    timeCommitment: "",
  })

  // Temporary input states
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

  const handleSubmit = async () => {
    if (!user) {
      setError("User not authenticated")
      return
    }

    setIsLoading(true)
    setError("")

    try {
      // Prepare profile data for database
      const userProfileData: Omit<UserProfile, "id" | "createdAt" | "updatedAt"> = {
        userId: user.uid,
        name: user.displayName || "Unknown",
        email: user.email || "",
        major: profileData.major,
        year: profileData.year,
        gpa: profileData.gpa || undefined,
        researchInterests: profileData.researchInterests,
        courses: profileData.courses,
        skills: profileData.skills,
        careerGoals: profileData.careerGoals || undefined,
        researchGoals: profileData.researchGoals || undefined,
        previousResearch: profileData.previousResearch || undefined,
        relevantExperience: profileData.relevantExperience || undefined,
        languages: profileData.languages,
        preferredDepartments: profileData.preferredDepartments,
        locationPreference: profileData.locationPreference as any || "no-preference",
        timeCommitment: profileData.timeCommitment as any || "flexible",
        profileComplete: true
      }

      // Remove undefined optional fields before saving
      const cleanedProfileData = { ...userProfileData }
      if (cleanedProfileData.gpa === undefined) delete cleanedProfileData.gpa
      if (cleanedProfileData.careerGoals === undefined) delete cleanedProfileData.careerGoals
      if (cleanedProfileData.researchGoals === undefined) delete cleanedProfileData.researchGoals
      if (cleanedProfileData.previousResearch === undefined) delete cleanedProfileData.previousResearch
      if (cleanedProfileData.relevantExperience === undefined) delete cleanedProfileData.relevantExperience

      // Save to database
      await saveUserProfile(cleanedProfileData)
      
      // Redirect to dashboard after profile setup
      router.push("/dashboard")
    } catch (err) {
      setError("Failed to save profile")
      console.error(err)
    } finally {
      setIsLoading(false)
    }
  }

  const nextStep = () => {
    if (currentStep < 4) {
      setCurrentStep(currentStep + 1)
    }
  }

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
    }
  }

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="container mx-auto px-4 max-w-4xl">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="flex justify-center items-center gap-2 mb-4">
              <GraduationCap className="h-8 w-8 text-blue-600" />
              <h1 className="text-3xl font-bold text-gray-900">Complete Your Profile</h1>
            </div>
            <p className="text-gray-600">Help us match you with the right professors</p>
          </div>

          {/* Progress Bar */}
          <div className="mb-8">
            <div className="flex justify-between mb-2">
              <span className="text-sm font-medium">Step {currentStep} of 4</span>
              <span className="text-sm text-gray-500">{Math.round((currentStep / 4) * 100)}% Complete</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-blue-600 h-2 rounded-full transition-all duration-300" 
                style={{ width: `${(currentStep / 4) * 100}%` }}
              ></div>
            </div>
          </div>

          {/* Step Content */}
          <Card>
            <CardHeader>
              <CardTitle>
                {currentStep === 1 && "Basic Information"}
                {currentStep === 2 && "Academic Interests"}
                {currentStep === 3 && "Goals & Experience"}
                {currentStep === 4 && "Preferences"}
              </CardTitle>
              <CardDescription>
                {currentStep === 1 && "Tell us about your academic background"}
                {currentStep === 2 && "What are you interested in studying?"}
                {currentStep === 3 && "What are your goals and experience?"}
                {currentStep === 4 && "How can we best help you?"}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {error && <div className="bg-red-50 text-red-700 p-3 rounded-md text-sm">{error}</div>}

              {/* Step 1: Basic Information */}
              {currentStep === 1 && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="major">Major/Field of Study</Label>
                      <Input
                        id="major"
                        placeholder="e.g., Computer Science"
                        value={profileData.major}
                        onChange={(e) => setProfileData(prev => ({ ...prev, major: e.target.value }))}
                      />
                    </div>
                    <div>
                      <Label htmlFor="year">Academic Year</Label>
                      <Select value={profileData.year} onValueChange={(value) => setProfileData(prev => ({ ...prev, year: value }))}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select your year" />
                        </SelectTrigger>
                        <SelectContent>
                          {years.map((year) => (
                            <SelectItem key={year} value={year}>{year}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="gpa">GPA (Optional)</Label>
                    <Input
                      id="gpa"
                      type="number"
                      step="0.01"
                      min="0"
                      max="4"
                      placeholder="e.g., 3.75"
                      value={profileData.gpa}
                      onChange={(e) => setProfileData(prev => ({ ...prev, gpa: e.target.value }))}
                    />
                  </div>
                </div>
              )}

              {/* Step 2: Academic Interests */}
              {currentStep === 2 && (
                <div className="space-y-6">
                  <div>
                    <Label>Areas of Interest</Label>
                    <div className="flex gap-2 mt-2">
                      <Input
                        placeholder="e.g., Machine Learning, Art History, Environmental Science"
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
                    <div className="flex flex-wrap gap-2 mt-2">
                      {profileData.researchInterests.map((interest, index) => (
                        <Badge key={index} variant="secondary" className="gap-1">
                          {interest}
                          <X 
                            className="h-3 w-3 cursor-pointer" 
                            onClick={() => removeItem('researchInterests', index)}
                          />
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div>
                    <Label>Relevant Courses</Label>
                    <div className="flex gap-2 mt-2">
                      <Input
                        placeholder="e.g., CS 161, MAT 21C, ART 001"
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
                    <div className="flex flex-wrap gap-2 mt-2">
                      {profileData.courses.map((course, index) => (
                        <Badge key={index} variant="outline" className="gap-1">
                          {course}
                          <X 
                            className="h-3 w-3 cursor-pointer" 
                            onClick={() => removeItem('courses', index)}
                          />
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div>
                    <Label>Skills & Competencies</Label>
                    <div className="flex gap-2 mt-2">
                      <Input
                        placeholder="e.g., Python, Writing, Lab Techniques, Public Speaking"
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
                    <div className="flex flex-wrap gap-2 mt-2">
                      {profileData.skills.map((skill, index) => (
                        <Badge key={index} variant="secondary" className="gap-1">
                          {skill}
                          <X 
                            className="h-3 w-3 cursor-pointer" 
                            onClick={() => removeItem('skills', index)}
                          />
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Step 3: Goals & Experience */}
              {currentStep === 3 && (
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="careerGoals">Career Goals</Label>
                    <Textarea
                      id="careerGoals"
                      placeholder="What are your career aspirations? (e.g., Graduate school, Industry, Entrepreneurship, Academia)"
                      value={profileData.careerGoals}
                      onChange={(e) => setProfileData(prev => ({ ...prev, careerGoals: e.target.value }))}
                      rows={3}
                    />
                  </div>
                  <div>
                    <Label htmlFor="researchGoals">Academic Goals</Label>
                    <Textarea
                      id="researchGoals"
                      placeholder="What are your academic goals? (e.g., specific projects, learning objectives, areas you want to explore)"
                      value={profileData.researchGoals}
                      onChange={(e) => setProfileData(prev => ({ ...prev, researchGoals: e.target.value }))}
                      rows={3}
                    />
                  </div>
                  <div>
                    <Label htmlFor="previousResearch">Previous Experience</Label>
                    <Textarea
                      id="previousResearch"
                      placeholder="Describe any relevant experience (projects, internships, coursework, volunteer work, etc.)"
                      value={profileData.previousResearch}
                      onChange={(e) => setProfileData(prev => ({ ...prev, previousResearch: e.target.value }))}
                      rows={3}
                    />
                  </div>
                  <div>
                    <Label htmlFor="relevantExperience">Additional Experience</Label>
                    <Textarea
                      id="relevantExperience"
                      placeholder="Any other relevant experience (work, volunteering, leadership, clubs, etc.)"
                      value={profileData.relevantExperience}
                      onChange={(e) => setProfileData(prev => ({ ...prev, relevantExperience: e.target.value }))}
                      rows={3}
                    />
                  </div>
                </div>
              )}

              {/* Step 4: Preferences */}
              {currentStep === 4 && (
                <div className="space-y-6">
                  <div>
                    <Label>Preferred Departments</Label>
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
                    <div className="flex flex-wrap gap-2 mt-2">
                      {profileData.preferredDepartments.map((dept, index) => (
                        <Badge key={index} variant="outline" className="gap-1">
                          {dept}
                          <X 
                            className="h-3 w-3 cursor-pointer" 
                            onClick={() => removeItem('preferredDepartments', index)}
                          />
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="locationPreference">Meeting Preference</Label>
                      <Select value={profileData.locationPreference} onValueChange={(value) => setProfileData(prev => ({ ...prev, locationPreference: value }))}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select preference" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="on-campus">On-campus meetings</SelectItem>
                          <SelectItem value="remote">Remote/Online meetings</SelectItem>
                          <SelectItem value="hybrid">Hybrid (both)</SelectItem>
                          <SelectItem value="no-preference">No preference</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="timeCommitment">Time Commitment</Label>
                      <Select value={profileData.timeCommitment} onValueChange={(value) => setProfileData(prev => ({ ...prev, timeCommitment: value }))}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select commitment" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="5-10">5-10 hours/week</SelectItem>
                          <SelectItem value="10-15">10-15 hours/week</SelectItem>
                          <SelectItem value="15-20">15-20 hours/week</SelectItem>
                          <SelectItem value="20+">20+ hours/week</SelectItem>
                          <SelectItem value="flexible">Flexible</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
              )}

              {/* Navigation Buttons */}
              <div className="flex justify-between pt-6">
                <Button 
                  variant="outline" 
                  onClick={prevStep}
                  disabled={currentStep === 1}
                >
                  Previous
                </Button>
                
                {currentStep < 4 ? (
                  <Button onClick={nextStep}>
                    Next
                  </Button>
                ) : (
                  <Button onClick={handleSubmit} disabled={isLoading}>
                    {isLoading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Saving Profile...
                      </>
                    ) : (
                      "Complete Setup"
                    )}
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </ProtectedRoute>
  )
} 