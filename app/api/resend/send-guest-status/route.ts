import { NextResponse } from "next/server";
import { Resend } from "resend";

export async function POST(req: Request) {
  const statusMap = {
    scheduled: {
      title: "Your Guest Post Has Been Scheduled",
      message:
        "Great news! Your guest post has been approved and scheduled for publication.",
      color: "#8b5cf6",
    },
    published: {
      title: "Your Guest Post Is Live 🚀",
      message:
        "Congratulations! Your guest post has been successfully published.",
      color: "#1676bf",
    },
    rejected: {
      title: "Update on Your Guest Post Order",
      message:
        "Unfortunately, your guest post order could not be approved. Please review the details below.",
      color: "#ef4444",
    },
  };

  try {
    const data = await req.json();
    const resend = new Resend(process.env.RESEND_API_KEY);

    const currentStatus =
      statusMap[data.status as keyof typeof statusMap];

    await resend.emails.send({
      from: "Zeest Media <info@zeestmedia.com>",
      to: [data.email],
      subject: currentStatus.title,
      html: `
      <html>
        <body style="font-family:Arial,sans-serif;background:#f5f5f5;padding:20px;">
          <div style="max-width:600px;margin:auto;background:#fff;border-radius:10px;overflow:hidden;box-shadow:0 5px 20px rgba(0,0,0,.08);">

            <div style="background:#111A3A;color:#fff;padding:20px;text-align:center;">
              <h2 style="margin:0;">Guest Post Order Update</h2>
            </div>

            <div style="padding:24px;color:#333;">

              <h3 style="color:${currentStatus.color};margin-top:0;">
                ${currentStatus.title}
              </h3>

              <p>${currentStatus.message}</p>

              ${data.note
          ? `<p style="color:#ef4444;"><strong>Note:</strong> ${data.note}</p>`
          : ""
        }

              <hr />

              <h4>Order Details</h4>

              <p><strong>Order ID:</strong> ${data.id}</p>
              <p><strong>Status:</strong> ${data.status}</p>
              <p><strong>Total:</strong> $${Number(data.total).toFixed(2)}</p>
              <p><strong>Paid:</strong> ${data.paid ? "Yes" : "No"}</p>

              ${data.coupon
          ? `<p><strong>Coupon:</strong> ${data.coupon}</p>`
          : ""
        }

              ${data.paypal_order_id
          ? `<p><strong>PayPal Order ID:</strong> ${data.paypal_order_id}</p>`
          : ""
        }

              ${Array.isArray(data.websites) && data.websites.length
          ? `
      <h4 style="margin:24px 0 12px;">Selected Websites</h4>

      <table
        width="100%"
        cellpadding="8"
        cellspacing="0"
        style="
          border-collapse:collapse;
          font-size:14px;
          border:1px solid #e5e7eb;
        "
      >
        <thead>
          <tr style="background:#f8fafc;">
            <th align="left" style="border:1px solid #e5e7eb;">Website</th>
            <th align="right" style="border:1px solid #e5e7eb;">Price</th>
          </tr>
        </thead>

        <tbody>
          ${data.websites
            .map(
              (site: any) => `
                <tr>
                  <td style="border:1px solid #e5e7eb;">
                    <strong>${site.websiteName || site.website || "-"}</strong><br>
                    <a
                      href="${site.url}"
                      style="color:#1676bf;text-decoration:none;font-size:12px;"
                    >
                      ${site.url}
                    </a>
                  </td>

                    <td align="right" style="border:1px solid #e5e7eb;">
                    <strong>$${Number(site.price || 0).toFixed(2)}</strong>
                  </td>
                </tr>
              `
            )
            .join("")}
        </tbody>
      </table>
    `
          : ""
        }

              ${data.adminMessage
          ? `
                    <hr />
                    <h4>Message from our team</h4>
                    <div style="background:#f9f9f9;padding:12px;border-left:4px solid ${currentStatus.color};border-radius:4px;">
                      ${data.adminMessage}
                    </div>
                  `
          : ""
        }

              <br>

              <p>
                Thank you for choosing <strong>Zeest Media</strong>.
                If you have any questions, simply reply to this email.
              </p>

              <p>
                Best regards,<br>
                <strong>Zeest Media Team</strong>
              </p>

            </div>

            <div style="background:#f1f1f1;padding:16px;text-align:center;font-size:12px;color:#666;">
              <img src="https://zeestmedia.com/logo/logo.png" width="120" alt="Zeest Media" />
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
      {
        success: false,
        error: err.message,
      },
      {
        status: 500,
      }
    );
  }
}