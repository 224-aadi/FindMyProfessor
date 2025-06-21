import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { to, professorName, professorDepartment, subject, message } = body

    // Validate required fields
    if (!to || !professorName || !subject || !message) {
      return NextResponse.json({ success: false, error: "Missing required fields" }, { status: 400 })
    }

    // Check if RESEND_API_KEY is configured
    const resendApiKey = process.env.RESEND_API_KEY
    if (!resendApiKey) {
      console.log("RESEND_API_KEY not configured, using fallback email method")

      // Fallback: Use a simple email service or log the email
      const emailContent = {
        to,
        subject: `FindMyProfessor: ${subject}`,
        professorName,
        professorDepartment,
        message,
        timestamp: new Date().toISOString(),
      }

      // Log the email content (in production, you could save to database or use another service)
      console.log("=== EMAIL TO BE SENT ===")
      console.log("To:", to)
      console.log("Subject:", emailContent.subject)
      console.log("Professor:", professorName, "-", professorDepartment)
      console.log("Message:", message)
      console.log("Timestamp:", emailContent.timestamp)
      console.log("========================")

      return NextResponse.json({
        success: true,
        message: "Email logged successfully (RESEND_API_KEY not configured)",
        method: "fallback",
      })
    }

    // Use Resend if API key is available
    const { Resend } = await import("resend")
    const resend = new Resend(resendApiKey)

    // For Resend free accounts, we need to send to the verified email address
    // Change this to your Resend account email address
    const verifiedEmail = "airesearchexperiments@gmail.com" // Your Resend verified email

    // Create email content
    const emailSubject = `FindMyProfessor: Message for ${professorName} - ${subject}`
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
            .routing-info { background: #fef3c7; padding: 15px; border-radius: 6px; border-left: 4px solid #f59e0b; margin-bottom: 20px; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>📧 New Message from FindMyProfessor</h1>
            <p>A UC Davis student wants to connect with a professor</p>
          </div>
          
          <div class="content">
            <div class="routing-info">
              <h3>📬 Email Routing Information</h3>
              <p><strong>Original Recipient:</strong> ${to}</p>
              <p><strong>Routed To:</strong> ${verifiedEmail}</p>
              <p><strong>Reason:</strong> Resend free account limitation - emails can only be sent to verified addresses</p>
            </div>

            <div class="professor-info">
              <h2>👨‍🏫 Professor Information</h2>
              <p><strong>Name:</strong> ${professorName}</p>
              <p><strong>Department:</strong> ${professorDepartment}</p>
              <p><strong>Intended Email:</strong> ${to}</p>
              <p><strong>Platform:</strong> FindMyProfessor - UC Davis Faculty Network</p>
            </div>
            
            <div class="message-content">
              <h3>📝 Student Message</h3>
              <p><strong>Subject:</strong> ${subject}</p>
              <div style="margin-top: 15px; padding: 15px; background: #f1f5f9; border-radius: 6px;">
                ${message.replace(/\n/g, "<br>")}
              </div>
            </div>
            
            <div style="margin-top: 20px; padding: 15px; background: #e0f2fe; border-radius: 6px; border-left: 4px solid #0284c7;">
              <p><strong>💡 Next Steps:</strong></p>
              <p>This message was intended for <strong>${professorName}</strong> at <strong>${to}</strong>.</p>
              <p>To enable direct email delivery to professors:</p>
              <ul>
                <li>Verify a domain at <a href="https://resend.com/domains">resend.com/domains</a></li>
                <li>Update the 'from' address to use your verified domain</li>
                <li>Or forward this message manually to the intended recipient</li>
              </ul>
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

ROUTING INFORMATION:
Original Recipient: ${to}
Routed To: ${verifiedEmail}
Reason: Resend free account limitation

PROFESSOR INFORMATION:
Name: ${professorName}
Department: ${professorDepartment}
Intended Email: ${to}

STUDENT MESSAGE:
Subject: ${subject}

Message:
${message}

---
NEXT STEPS:
This message was intended for ${professorName} at ${to}.
To enable direct email delivery:
1. Verify a domain at resend.com/domains
2. Update the 'from' address to use your verified domain
3. Or forward this message manually to the intended recipient

FindMyProfessor - UC Davis Faculty Connection Platform
    `

    // Send email using Resend to the verified email address
    const emailResponse = await resend.emails.send({
      from: "FindMyProfessor <onboarding@resend.dev>", // Using Resend's default domain
      to: [verifiedEmail], // Send to your verified email address
      subject: emailSubject,
      html: emailHtml,
      text: emailText,
    })

    console.log("Email sent successfully via Resend:", emailResponse)

    return NextResponse.json({
      success: true,
      message: "Email sent successfully via Resend",
      emailId: emailResponse.data?.id,
      method: "resend",
      note: `Email sent to verified address: ${verifiedEmail}`,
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
          suggestion: "Please check your RESEND_API_KEY environment variable or verify your domain at resend.com",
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
