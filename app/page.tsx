import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, GraduationCap, MessageCircle, Calendar } from "lucide-react"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-900 via-blue-800 to-yellow-600">
      {/* Header */}
      <header className="border-b bg-white/90 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <GraduationCap className="h-10 w-10 text-blue-900" />
            <div>
              <h1 className="text-2xl font-bold text-blue-900">FindMyProfessor</h1>
              <p className="text-sm text-yellow-600 font-medium">UC Davis Faculty Network</p>
            </div>
          </div>
          <nav className="flex items-center space-x-4">
            <Link href="/auth/signin">
              <Button variant="ghost" className="text-blue-900 hover:bg-blue-50">
                Sign In
              </Button>
            </Link>
            <Link href="/auth/signup">
              <Button className="bg-blue-900 hover:bg-blue-800 text-white">Sign Up</Button>
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20 text-center text-white">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-6xl font-bold mb-6">
            Find Your Perfect <span className="text-yellow-300">UC Davis</span> Professor
          </h1>
          <p className="text-xl mb-8 text-blue-100 leading-relaxed">
            Connect with world-class faculty across all UC Davis colleges and schools. Discover research opportunities,
            find mentors, and build meaningful academic relationships.
          </p>
          <div className="flex justify-center">
            <Link href="/dashboard">
              <Button
                size="lg"
                className="px-12 py-4 text-lg bg-yellow-500 hover:bg-yellow-400 text-blue-900 font-semibold"
              >
                Get Started
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="bg-white py-20">
        <div className="container mx-auto px-4">
          <h2 className="text-4xl font-bold text-center mb-4 text-blue-900">How It Works</h2>
          <p className="text-center text-gray-600 mb-16 text-lg">
            Building bridges across the UC Davis academic community
          </p>

          <div className="grid md:grid-cols-3 gap-10">
            <Card className="text-center border-2 hover:border-blue-200 transition-colors">
              <CardHeader>
                <Users className="h-16 w-16 text-blue-900 mx-auto mb-6" />
                <CardTitle className="text-blue-900 text-xl">Discover Faculty</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-gray-600 text-base leading-relaxed">
                  Explore professors across all UC Davis colleges - from Agricultural Sciences to Engineering, Medicine
                  to Liberal Arts. Find expertise that matches your academic interests.
                </CardDescription>
              </CardContent>
            </Card>

            <Card className="text-center border-2 hover:border-blue-200 transition-colors">
              <CardHeader>
                <MessageCircle className="h-16 w-16 text-blue-900 mx-auto mb-6" />
                <CardTitle className="text-blue-900 text-xl">Academic Mentorship</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-gray-600 text-base leading-relaxed">
                  Connect directly with faculty for research guidance, career advice, and academic support. Build
                  meaningful relationships that extend beyond the classroom.
                </CardDescription>
              </CardContent>
            </Card>

            <Card className="text-center border-2 hover:border-blue-200 transition-colors">
              <CardHeader>
                <Calendar className="h-16 w-16 text-blue-900 mx-auto mb-6" />
                <CardTitle className="text-blue-900 text-xl">Research Opportunities</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-gray-600 text-base leading-relaxed">
                  Discover undergraduate research, graduate opportunities, and collaborative projects. Turn academic
                  interests into hands-on experience.
                </CardDescription>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* UC Davis Colleges */}
      <section className="bg-blue-50 py-20">
        <div className="container mx-auto px-4">
          <h2 className="text-4xl font-bold text-center mb-4 text-blue-900">Explore All UC Davis Colleges</h2>
          <p className="text-center text-gray-600 mb-16 text-lg">
            Connect with faculty across our diverse academic community
          </p>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { name: "College of Agricultural & Environmental Sciences", icon: "🌱" },
              { name: "College of Engineering", icon: "⚙️" },
              { name: "School of Medicine", icon: "🏥" },
              { name: "College of Letters & Science", icon: "📚" },
              { name: "Graduate School of Management", icon: "💼" },
              { name: "School of Veterinary Medicine", icon: "🐾" },
              { name: "School of Law", icon: "⚖️" },
              { name: "School of Education", icon: "🎓" },
            ].map((college, index) => (
              <Card key={index} className="text-center p-6 hover:shadow-lg transition-shadow border-blue-200">
                <div className="text-4xl mb-4">{college.icon}</div>
                <h3 className="font-semibold text-blue-900 text-sm leading-tight">{college.name}</h3>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="bg-blue-900 text-white py-20">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold mb-6">Ready to Connect?</h2>
          <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
            Join thousands of UC Davis students already building meaningful connections with faculty members.
          </p>
          <Link href="/dashboard">
            <Button
              size="lg"
              className="px-12 py-4 text-lg bg-yellow-500 hover:bg-yellow-400 text-blue-900 font-semibold"
            >
              Find Your Professor Today
            </Button>
          </Link>
        </div>
      </section>
    </div>
  )
}
