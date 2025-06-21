import { type NextRequest, NextResponse } from "next/server"
import { Resend } from "resend"

const resend = new Resend(process.env.RESEND_API_KEY)

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { to, professorName, professorDepartment, subject, message } = body

    // Validate required fields
    if (!to || !professorName || !subject || !message) {
      return NextResponse.json({ success: false, error: "Missing required fields" }, { status: 400 })
    }

    // Create email content
    const emailSubject = `FindMyProfessor: ${subject}`
    const emailHtml = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>New Message from FindMyProfessor</title>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #1e3a8a, #3b82f6); color: white; padding: 20px; border-radius: 8px 8px 0 0; text-align: center; }
            .content { background: #f8fafc; padding: 30px; border: 1px solid #e2e8f0; }
            .professor-info { background: white; padding: 20px; border-radius: 8px; margin-bottom: 20px; border-left: 4px solid #3b82f6; }
            .message-content { background: white; padding: 20px; border-radius: 8px; border: 1px solid #e2e8f0; }
            .footer { background: #1e3a8a; color: white; padding: 15px; text-align: center; border-radius: 0 0 8px 8px; font-size: 14px; }
            .badge { background: #dbeafe; color: #1e40af; padding: 4px 8px; border-radius: 4px; font-size: 12px; display: inline-block; margin: 2px; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>📧 New Message from FindMyProfessor</h1>
            <p>A UC Davis student wants to connect with you</p>
          </div>
          
          <div class="content">
            <div class="professor-info">
              <h2>👨‍🏫 Professor Information</h2>
              <p><strong>Name:</strong> ${professorName}</p>
              <p><strong>Department:</strong> ${professorDepartment}</p>
              <p><strong>Platform:</strong> FindMyProfessor - UC Davis Faculty Network</p>
            </div>
            
            <div class="message-content">
              <h3>📝 Student Message</h3>
              <p><strong>Subject:</strong> ${subject}</p>
              <div style="margin-top: 15px; padding: 15px; background: #f1f5f9; border-radius: 6px;">
                ${message.replace(/\n/g, "<br>")}
              </div>
            </div>
            
            <div style="margin-top: 20px; padding: 15px; background: #fef3c7; border-radius: 6px; border-left: 4px solid #f59e0b;">
              <p><strong>💡 How to Respond:</strong></p>
              <p>This message was sent through the FindMyProfessor platform. You can reply directly to this email to respond to the student.</p>
            </div>
          </div>
          
          <div class="footer">
            <p>Sent via FindMyProfessor - UC Davis Faculty Connection Platform</p>
            <p>Connecting students with world-class UC Davis faculty</p>
          </div>
        </body>
      </html>
    `

    const emailText = `
New Message from FindMyProfessor

Professor: ${professorName}
Department: ${professorDepartment}

Subject: ${subject}

Message:
${message}

---
This message was sent through the FindMyProfessor platform.
You can reply directly to this email to respond to the student.

FindMyProfessor - UC Davis Faculty Connection Platform
    `

    // Send email using Resend
    const emailResponse = await resend.emails.send({
      from: "FindMyProfessor <noreply@findmyprofessor.com>",
      to: [to],
      subject: emailSubject,
      html: emailHtml,
      text: emailText,
      replyTo: "noreply@findmyprofessor.com",
    })

    console.log("Email sent successfully:", emailResponse)

    return NextResponse.json({
      success: true,
      message: "Email sent successfully",
      emailId: emailResponse.data?.id,
    })
  } catch (error) {
    console.error("Error sending email:", error)

    // Provide more specific error messages
    if (error instanceof Error) {
      return NextResponse.json(
        {
          success: false,
          error: "Failed to send email",
          details: error.message,
        },
        { status: 500 },
      )
    }

    return NextResponse.json(
      {
        success: false,
        error: "An unexpected error occurred while sending the email",
      },
      { status: 500 },
    )
  }
}
