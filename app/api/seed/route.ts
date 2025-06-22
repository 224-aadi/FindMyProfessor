import { NextRequest, NextResponse } from "next/server"
import { seedInitialData } from "@/lib/database"

export async function POST(request: NextRequest) {
  try {
    await seedInitialData()
    
    return NextResponse.json({ 
      success: true, 
      message: "Database seeded successfully" 
    })
  } catch (error) {
    console.error("Error seeding database:", error)
    
    return NextResponse.json(
      { 
        success: false, 
        error: "Failed to seed database" 
      },
      { status: 500 }
    )
  }
} 