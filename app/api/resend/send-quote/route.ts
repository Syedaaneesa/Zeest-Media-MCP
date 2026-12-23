import { NextResponse } from "next/server";
import { Resend } from "resend";

export async function POST(req: Request) {
  try {
    const data = await req.json();

    const formData = new FormData();

    formData.append(
      "secret",
      process.env.TURNSTILE_SECRET_KEY!
    );

    formData.append("response", data?.turnstileToken);

    const verifyResponse = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        body: formData,
      }
    );

    const verifyResult = await verifyResponse.json();

    if (!verifyResult.success) {
      return Response.json(
        { error: "Verification failed" },
        { status: 400 }
      );
    }
    
    const resend = new Resend(process.env.RESEND_API_KEY);

    const adminEmail = "info@zeestmedia.com";

    // ADMIN EMAIL
    await resend.emails.send({
      from: "Zeest Media <info@zeestmedia.com>",
      to: [adminEmail],
      subject: "New Quote Request Received",
      html: `
      <html>
        <body style="font-family: Arial, sans-serif; background-color: #f5f5f5; padding: 20px;">
          <div style="max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 10px; overflow: hidden; box-shadow: 0 5px 20px rgba(0,0,0,0.08);">

            <!-- Header -->
            <div style="background: #111A3A; color: #ffffff; padding: 20px; text-align: center;">
              <h2 style="margin: 0;">New Quote Request</h2>
            </div>

            <!-- Body -->
            <div style="padding: 20px; color: #333333;">
              <p><strong>Name:</strong> ${data?.name}</p>
              <p><strong>Email:</strong> ${data?.email}</p>
              <p><strong>Phone:</strong> ${data?.phone}</p>
              <p><strong>Company:</strong> ${data?.company || "N/A"}</p>
              <p><strong>Regions:</strong> ${data?.regions?.length ? data?.regions.join(", ") : "N/A"}</p>
              <p><strong>Budget:</strong> <span style="color: #D13C6F; font-weight: bold;">${data?.budget}</span></p>

              ${data?.details ? `<p><strong>Project Details:</strong></p>
              <p style="background: #f9f9f9; padding: 10px; border-left: 4px solid #D13C6F; border-radius: 5px;">${data?.details}</p>` : ''}
              
              <hr style="margin: 20px 0;" />
              <p style="font-size: 12px; color: #666;">This quote was submitted via the website.</p>
            </div>

            <!-- Footer -->
            <div style="background: #f1f1f1; padding: 15px; font-size: 12px; color: #666; text-align: center;">
              <img src="https://zeestmedia.com/logo/logo.png" alt="Zeest Media Logo" width="120" style="margin-bottom: 10px;" />
              <p>© ${new Date().getFullYear()} Zeest Media. All rights reserved.</p>
            </div>

          </div>
        </body>
      </html>
    `,
    });

    // CLIENT EMAIL
    await resend.emails.send({
      from: "Zeest Media <info@zeestmedia.com>",
      to: [data.email],
      subject: "We've Received Your Quote Request",
      html: `
      <html>
        <body style="font-family: Arial, sans-serif; background-color: #f5f5f5; padding: 20px;">
          <div style="max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 10px; overflow: hidden; box-shadow: 0 5px 20px rgba(0,0,0,0.08);">

            <!-- Header -->
            <div style="background: #111A3A; color: #ffffff; padding: 20px; text-align: center;">
              <h2 style="margin: 0;">Hi ${data?.name},</h2>
            </div>

            <!-- Body -->
            <div style="padding: 20px; color: #333333;">
              <p>Thank you for reaching out to <strong>Zeest Media</strong>.</p>
              <p>We've successfully received your quote request and our team will review it shortly.</p>
              
              <p><strong>Here's what we received:</strong></p>
              <ul>
                <li><strong>Phone:</strong> ${data?.phone}</li>
                <li><strong>Company:</strong> ${data?.company || "N/A"}</li>
                <li><strong>Regions:</strong> ${data?.regions?.length ? data?.regions.join(", ") : "N/A"}</li>
                <li><strong>Budget:</strong> <span style="color: #D13C6F;">${data?.budget}</span></li>
                <li><strong>Project Details:</strong> ${data?.details || "No details provided."}</li>
              </ul>

              <p>Our team will get back to you within 24-48 hours.</p>
              <br/>
              <p>Best regards,<br/>
              <strong>Zeest Media Team</strong></p>
            </div>

            <!-- Footer -->
            <div style="background: #f1f1f1; padding: 15px; font-size: 12px; color: #666; text-align: center;">
              <img src="https://zeestmedia.com/logo/logo.png" alt="Zeest Media Logo" width="120" style="margin-bottom: 10px;" />
              <p>© ${new Date().getFullYear()} Zeest Media. All rights reserved.</p>
            </div>

          </div>
        </body>
      </html>
    `,
    });

    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message },
      { status: 500 }
    );
  }
}