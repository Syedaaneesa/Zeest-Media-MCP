import { NextResponse } from "next/server";
import { Resend } from "resend";

export async function POST(req: Request) {
  try {
    const data = await req.json();
    const resend = new Resend(process.env.RESEND_API_KEY);

    const adminEmail = "info@zeestmedia.com";

    await resend.emails.send({
      from: "Zeest Media <info@zeestmedia.com>",
      to: [adminEmail],
      subject: "New Press Release Submitted (Paid)",
      html: `
      <html>
        <body style="font-family: Arial, sans-serif; background-color: #f5f5f5; padding: 20px;">
          <div style="max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 10px; overflow: hidden; box-shadow: 0 5px 20px rgba(0,0,0,0.08);">

            <!-- Header -->
            <div style="background: #111A3A; color: #ffffff; padding: 20px; text-align: center;">
              <h2 style="margin: 0;">New Press Release Submission</h2>
            </div>

            <!-- Body -->
            <div style="padding: 20px; color: #333333;">
              <p><strong>Name:</strong> ${data?.name}</p>
              <p><strong>Email:</strong> ${data?.email}</p>
              <p><strong>Press Release ID:</strong> ${data?.pressId}</p>
              <p><strong>Title:</strong> ${data?.pressTitle}</p>

              <p><strong>Press Link:</strong></p>
              <a href="${data?.pressLink}" style="color:#1676bf;">
                ${data?.pressLink}
              </a>

              <hr style="margin: 20px 0;" />

              <p><strong>Payment ID:</strong></p>
              <div style="background:#f9f9f9; padding:10px; border-radius:5px;">
                ${data?.paymentId}
              </div>

              <hr style="margin: 20px 0;" />
              <p style="font-size: 12px; color: #666;">
                This press release was submitted and paid via the website.
              </p>
            </div>

            <!-- Footer -->
            <div style="background: #f1f1f1; padding: 15px; font-size: 12px; color: #666; text-align: center;">
              <img src="https://zeestmedia.com/logo/logo.png" alt="Zeest Media Logo" width="120" />
              <p>© ${new Date().getFullYear()} Zeest Media. All rights reserved.</p>
            </div>

          </div>
        </body>
      </html>
    `,
    });

    await resend.emails.send({
      from: "Zeest Media <info@zeestmedia.com>",
      to: [data.email],
      subject: "Your Press Release Has Been Submitted 🎉",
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
              <p>Your press release has been successfully submitted and payment received 🎉</p>

              <p><strong>Press Release Title:</strong> ${data?.pressTitle}</p>
              <p><strong>Press Release ID:</strong> ${data?.pressId}</p>

              <p><strong>View Your Press Release:</strong></p>
              <a href="${data?.pressLink}" style="color:#1676bf;">
                ${data?.pressLink}
              </a>

              <p style="margin-top:20px;">
                Our editorial team will review and publish it ${data?.publishTime === 'instant' ? 'shortly' : 'within your specified timeframe:' + data?.publishTime}.
              </p>

              <hr style="margin: 20px 0;" />

              <p><strong>Your Payment ID:</strong></p>
              <div style="background:#f9f9f9; padding:10px; border-radius:5px;">
                ${data?.paymentId}
              </div>

              <br/>
              <p>Best regards,<br/>
              <strong>Zeest Media Team</strong></p>
            </div>

            <!-- Footer -->
            <div style="background: #f1f1f1; padding: 15px; font-size: 12px; color: #666; text-align: center;">
              <img src="https://zeestmedia.com/logo/logo.png" alt="Zeest Media Logo" width="120" />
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