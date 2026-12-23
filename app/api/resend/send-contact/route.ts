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

    await resend.emails.send({
      from: "Zeest Media <info@zeestmedia.com>",
      to: [adminEmail],
      subject: "New Contact Message Received",
      html: `
      <html>
        <body style="font-family: Arial, sans-serif; background-color: #f5f5f5; padding: 20px;">
          <div style="max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 10px; overflow: hidden; box-shadow: 0 5px 20px rgba(0,0,0,0.08);">

            <!-- Header -->
            <div style="background: #111A3A; color: #ffffff; padding: 20px; text-align: center;">
              <h2 style="margin: 0;">New Contact Message Received</h2>
            </div>

            <!-- Body -->
            <div style="padding: 20px; color: #333333;">
              <p><strong>Name:</strong> ${data?.name}</p>
              <p><strong>Email:</strong> ${data?.email}</p>

              <p><strong>Message:</strong></p>
              <p style="background: #f9f9f9; padding: 12px; border-left: 4px solid #D13C6F; border-radius: 5px;">
                ${data?.message}
              </p>

              <hr style="margin: 20px 0;" />
              <p style="font-size: 12px; color: #666;">
                This message was submitted via the contact form.
              </p>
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

    await resend.emails.send({
      from: "Zeest Media <info@zeestmedia.com>",
      to: [data?.email],
      subject: "We've Received Your Message",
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
              <p>Thank you for contacting <strong>Zeest Media</strong>.</p>
              <p>We’ve received your message and our team will respond within 24 hours.</p>

              <p><strong>Your Message:</strong></p>
              <p style="background: #f9f9f9; padding: 12px; border-left: 4px solid #D13C6F; border-radius: 5px;">
                ${data?.message}
              </p>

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