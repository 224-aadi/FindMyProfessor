import { NextRequest, NextResponse } from "next/server"
import { addNewProfessor } from "@/lib/database"

export async function POST(request: NextRequest) {
  try {
    await addNewProfessor()
    
    return NextResponse.json({
      success: true,
      message: "Successfully added Dr. Lisa Thompson to the database"
    })
  } catch (error) {
    console.error("Error adding professor:", error)
    
    return NextResponse.json(
      {
        success: false,
        error: "Failed to add professor to database"
      },
      { status: 500 }
    )
  }
} 