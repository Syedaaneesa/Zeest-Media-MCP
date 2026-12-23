import { NextResponse } from "next/server";
import { Resend } from "resend";

export async function POST(req: Request) {
    const statusMap = {
    scheduled: {
      title: "Your Press Release Has Been Scheduled",
      message:
        "Great news! Your press release has been approved and scheduled for publication.",
      color: "#8b5cf6",
    },
    published: {
      title: "Your Press Release is Live 🚀",
      message:
        "Congratulations! Your press release has been successfully published and is now live.",
      color: "#1676bf",
    },
    rejected: {
      title: "Update on Your Press Release",
      message:
        "Unfortunately, your press release was not approved. Please review the feedback below.",
      color: "#ef4444",
    },
  };

  try {
    const data = await req.json();
    const resend = new Resend(process.env.RESEND_API_KEY);
    const currentStatus = statusMap[data?.status as keyof typeof statusMap];
    
    await resend.emails.send({
      from: "Zeest Media <info@zeestmedia.com>",
      to: [data.email],
      subject: currentStatus?.title,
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
              
              <p style="font-size: 16px; font-weight: bold; color: ${currentStatus?.color};">
                ${currentStatus?.title}
              </p>

              <p>${currentStatus?.message}</p>
              ${data?.note && ` <p style="color: red;"><strong>Note:</strong> ${data?.note}</p>`}
              <p><strong>Press Release Title:</strong> ${data?.pressTitle}</p>
              <p><strong>Press Release ID:</strong> ${data?.pressId}</p>

              ${data?.status === "scheduled" && data?.scheduledDate
          ? `
                  <p><strong>Scheduled Date:</strong> ${data?.scheduledDate}</p>
                `
          : ""
        }

              ${data?.status === "published"
          ? `
                  <p><strong>View Your Live Press Release:</strong></p>
                  <a href="${data?.pressLink}" style="color:#1676bf;">
                    ${data?.pressLink}
                  </a>
                `
          : `
                  <p><strong>View Your Submission:</strong></p>
                  <a href="${data?.pressLink}" style="color:#1676bf;">
                    ${data?.pressLink}
                  </a>
                `
        }

              ${data?.adminMessage
          ? `
                  <hr style="margin: 20px 0;" />
                  <p><strong>Message from our team:</strong></p>
                  <p style="background:#f9f9f9; padding:12px; border-left:4px solid ${currentStatus.color}; border-radius:5px;">
                    ${data?.adminMessage}
                  </p>
                `
          : ""
        }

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