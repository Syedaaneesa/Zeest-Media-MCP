import { NextRequest, NextResponse } from "next/server";
import HTMLtoDOCX from "html-to-docx";

export async function POST(req: NextRequest) {
  try {
    const { html, topic } = await req.json();

    const styledHtml = `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; font-size: 11pt; color: #1a1a1a; line-height: 1.6; }
            h1 { font-size: 22pt; font-weight: bold; color: #D34586; margin-top: 24pt; margin-bottom: 8pt; }
            h2 { font-size: 16pt; font-weight: bold; color: #222222; margin-top: 18pt; margin-bottom: 6pt; }
            h3 { font-size: 13pt; font-weight: bold; color: #333333; margin-top: 14pt; margin-bottom: 4pt; }
            p { margin-top: 0; margin-bottom: 10pt; }
            ul, ol { margin-bottom: 10pt; padding-left: 20pt; }
            li { margin-bottom: 4pt; }
            strong, b { font-weight: bold; }
            em, i { font-style: italic; }
          </style>
        </head>
        <body>${html}</body>
      </html>
    `;

    const docxBuffer = await HTMLtoDOCX(styledHtml, null, {
      table: { row: { cantSplit: true } },
      footer: true,
      pageNumber: true,
      margins: { top: 1440, right: 1440, bottom: 1440, left: 1440 },
      font: "Arial",
      fontSize: 22,
      title: topic || "Press Release",
    });

    return new NextResponse(docxBuffer, {
      status: 200,
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "Content-Disposition": `attachment; filename="press-release.docx"`,
      },
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to generate document" }, { status: 500 });
  }
}