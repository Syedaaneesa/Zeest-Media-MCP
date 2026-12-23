import { NextResponse } from "next/server";
import { Resend } from "resend";

export async function POST(req: Request) {
  try {
    const formData = await req.formData();

    const resend = new Resend(process.env.RESEND_API_KEY);

    const paymentMethod = formData.get("paymentMethod") as string;
    const screenshot = formData.get("screenshot") as File | null;
    const pressId = formData.get("pressId") as string;
    const email = formData.get("email") as string;
    const name = formData.get("name") as string;

    let attachments: any[] = [];

    // Convert uploaded image to buffer
    if (screenshot && screenshot.size > 0) {
      const bytes = await screenshot.arrayBuffer();

      attachments.push({
        filename: screenshot.name,
        content: Buffer.from(bytes),
      });
    }

    // ADMIN EMAIL
    await resend.emails.send({
      from: "Zeest Media <info@zeestmedia.com>",
      to: ["info@zeestmedia.com"],
      subject: `${name || "Client"} Paid for Press Release`,
      attachments,

      html: `
      <html>
        <body style="font-family: Arial, sans-serif; background-color: #f5f5f5; padding: 20px;">
          <div style="max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 10px; overflow: hidden; box-shadow: 0 5px 20px rgba(0,0,0,0.08);">

            <!-- Header -->
            <div style="background: #111A3A; color: #ffffff; padding: 20px; text-align: center;">
              <h2 style="margin: 0;">New Payment Confirmation</h2>
            </div>

            <!-- Body -->
            <div style="padding: 20px; color: #333333;">
              
              <p>
                ${name || "Client"} has submitted payment confirmation for a 
                <strong>Press Release</strong> (ID: ${pressId}).
              </p>

              <p>
                <strong>Email:</strong> ${email || "Not provided"}
              </p>

              <p>
                Press Release URL: 
                <span style="color: #D13C6F; font-weight: bold;">https://zeestmedia.com/press-release/?id=${pressId}</span> 
                
              </p>


              <p>
                <strong>Payment Method:</strong> 
                <span style="color: #D13C6F; font-weight: bold;">
                  ${paymentMethod}
                </span>
              </p>

              ${
                screenshot
                  ? `
                <p style="margin-top: 20px; color: green; font-weight: bold;">
                  Screenshot attached successfully.
                </p>
              `
                  : `
                <p style="margin-top: 20px; color: #999;">
                  No screenshot uploaded.
                </p>
              `
              }

              <hr style="margin: 20px 0;" />

              <p style="font-size: 12px; color: #666;">
                This payment confirmation was submitted via the website.
              </p>
            </div>

            <!-- Footer -->
            <div style="background: #f1f1f1; padding: 15px; font-size: 12px; color: #666; text-align: center;">
              <img 
                src="https://zeestmedia.com/logo/logo.png" 
                alt="Zeest Media Logo" 
                width="120" 
                style="margin-bottom: 10px;" 
              />

              <p>
                © ${new Date().getFullYear()} Zeest Media. All rights reserved.
              </p>
            </div>

          </div>
        </body>
      </html>
    `,
    });

    return NextResponse.json({
      success: true,
    });
  } catch (err: any) {
    console.error(err);

    return NextResponse.json(
      {
        success: false,
        error: err.message,
      },
      { status: 500 }
    );
  }
}