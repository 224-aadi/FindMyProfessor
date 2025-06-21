"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { MessageCircle, Mail, MapPin, Clock, Award, ArrowLeft, Phone, Globe } from "lucide-react"
import Link from "next/link"
import { useParams } from "next/navigation"

// Mock data - in a real app, this would come from a database
const professorsData = {
  "1": {
    name: "Dr. Sarah Chen",
    title: "Professor of Machine Learning & Agricultural Technology",
    department: "Computer Science",
    college: "College of Engineering",
    email: "aadigupt@gmail.com",
    phone: "(530) 752-1234",
    website: "https://faculty.engineering.ucdavis.edu/chen",
    office: "Kemper Hall 3053",
    officeHours: "Tuesdays & Thursdays, 2:00-4:00 PM",
    image: "/placeholder.svg?height=200&width=200",
    bio: "Dr. Sarah Chen is a distinguished professor in the UC Davis College of Engineering, leading groundbreaking research at the intersection of artificial intelligence and agricultural technology. Her work directly supports UC Davis's mission as a world-class agricultural research university. She directs the AI for Sustainable Agriculture Lab and collaborates extensively with the UC Davis World Food Center and the California Agricultural Experiment Station.",
    specialties: [
      "Machine Learning",
      "Computer Vision",
      "Agricultural AI",
      "Precision Agriculture",
      "Sustainable Technology",
    ],
    education: [
      "Ph.D. Computer Science, Stanford University (2015)",
      "M.S. Computer Science, MIT (2011)",
      "B.S. Computer Science, UC Berkeley (2009)",
    ],
    achievements: [
      "UC Davis Distinguished Teaching Award (2023)",
      "NSF CAREER Award (2020)",
      "California Agricultural Research Institute Young Investigator Award (2019)",
      "Best Paper Award, International Conference on Agricultural AI (2018)",
      "UC Davis College of Engineering Excellence in Research Award (2017)",
    ],
    researchAreas: [
      "Computer vision applications for crop monitoring and disease detection",
      "Machine learning algorithms for precision agriculture and resource optimization",
      "Autonomous agricultural systems and robotics integration",
      "Sustainable farming practices through AI-driven decision support systems",
      "Climate-smart agriculture and drought prediction modeling",
    ],
    courses: [
      "ECS 170 - Introduction to Artificial Intelligence",
      "ECS 271 - Machine Learning and Data Mining",
      "ECS 289G - Advanced Topics in Agricultural AI",
      "ECS 198 - Undergraduate Research in AI for Agriculture",
    ],
    labInfo: {
      name: "AI for Sustainable Agriculture Lab",
      location: "Kemper Hall, 3rd Floor",
      website: "https://aisag.ucdavis.edu",
      description:
        "Our lab focuses on developing AI solutions for sustainable agriculture, working closely with local farmers and the UC Davis Agricultural Experiment Station.",
    },
  },
  "2": {
    name: "Dr. Michael Rodriguez",
    title: "Associate Professor of Plant Biotechnology",
    department: "Plant Sciences",
    college: "College of Agricultural & Environmental Sciences",
    email: "aadigupt@gmail.com",
    phone: "(530) 752-5678",
    website: "https://faculty.plantsciences.ucdavis.edu/rodriguez",
    office: "Plant & Environmental Sciences 2240",
    officeHours: "Mondays & Wednesdays, 1:00-3:00 PM",
    image: "/placeholder.svg?height=200&width=200",
    bio: "Dr. Michael Rodriguez is a leading researcher in plant biotechnology at UC Davis, focusing on developing drought-resistant crops through advanced gene editing techniques. His work is crucial for California's agricultural sustainability and directly supports the state's farming communities.",
    specialties: [
      "Plant Genetics",
      "CRISPR Gene Editing",
      "Drought Resistance",
      "Sustainable Agriculture",
      "Crop Improvement",
    ],
    education: [
      "Ph.D. Plant Biology, UC Davis (2012)",
      "M.S. Genetics, Cornell University (2008)",
      "B.S. Biology, UCLA (2006)",
    ],
    achievements: [
      "USDA Excellence in Agricultural Research Award (2022)",
      "UC Davis College of Agricultural Sciences Outstanding Faculty Award (2021)",
      "California Agricultural Technology Institute Innovation Award (2020)",
      "Young Scientist Award, American Society of Plant Biologists (2018)",
    ],
    researchAreas: [
      "CRISPR-Cas9 gene editing for crop improvement",
      "Development of drought-tolerant crop varieties",
      "Plant stress response mechanisms and adaptation",
      "Sustainable agricultural biotechnology applications",
      "Climate-resilient crop development for California agriculture",
    ],
    courses: [
      "PLS 120 - Plant Genetics",
      "PLS 205 - Advanced Plant Biotechnology",
      "PLS 298 - Graduate Research in Plant Sciences",
      "PLS 199 - Undergraduate Research Experience",
    ],
    labInfo: {
      name: "Plant Biotechnology & Gene Editing Lab",
      location: "Plant & Environmental Sciences Building",
      website: "https://plantbiotech.ucdavis.edu",
      description:
        "Our lab develops innovative biotechnology solutions for sustainable agriculture, with a focus on creating climate-resilient crops for California farmers.",
    },
  },
  "3": {
    name: "Dr. Emily Johnson",
    title: "Professor of Cognitive Psychology",
    department: "Psychology",
    college: "College of Letters & Science",
    email: "aadigupt@gmail.com",
    phone: "(530) 752-9012",
    website: "https://faculty.psychology.ucdavis.edu/johnson",
    office: "Social Sciences & Humanities 3210",
    officeHours: "Wednesdays & Fridays, 10:00 AM-12:00 PM",
    image: "/placeholder.svg?height=200&width=200",
    bio: "Dr. Emily Johnson is a renowned cognitive psychologist at UC Davis, specializing in human learning processes and their applications in educational technology. Her research bridges psychology and education, contributing to UC Davis's interdisciplinary approach to solving real-world problems.",
    specialties: [
      "Cognitive Science",
      "Learning Psychology",
      "Educational Research",
      "Memory Studies",
      "Human-Computer Interaction",
    ],
    education: [
      "Ph.D. Cognitive Psychology, Harvard University (2010)",
      "M.A. Psychology, Yale University (2006)",
      "B.A. Psychology, UC Davis (2004)",
    ],
    achievements: [
      "American Psychological Association Distinguished Scientific Award (2022)",
      "UC Davis Academic Senate Distinguished Teaching Award (2021)",
      "Cognitive Science Society Early Career Award (2019)",
      "National Science Foundation CAREER Award (2017)",
    ],
    researchAreas: [
      "Human memory and learning processes in digital environments",
      "Cognitive load theory and educational technology design",
      "Attention and perception in multimedia learning",
      "Individual differences in learning and memory",
      "Applications of cognitive science to educational practice",
    ],
    courses: [
      "PSC 100 - Introduction to Cognitive Psychology",
      "PSC 204 - Advanced Cognitive Psychology",
      "PSC 290 - Seminar in Learning and Memory",
      "PSC 199 - Undergraduate Research in Cognitive Science",
    ],
    labInfo: {
      name: "Cognitive Learning & Technology Lab",
      location: "Social Sciences & Humanities Building",
      website: "https://cogtech.ucdavis.edu",
      description:
        "Our lab investigates how people learn and remember information, with a focus on improving educational technologies and learning environments.",
    },
  },
  "4": {
    name: "Dr. James Wilson",
    title: "Professor of Animal Health & Veterinary Medicine",
    department: "Veterinary Medicine",
    college: "School of Veterinary Medicine",
    email: "aadigupt@gmail.com",
    phone: "(530) 752-3456",
    website: "https://faculty.vetmed.ucdavis.edu/wilson",
    office: "Veterinary Medicine Teaching Hospital 2150",
    officeHours: "Tuesdays & Thursdays, 3:00-5:00 PM",
    image: "/placeholder.svg?height=200&width=200",
    bio: "Dr. James Wilson is a leading veterinary researcher at the UC Davis School of Veterinary Medicine, one of the top veterinary schools in the world. His work focuses on animal health, zoonotic disease prevention, and the One Health approach that connects animal, human, and environmental health.",
    specialties: ["Animal Health", "Veterinary Research", "One Health", "Zoonotic Diseases", "Comparative Medicine"],
    education: [
      "DVM, UC Davis School of Veterinary Medicine (2008)",
      "Ph.D. Veterinary Medicine, UC Davis (2012)",
      "Residency in Large Animal Internal Medicine, UC Davis (2010)",
    ],
    achievements: [
      "American Veterinary Medical Association Excellence in Research Award (2023)",
      "UC Davis School of Veterinary Medicine Outstanding Faculty Award (2022)",
      "One Health Commission Recognition Award (2021)",
      "California Veterinary Medical Association Young Investigator Award (2019)",
    ],
    researchAreas: [
      "Zoonotic disease surveillance and prevention strategies",
      "One Health approaches to global health challenges",
      "Large animal internal medicine and diagnostics",
      "Antimicrobial resistance in veterinary medicine",
      "Wildlife health and conservation medicine",
    ],
    courses: [
      "VMD 421 - Large Animal Internal Medicine",
      "VMD 298 - One Health and Global Veterinary Medicine",
      "VMD 199 - Veterinary Research Experience",
      "VMD 480 - Advanced Topics in Animal Health",
    ],
    labInfo: {
      name: "One Health & Animal Disease Research Lab",
      location: "Veterinary Medicine Teaching Hospital",
      website: "https://onehealth.vetmed.ucdavis.edu",
      description:
        "Our lab focuses on the intersection of animal, human, and environmental health, developing innovative approaches to disease prevention and treatment.",
    },
  },
}

export default function ProfessorProfilePage() {
  const params = useParams()
  const professorId = params.id as string
  const [isConnecting, setIsConnecting] = useState(false)

  const professor = professorsData[professorId as keyof typeof professorsData]

  if (!professor) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="p-8 text-center max-w-md">
          <div className="text-6xl mb-4">🔍</div>
          <h1 className="text-2xl font-bold text-blue-900 mb-4">Professor Not Found</h1>
          <p className="text-gray-600 mb-6">The professor profile you're looking for doesn't exist.</p>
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
                <TabsTrigger value="courses" className="data-[state=active]:bg-blue-900 data-[state=active]:text-white">
                  Courses
                </TabsTrigger>
                <TabsTrigger value="lab" className="data-[state=active]:bg-blue-900 data-[state=active]:text-white">
                  Lab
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

                <Card className="border-blue-200">
                  <CardHeader className="bg-blue-50">
                    <CardTitle className="flex items-center gap-2 text-blue-900">
                      <Award className="h-5 w-5" />
                      Awards & Recognition
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-6">
                    <ul className="space-y-3">
                      {professor.achievements.map((achievement, index) => (
                        <li key={index} className="text-gray-700 flex items-start gap-3">
                          <span className="w-2 h-2 bg-yellow-500 rounded-full mt-2 flex-shrink-0"></span>
                          {achievement}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="research" className="space-y-6">
                <Card className="border-blue-200">
                  <CardHeader className="bg-blue-50">
                    <CardTitle className="text-blue-900">Research Areas</CardTitle>
                  </CardHeader>
                  <CardContent className="pt-6">
                    <ul className="space-y-4">
                      {professor.researchAreas.map((area, index) => (
                        <li key={index} className="text-gray-700 flex items-start gap-3">
                          <span className="w-3 h-3 bg-blue-600 rounded-full mt-1 flex-shrink-0"></span>
                          <span className="leading-relaxed">{area}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="courses" className="space-y-6">
                <Card className="border-blue-200">
                  <CardHeader className="bg-blue-50">
                    <CardTitle className="text-blue-900">Current Courses</CardTitle>
                  </CardHeader>
                  <CardContent className="pt-6">
                    <div className="space-y-4">
                      {professor.courses.map((course, index) => (
                        <div key={index} className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                          <p className="font-semibold text-blue-900">{course}</p>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="lab" className="space-y-6">
                <Card className="border-blue-200">
                  <CardHeader className="bg-blue-50">
                    <CardTitle className="text-blue-900">{professor.labInfo.name}</CardTitle>
                  </CardHeader>
                  <CardContent className="pt-6">
                    <p className="text-gray-700 mb-4 leading-relaxed">{professor.labInfo.description}</p>
                    <div className="space-y-2">
                      <p className="text-sm">
                        <strong>Location:</strong> {professor.labInfo.location}
                      </p>
                      <p className="text-sm">
                        <strong>Website:</strong>{" "}
                        <a href={professor.labInfo.website} className="text-blue-600 hover:underline">
                          {professor.labInfo.website}
                        </a>
                      </p>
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
                <div className="flex items-center gap-3">
                  <Phone className="h-5 w-5 text-blue-600" />
                  <span className="text-sm text-gray-700">{professor.phone}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Globe className="h-5 w-5 text-blue-600" />
                  <a href={professor.website} className="text-sm text-blue-600 hover:underline">
                    Faculty Website
                  </a>
                </div>
                <div className="flex items-center gap-3">
                  <MapPin className="h-5 w-5 text-blue-600" />
                  <span className="text-sm text-gray-700">{professor.office}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Clock className="h-5 w-5 text-blue-600" />
                  <span className="text-sm text-gray-700">{professor.officeHours}</span>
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
