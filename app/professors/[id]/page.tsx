"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { MessageCircle, Mail, MapPin, Clock, Award, ArrowLeft, Phone, Globe, Loader2 } from "lucide-react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { getProfessorById, Professor } from "@/lib/database"

export default function ProfessorProfilePage() {
  const params = useParams()
  const professorId = params.id as string
  const [isConnecting, setIsConnecting] = useState(false)
  const [professor, setProfessor] = useState<Professor | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const loadProfessor = async () => {
      try {
        setIsLoading(true)
        setError(null)
        const prof = await getProfessorById(professorId)
        setProfessor(prof)
      } catch (err) {
        setError("Failed to load professor profile")
        console.error("Error loading professor:", err)
      } finally {
        setIsLoading(false)
      }
    }

    if (professorId) {
      loadProfessor()
    }
  }, [professorId])

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p>Loading professor profile...</p>
        </div>
      </div>
    )
  }

  if (error || !professor) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="p-8 text-center max-w-md">
          <div className="text-6xl mb-4">🔍</div>
          <h1 className="text-2xl font-bold text-blue-900 mb-4">Professor Not Found</h1>
          <p className="text-gray-600 mb-6">
            {error || "The professor profile you're looking for doesn't exist."}
          </p>
          <Link href="/dashboard">
            <Button className="bg-blue-900 hover:bg-blue-800">Back to Faculty Directory</Button>
          </Link>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-blue-200 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/dashboard">
              <Button variant="ghost" className="text-blue-700 hover:bg-blue-50">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Faculty Directory
              </Button>
            </Link>
            <div className="h-6 w-px bg-gray-300"></div>
            <h1 className="text-xl font-bold text-blue-900">Faculty Profile</h1>
          </div>
          <div className="flex items-center gap-2">
            <Button
              onClick={() => setIsConnecting(true)}
              disabled={isConnecting}
              className="bg-blue-900 hover:bg-blue-800"
            >
              <MessageCircle className="h-4 w-4 mr-2" />
              {isConnecting ? "Connecting..." : "Connect"}
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Profile */}
          <div className="lg:col-span-2">
            <Card className="mb-6 border-blue-200">
              <CardContent className="p-8">
                <div className="flex items-start gap-8">
                  <Avatar className="h-40 w-40 border-4 border-blue-200">
                    <AvatarImage src={professor.image || "/placeholder.svg"} alt={professor.name} />
                    <AvatarFallback className="text-3xl bg-blue-100 text-blue-900">
                      {professor.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")}
                    </AvatarFallback>
                  </Avatar>

                  <div className="flex-1">
                    <div className="flex items-start justify-between">
                      <div>
                        <h1 className="text-4xl font-bold text-blue-900 mb-2">{professor.name}</h1>
                        <p className="text-xl text-gray-700 mb-1">{professor.title}</p>
                        <p className="text-lg text-blue-700 font-medium">{professor.department}</p>
                        <p className="text-blue-600">{professor.college}</p>
                      </div>
                    </div>

                    <div className="flex gap-3 mt-8">
                      <Button
                        onClick={() => setIsConnecting(true)}
                        disabled={isConnecting}
                        className="bg-blue-900 hover:bg-blue-800"
                      >
                        <MessageCircle className="h-4 w-4 mr-2" />
                        {isConnecting ? "Connecting..." : "Connect"}
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Tabs */}
            <Tabs defaultValue="about" className="w-full">
              <TabsList className="grid w-full grid-cols-4 bg-blue-50">
                <TabsTrigger value="about" className="data-[state=active]:bg-blue-900 data-[state=active]:text-white">
                  About
                </TabsTrigger>
                <TabsTrigger
                  value="research"
                  className="data-[state=active]:bg-blue-900 data-[state=active]:text-white"
                >
                  Research
                </TabsTrigger>
                <TabsTrigger value="publications" className="data-[state=active]:bg-blue-900 data-[state=active]:text-white">
                  Publications
                </TabsTrigger>
                <TabsTrigger value="experience" className="data-[state=active]:bg-blue-900 data-[state=active]:text-white">
                  Experience
                </TabsTrigger>
              </TabsList>

              <TabsContent value="about" className="space-y-6">
                <Card className="border-blue-200">
                  <CardHeader className="bg-blue-50">
                    <CardTitle className="text-blue-900">Biography</CardTitle>
                  </CardHeader>
                  <CardContent className="pt-6">
                    <p className="text-gray-700 leading-relaxed text-base">{professor.bio}</p>
                  </CardContent>
                </Card>

                {professor.education && professor.education.length > 0 && (
                  <Card className="border-blue-200">
                    <CardHeader className="bg-blue-50">
                      <CardTitle className="text-blue-900">Education</CardTitle>
                    </CardHeader>
                    <CardContent className="pt-6">
                      <ul className="space-y-3">
                        {professor.education.map((edu, index) => (
                          <li key={index} className="text-gray-700 flex items-start gap-3">
                            <span className="w-2 h-2 bg-blue-600 rounded-full mt-2 flex-shrink-0"></span>
                            {edu}
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                )}

                {professor.awards && professor.awards.length > 0 && (
                  <Card className="border-blue-200">
                    <CardHeader className="bg-blue-50">
                      <CardTitle className="flex items-center gap-2 text-blue-900">
                        <Award className="h-5 w-5" />
                        Awards & Recognition
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-6">
                      <ul className="space-y-3">
                        {professor.awards.map((award, index) => (
                          <li key={index} className="text-gray-700 flex items-start gap-3">
                            <span className="w-2 h-2 bg-yellow-500 rounded-full mt-2 flex-shrink-0"></span>
                            {award}
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>

              <TabsContent value="research" className="space-y-6">
                <Card className="border-blue-200">
                  <CardHeader className="bg-blue-50">
                    <CardTitle className="text-blue-900">Research Areas</CardTitle>
                  </CardHeader>
                  <CardContent className="pt-6">
                    <ul className="space-y-4">
                      {professor.researchInterests.map((area, index) => (
                        <li key={index} className="text-gray-700 flex items-start gap-3">
                          <span className="w-3 h-3 bg-blue-600 rounded-full mt-1 flex-shrink-0"></span>
                          <span className="leading-relaxed">{area}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="publications" className="space-y-6">
                <Card className="border-blue-200">
                  <CardHeader className="bg-blue-50">
                    <CardTitle className="text-blue-900">Selected Publications</CardTitle>
                  </CardHeader>
                  <CardContent className="pt-6">
                    <div className="space-y-4">
                      {professor.publications && professor.publications.length > 0 ? (
                        professor.publications.map((pub, index) => (
                          <div key={index} className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                            <p className="text-sm text-gray-700 leading-relaxed">{pub}</p>
                          </div>
                        ))
                      ) : (
                        <p className="text-gray-500 italic">Publications information not available</p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="experience" className="space-y-6">
                <Card className="border-blue-200">
                  <CardHeader className="bg-blue-50">
                    <CardTitle className="text-blue-900">Professional Experience</CardTitle>
                  </CardHeader>
                  <CardContent className="pt-6">
                    <div className="space-y-4">
                      {professor.experience && professor.experience.length > 0 ? (
                        professor.experience.map((exp, index) => (
                          <div key={index} className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                            <p className="text-sm text-gray-700 leading-relaxed">{exp}</p>
                          </div>
                        ))
                      ) : (
                        <p className="text-gray-500 italic">Experience information not available</p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <Card className="border-blue-200">
              <CardHeader className="bg-blue-50">
                <CardTitle className="text-blue-900">Contact Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 pt-6">
                <div className="flex items-center gap-3">
                  <Mail className="h-5 w-5 text-blue-600" />
                  <a href={`mailto:${professor.email}`} className="text-sm text-blue-600 hover:underline">
                    {professor.email}
                  </a>
                </div>
                {professor.phone && (
                  <div className="flex items-center gap-3">
                    <Phone className="h-5 w-5 text-blue-600" />
                    <span className="text-sm text-gray-700">{professor.phone}</span>
                  </div>
                )}
                {professor.website && (
                  <div className="flex items-center gap-3">
                    <Globe className="h-5 w-5 text-blue-600" />
                    <a href={professor.website} className="text-sm text-blue-600 hover:underline">
                      Faculty Website
                    </a>
                  </div>
                )}
                <div className="flex items-center gap-3">
                  <MapPin className="h-5 w-5 text-blue-600" />
                  <span className="text-sm text-gray-700">{professor.office}</span>
                </div>
              </CardContent>
            </Card>

            <Card className="border-blue-200">
              <CardHeader className="bg-blue-50">
                <CardTitle className="text-blue-900">Research Specialties</CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="flex flex-wrap gap-2">
                  {professor.specialties.map((specialty) => (
                    <Badge key={specialty} variant="secondary" className="bg-blue-100 text-blue-800">
                      {specialty}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="border-blue-200">
              <CardHeader className="bg-blue-50">
                <CardTitle className="text-blue-900">Send a Message</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 pt-6">
                <Input placeholder="Subject" className="border-blue-200" />
                <Textarea placeholder="Your message..." rows={4} className="border-blue-200" />
                <Button className="w-full bg-blue-900 hover:bg-blue-800">Send Message</Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
