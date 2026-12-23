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
      subject: "New Content Marketing Order Received",
      html: `
      <html>
        <body style="font-family: Arial, sans-serif; background:#f5f5f5; padding:20px;">
          <div style="max-width:600px; margin:auto; background:#fff; border-radius:10px; overflow:hidden;">

            <div style="background:#111A3A; color:#fff; padding:20px; text-align:center;">
              <h2>New Content Marketing Order Received</h2>
            </div>

            <div style="padding:20px; color:#333;">
              <h3>Client Details</h3>
              <p><strong>Name:</strong> ${data?.name}</p>
              <p><strong>Email:</strong> ${data?.email}</p>
              <p><strong>Order ID:</strong> ${data?.orderId}</p>

              <hr/>

              <h3>Websites Ordered</h3>
              ${data?.websites.map((w: any) => `
                <div style="background:#f9f9f9; padding:10px; margin-bottom:10px; border-radius:6px;">
                  <p><strong>Site:</strong> ${w.siteName || w.url}</p>
                  <p><strong>URL:</strong> ${w.url}</p>
                  <p><strong>Price:</strong> $${w.price}</p>
                  ${w.da ? `<p><strong>DA:</strong> ${w.da}</p>` : ""}
                  ${w.niche ? `<p><strong>Niche:</strong> ${w.niche}</p>` : ""}
                </div>
              `).join("")}

              <hr/>

              <p><strong>Total Amount:</strong> $${data?.total}</p>
              <hr/>
              <p><strong>Paid Amount:</strong> $${data?.paid_amount}</p>
              <p><strong>Payment ID:</strong> ${data?.paymentId}</p>
              ${data.coupon ? `<p><strong>Coupon:</strong> ${data.coupon}</p>` : ""}
            </div>

            <div style="background:#f1f1f1; padding:15px; text-align:center; font-size:12px;">
              © ${new Date().getFullYear()} Zeest Media
            </div>

          </div>
        </body>
      </html>
    `,
    });

    await resend.emails.send({
      from: "Zeest Media <info@zeestmedia.com>",
      to: [data?.email],
      subject: "Order Confirmed",
      html: `
      <html>
        <body style="font-family:Arial,sans-serif;background:#f5f5f5;padding:20px;">
          <div style="max-width:600px;margin:auto;background:#fff;border-radius:10px;overflow:hidden;">

            <div style="background:#111A3A;color:#fff;padding:20px;text-align:center;">
              <h2>Thank you, ${data?.name} 🎉</h2>
            </div>

            <div style="padding:20px;color:#333;">
              <p>Your guest post order has been received successfully.</p>

              <h3>Websites Purchased</h3>
              ${data?.websites.map((w: any) => `
                <div style="background:#f9f9f9;padding:10px;margin-bottom:10px;border-radius:6px;">
                  <p><strong>Site:</strong> ${w.websiteName || w.url}</p>
                  <p><strong>Price:</strong> $${w.price}</p>
                </div>
              `).join("")}

              <hr/>

              <p><strong>Total Amount:</strong> $${data?.total}</p>
              <hr/>
              <p><strong>Paid Amount:</strong> $${data?.paid_amount}</p>
              <p><strong>Payment ID:</strong> ${data?.paymentId}</p>
              ${data.coupon ? `<p><strong>Coupon:</strong> ${data.coupon}</p>` : ""}

              <p style="margin-top:20px;">
                Our team will start processing your request shortly.
              </p>

              <p>
                Best regards,<br/>
                <strong>Zeest Media Team</strong>
              </p>
            </div>

            <div style="background:#f1f1f1;padding:15px;text-align:center;font-size:12px;">
              © ${new Date().getFullYear()} Zeest Media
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