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
import { Professor, searchProfessors, saveMessage } from "@/lib/database"
import { useAuth } from "@/hooks/useAuth"

export default function DashboardPage() {
  const { user } = useAuth()
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedDepartment, setSelectedDepartment] = useState("")
  const [filteredProfessors, setFilteredProfessors] = useState<Professor[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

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

  // Load initial data
  useEffect(() => {
    loadProfessors()
  }, [])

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
    }
  }

  const handleSearch = async () => {
    try {
      setIsLoading(true)
      const professors = await searchProfessors(searchTerm, selectedDepartment)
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

  if (isLoading && filteredProfessors.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p>Loading professors...</p>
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
                  className="border-blue-200 focus:border-blue-500"
                />
              </div>
              <Select value={selectedDepartment} onValueChange={setSelectedDepartment}>
                <SelectTrigger className="w-64 border-blue-200">
                  <SelectValue placeholder="Select Department" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Departments</SelectItem>
                  {departments.map((dept) => (
                    <SelectItem key={dept} value={dept}>
                      {dept}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button onClick={handleSearch} className="px-8 bg-blue-900 hover:bg-blue-800" disabled={isLoading}>
                {isLoading ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Search className="h-4 w-4 mr-2" />
                )}
                Search
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Error Alert */}
        {error && (
          <Alert variant="destructive" className="mb-6">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Professor Results */}
        <div className="grid gap-6">
          {filteredProfessors.map((professor) => (
            <Link key={professor.id} href={`/professors/${professor.id}`}>
              <Card className="hover:shadow-lg transition-all duration-200 border-blue-100 hover:border-blue-300 cursor-pointer">
                <CardContent className="p-6">
                  <div className="flex items-start gap-6">
                    <Avatar className="h-20 w-20 border-2 border-blue-200">
                      <AvatarImage src={professor.image || "/placeholder.svg"} alt={professor.name} />
                      <AvatarFallback className="bg-blue-100 text-blue-900 text-lg font-semibold">
                        {professor.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")}
                      </AvatarFallback>
                    </Avatar>

                    <div className="flex-1">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="text-2xl font-bold text-blue-900 mb-1">{professor.name}</h3>
                          <p className="text-gray-700 font-medium">{professor.title}</p>
                          <p className="text-blue-700 font-medium">{professor.department}</p>
                          <p className="text-sm text-gray-600">{professor.college}</p>

                          <div className="flex items-center gap-3 mt-2">
                            <div className="flex items-center gap-1 text-gray-500">
                              <MapPin className="h-3 w-3" />
                              <span className="text-xs">{professor.office}</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      <p className="text-gray-700 mt-3 text-sm leading-relaxed">{professor.bio}</p>

                      <div className="flex items-center gap-2 mt-4">
                        <span className="text-sm font-medium text-gray-700">Research Areas:</span>
                        <div className="flex gap-2 flex-wrap">
                          {professor.specialties.map((specialty) => (
                            <Badge key={specialty} variant="outline" className="text-xs border-blue-200 text-blue-700">
                              {specialty}
                            </Badge>
                          ))}
                        </div>
                      </div>

                      <div className="flex gap-3 mt-6">
                        <Button
                          size="sm"
                          className="bg-blue-900 hover:bg-blue-800"
                          onClick={(e) => handleConnectClick(professor, e)}
                        >
                          <MessageCircle className="h-4 w-4 mr-2" />
                          Connect
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        {filteredProfessors.length === 0 && !isLoading && (
          <Card className="border-blue-200">
            <CardContent className="text-center py-16">
              <div className="text-6xl mb-4">🔍</div>
              <p className="text-gray-500 text-xl mb-2">No faculty found matching your criteria</p>
              <p className="text-gray-400">Try adjusting your search terms or explore different departments</p>
            </CardContent>
          </Card>
        )}

        {/* Message Dialog */}
        <Dialog open={isMessageDialogOpen} onOpenChange={closeMessageDialog}>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-blue-900">
                <MessageCircle className="h-5 w-5" />
                Connect with {selectedProfessor?.name}
              </DialogTitle>
              <DialogDescription>
                Send a message to {selectedProfessor?.name} in the {selectedProfessor?.department} department.
              </DialogDescription>
            </DialogHeader>

            {messageSent ? (
              <div className="py-8 text-center">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="h-8 w-8 text-green-600" />
                </div>
                <h3 className="text-lg font-semibold text-green-800 mb-2">Message Sent Successfully! 📧</h3>
                <p className="text-gray-600 mb-2">
                  Your message for {selectedProfessor?.name} has been delivered successfully.
                </p>
                {emailMethod === "resend" && emailNote && (
                  <Alert className="mt-4">
                    <Info className="h-4 w-4" />
                    <AlertDescription className="text-left">
                      <strong>Email Routing:</strong> {emailNote}
                      <br />
                      <br />
                      The email includes all professor details and your message. To enable direct delivery to professors,
                      verify a domain at resend.com/domains.
                    </AlertDescription>
                  </Alert>
                )}
                {emailMethod === "fallback" && (
                  <Alert className="mt-4">
                    <Info className="h-4 w-4" />
                    <AlertDescription className="text-left">
                      <strong>Note:</strong> Email was logged successfully. To enable actual email delivery, configure the
                      RESEND_API_KEY environment variable.
                    </AlertDescription>
                  </Alert>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                {/* Error Alert */}
                {sendError && (
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>{sendError}</AlertDescription>
                  </Alert>
                )}

                {/* Professor Info */}
                <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
                  <Avatar className="h-12 w-12">
                    <AvatarImage src={selectedProfessor?.image || "/placeholder.svg"} alt={selectedProfessor?.name} />
                    <AvatarFallback className="bg-blue-100 text-blue-900">
                      {selectedProfessor?.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-semibold text-blue-900">{selectedProfessor?.name}</p>
                    <p className="text-sm text-blue-700">{selectedProfessor?.title}</p>
                    <p className="text-xs text-gray-600">Message will be routed appropriately</p>
                  </div>
                </div>

                {/* Message Form */}
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="subject" className="text-sm font-medium text-gray-700">
                      Subject
                    </Label>
                    <Input
                      id="subject"
                      placeholder="e.g., Research opportunity inquiry, Course question..."
                      value={messageSubject}
                      onChange={(e) => setMessageSubject(e.target.value)}
                      className="mt-1 border-blue-200 focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <Label htmlFor="message" className="text-sm font-medium text-gray-700">
                      Message
                    </Label>
                    <Textarea
                      id="message"
                      placeholder="Write your message here... Be specific about your interests, background, and what you hope to discuss."
                      value={messageContent}
                      onChange={(e) => setMessageContent(e.target.value)}
                      rows={6}
                      className="mt-1 border-blue-200 focus:border-blue-500"
                    />
                  </div>

                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                    <p className="text-sm text-yellow-800">
                      <strong>Tip:</strong> Include your year, major, and specific interests to help the professor
                      understand your background and goals.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {!messageSent && (
              <DialogFooter className="gap-2">
                <Button variant="outline" onClick={closeMessageDialog} disabled={isSending}>
                  Cancel
                </Button>
                <Button
                  onClick={handleSendMessage}
                  disabled={!messageSubject.trim() || !messageContent.trim() || isSending}
                  className="bg-blue-900 hover:bg-blue-800"
                >
                  {isSending ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Sending Message...
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4 mr-2" />
                      Send Message
                    </>
                  )}
                </Button>
              </DialogFooter>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  )
}
