"use client"

import type React from "react"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Search, MessageCircle, MapPin, Send, Loader2, AlertCircle, CheckCircle, Info } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Professor, searchProfessors, saveMessage, getUserProfile } from "@/lib/database"
import { useAuth } from "@/hooks/useAuth"
import { useRouter } from "next/navigation"

export default function DashboardPage() {
  const { user } = useAuth()
  const router = useRouter()
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedDepartment, setSelectedDepartment] = useState("all")
  const [filteredProfessors, setFilteredProfessors] = useState<Professor[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isCheckingProfile, setIsCheckingProfile] = useState(true)

  // Messaging state
  const [isMessageDialogOpen, setIsMessageDialogOpen] = useState(false)
  const [selectedProfessor, setSelectedProfessor] = useState<Professor | null>(null)
  const [messageSubject, setMessageSubject] = useState("")
  const [messageContent, setMessageContent] = useState("")
  const [isSending, setIsSending] = useState(false)
  const [messageSent, setMessageSent] = useState(false)
  const [sendError, setSendError] = useState<string | null>(null)
  const [emailMethod, setEmailMethod] = useState<string | null>(null)
  const [emailNote, setEmailNote] = useState<string | null>(null)

  const departments = [
    "Computer Science",
    "Plant Sciences",
    "Psychology",
    "Veterinary Medicine",
    "Engineering",
    "Economics",
    "Chemistry",
    "Physics",
    "Mathematics",
    "Animal Science",
    "Environmental Science",
  ]

  // Check if user has completed profile
  useEffect(() => {
    const checkProfile = async () => {
      if (!user?.uid) return
      
      try {
        setIsCheckingProfile(true)
        const profile = await getUserProfile(user.uid)
        
        // If no profile exists or profile is not complete, redirect to profile setup
        if (!profile || !profile.profileComplete) {
          router.push("/profile/setup")
          return
        }
        
        // Profile is complete, load professors
        loadProfessors()
      } catch (err) {
        console.error("Error checking profile:", err)
        setError("Failed to check profile")
        setIsCheckingProfile(false)
      }
    }

    checkProfile()
  }, [user?.uid, router])

  const loadProfessors = async () => {
    try {
      setIsLoading(true)
      setError(null)
      const professors = await searchProfessors()
      setFilteredProfessors(professors)
    } catch (err) {
      setError("Failed to load professors")
      console.error("Error loading professors:", err)
    } finally {
      setIsLoading(false)
      setIsCheckingProfile(false)
    }
  }

  const handleSearch = async () => {
    try {
      setIsLoading(true)
      // Pass undefined for department if "all" is selected
      const departmentFilter = selectedDepartment === "all" ? undefined : selectedDepartment
      const professors = await searchProfessors(searchTerm, departmentFilter)
      setFilteredProfessors(professors)
    } catch (err) {
      setError("Failed to search professors")
      console.error("Error searching professors:", err)
    } finally {
      setIsLoading(false)
    }
  }

  const handleConnectClick = (professor: Professor, e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setSelectedProfessor(professor)
    setMessageSubject("")
    setMessageContent("")
    setMessageSent(false)
    setSendError(null)
    setEmailMethod(null)
    setEmailNote(null)
    setIsMessageDialogOpen(true)
  }

  const handleSendMessage = async () => {
    if (!selectedProfessor || !messageSubject.trim() || !messageContent.trim() || !user) {
      return
    }

    setIsSending(true)
    setSendError(null)

    try {
      // Save message to database
      await saveMessage({
        fromUserId: user.uid,
        toProfessorId: selectedProfessor.id!,
        subject: messageSubject,
        content: messageContent,
        status: "sent"
      })

      // Also send email (existing functionality)
      const response = await fetch("/api/send-message", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          to: selectedProfessor.email,
          professorName: selectedProfessor.name,
          professorDepartment: selectedProfessor.department,
          subject: messageSubject,
          message: messageContent,
        }),
      })

      const result = await response.json()

      if (response.ok && result.success) {
        setMessageSent(true)
        setEmailMethod(result.method || "unknown")
        setEmailNote(result.note || null)
        // Close dialog after showing success message
        setTimeout(() => {
          setIsMessageDialogOpen(false)
          setMessageSent(false)
        }, 5000)
      } else {
        throw new Error(result.error || "Failed to send message")
      }
    } catch (error) {
      console.error("Error sending message:", error)
      setSendError(error instanceof Error ? error.message : "Failed to send message. Please try again.")
    } finally {
      setIsSending(false)
    }
  }

  const closeMessageDialog = () => {
    setIsMessageDialogOpen(false)
    setSelectedProfessor(null)
    setMessageSubject("")
    setMessageContent("")
    setMessageSent(false)
    setSendError(null)
    setEmailMethod(null)
    setEmailNote(null)
  }

  // Show loading state while checking profile or loading professors
  if (isCheckingProfile || (isLoading && filteredProfessors.length === 0)) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p>{isCheckingProfile ? "Checking profile..." : "Loading professors..."}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* Search and Filters */}
        <Card className="mb-8 border-blue-200">
          <CardHeader className="bg-blue-50">
            <CardTitle className="flex items-center gap-2 text-blue-900">
              <Search className="h-5 w-5" />
              Find UC Davis Faculty
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="flex gap-4 mb-4">
              <div className="flex-1">
                <Input
                  placeholder="Search by name, department, or research area..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                />
              </div>
              <div className="w-48">
                <Select value={selectedDepartment} onValueChange={setSelectedDepartment}>
                  <SelectTrigger>
                    <SelectValue placeholder="All Departments" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Departments</SelectItem>
                    {departments.map((dept) => (
                      <SelectItem key={dept} value={dept}>{dept}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button onClick={handleSearch} disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Searching...
                  </>
                ) : (
                  <>
                    <Search className="mr-2 h-4 w-4" />
                    Search
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Error Alert */}
        {error && (
          <Alert className="mb-6">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Professors Grid */}
        <div className="space-y-4">
          {filteredProfessors.map((professor) => (
            <div key={professor.id} className="bg-white rounded-lg border border-gray-200 overflow-hidden hover:shadow-md transition-shadow">
              <div className="p-6">
                <div className="flex items-start gap-6">
                  <Link href={`/professors/${professor.id}`}>
                    <Avatar className="h-24 w-24 border cursor-pointer">
                      <AvatarImage src={professor.image} alt={professor.name} />
                      <AvatarFallback className="text-2xl bg-blue-50 text-blue-700">
                        {professor.name.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                  </Link>
                  <div className="flex-1">
                    <Link href={`/professors/${professor.id}`}>
                      <div className="cursor-pointer">
                        <h2 className="text-xl font-bold text-blue-900 hover:text-blue-700">{professor.name}</h2>
                        <p className="text-md text-gray-600">{professor.title}</p>
                        <p className="text-md font-semibold text-blue-700">{professor.department}</p>
                        <p className="text-sm text-gray-500">{professor.college}</p>
                        <div className="flex items-center text-sm text-gray-500 mt-2">
                          <MapPin className="h-4 w-4 mr-2 text-gray-400" />
                          <span>{professor.office}</span>
                        </div>
                        <p className="text-sm text-gray-700 mt-4 line-clamp-2">{professor.bio}</p>
                      </div>
                    </Link>
                    
                    <div className="mt-4 flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-medium text-gray-600">Research Areas:</span>
                      {(professor.researchInterests || professor.specialties).slice(0, 4).map((interest, index) => (
                        <Badge key={index} variant="outline" className="font-normal border-blue-300 bg-blue-50 text-blue-800">
                          {interest}
                        </Badge>
                      ))}
                    </div>

                    <div className="mt-6">
                      <Button 
                        size="sm" 
                        onClick={(e) => handleConnectClick(professor, e)}
                        className="bg-blue-800 hover:bg-blue-900"
                      >
                        <MessageCircle className="h-4 w-4 mr-2" />
                        Connect
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* No Results */}
        {!isLoading && filteredProfessors.length === 0 && (
          <Card className="text-center py-12">
            <CardContent>
              <Search className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No professors found</h3>
              <p className="text-gray-600 mb-4">
                Try adjusting your search terms or department filter.
              </p>
              <Button onClick={() => {
                setSearchTerm("")
                setSelectedDepartment("all")
                loadProfessors()
              }}>
                Clear Filters
              </Button>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Message Dialog */}
      <Dialog open={isMessageDialogOpen} onOpenChange={setIsMessageDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Connect with {selectedProfessor?.name}</DialogTitle>
            <DialogDescription>
              Send a message to {selectedProfessor?.name} from {selectedProfessor?.department}
            </DialogDescription>
          </DialogHeader>

          {messageSent ? (
            <div className="space-y-4">
              <Alert>
                <CheckCircle className="h-4 w-4" />
                <AlertDescription>
                  Message sent successfully! {emailMethod && `Sent via ${emailMethod}.`}
                  {emailNote && <span className="block mt-1 text-sm">{emailNote}</span>}
                </AlertDescription>
              </Alert>
            </div>
          ) : (
            <div className="space-y-4">
              {sendError && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{sendError}</AlertDescription>
                </Alert>
              )}

              <div className="space-y-2">
                <Label htmlFor="subject">Subject</Label>
                <Input
                  id="subject"
                  placeholder="Brief subject line..."
                  value={messageSubject}
                  onChange={(e) => setMessageSubject(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="message">Message</Label>
                <Textarea
                  id="message"
                  placeholder="Introduce yourself and explain why you'd like to connect..."
                  value={messageContent}
                  onChange={(e) => setMessageContent(e.target.value)}
                  rows={6}
                />
              </div>

              <div className="bg-blue-50 p-4 rounded-lg">
                <div className="flex items-start space-x-2">
                  <Info className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                  <div className="text-sm text-blue-800">
                    <p className="font-medium mb-1">Tips for a great message:</p>
                    <ul className="space-y-1 text-xs">
                      <li>• Introduce yourself and your academic background</li>
                      <li>• Mention specific interests that align with their work</li>
                      <li>• Be clear about what you're looking for (mentorship, research, etc.)</li>
                      <li>• Keep it professional but friendly</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}

          <DialogFooter>
            {!messageSent && (
              <>
                <Button variant="outline" onClick={closeMessageDialog}>
                  Cancel
                </Button>
                <Button 
                  onClick={handleSendMessage} 
                  disabled={!messageSubject.trim() || !messageContent.trim() || isSending}
                >
                  {isSending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Sending...
                    </>
                  ) : (
                    <>
                      <Send className="mr-2 h-4 w-4" />
                      Send Message
                    </>
                  )}
                </Button>
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
