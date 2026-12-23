import { FileSpreadsheet } from "lucide-react";
import { readStoredReport } from "@/lib/reportStorage";
import { createSupabaseServerClient } from "@/lib/server";
import ReportComponent from "./ReportComponent";
import ReportRequestButton from "./ReportRequestButton";
import { Button } from "@/components/ui/button";

type Props = {
  params: Promise<{ slug: string }>;
};

function MessagePage({ title, message }: { title: string; message: string }) {
  return (
    <div className="w-full mx-auto min-h-screen flex items-center justify-center px-6 bg-gray-50">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-[#0B163F] mb-2">{title}</h1>
        <p className="text-gray-500 mb-3">{message}</p>
        <a href="/" className="mt-8">
        <Button variant={'default'}>
          Back To Home
        </Button>
        </a>
      </div>
    </div>
  );
}

function normalizedReportPath(value: string): string | null {
  try {
    const path = new URL(value, "https://zeestmedia.com").pathname;
    return path.replace(/\/+$/, "") || "/";
  } catch {
    return null;
  }
}

export default async function PublicReportPage({ params }: Props) {
  const { slug } = await params;

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return <MessagePage title="Sign in required" message="Please sign in to view or request this press release report." />;
  }

  const role = user.app_metadata?.role;
  const isReportStaff = role === "super-admin" || role === "sales";

  // Resolve by newsroom slug. Staff may view any customer's report, while
  // customers remain restricted to releases they own. No press-id is required
  // on the incoming report-page URL.
  const releasesQuery = supabase
    .from("press_release")
    .select("id, report, title, wp_pr_url");
  const { data: ownedReleases, error: pressReleaseError } = isReportStaff
    ? await releasesQuery
    : await releasesQuery.eq("user_id", user.id);

  const newsroomPath = normalizedReportPath(
    `https://zeestmedia.com/newsroom/${encodeURIComponent(slug)}`
  );
  const matchingReleases = newsroomPath
    ? (ownedReleases || []).filter(
        (release) =>
          typeof release.wp_pr_url === "string" &&
          normalizedReportPath(release.wp_pr_url) === newsroomPath
      )
    : [];
  const pressRelease = matchingReleases.length === 1 ? matchingReleases[0] : null;

  if (pressReleaseError || !pressRelease) {
    return <MessagePage title="Report Not Available" message="This press release was not found in your account, or you are not authorized to access it." />;
  }

  const requestedPath = normalizedReportPath(
    `https://zeestmedia.com/dashboard/press-report/${encodeURIComponent(slug)}/`
  );
  if (!requestedPath) {
    return <MessagePage title="Report Not Available" message="This report link is invalid." />;
  }

  const reportUrl = typeof pressRelease.report === "string" ? pressRelease.report.trim() : "";
  const savedReportPath = reportUrl ? normalizedReportPath(reportUrl) : null;

  // The owner is verified, but there is no report attached yet: allow them to
  // request one rather than treating them as unauthorized.
  if (!reportUrl) {
    if (isReportStaff) {
      return <MessagePage title="Report Not Ready" message="This press release has not been assigned a report yet." />;
    }
    const pressReleaseUrl = `https://zeestmedia.com/dashboard/press-report/${encodeURIComponent(slug)}/`;
    return (
      <div className="min-h-screen flex items-center justify-center px-6 bg-gray-50">
        <div className="w-full max-w-lg rounded-2xl border border-gray-100 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#D34586]/10 text-[#D34586]">
            <FileSpreadsheet className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold text-[#0B163F] mb-2">Your report is not ready yet</h1>
          <p className="text-gray-500 mb-6">
            {pressRelease.title ? `Request a distribution report for “${pressRelease.title}”.` : "Request a distribution report for this press release."}
          </p>
          <ReportRequestButton
            pressReleaseId={String(pressRelease.id)}
            clientEmail={user.email || ""}
            pressReleaseUrl={pressReleaseUrl}
          />
        </div>
      </div>
    );
  }

  // A report is attached to this owned release, but only serve it on the
  // matching report slug. A mismatch should not reveal another report.
  if (!savedReportPath || savedReportPath !== requestedPath) {
    return <MessagePage title="Report Not Available" message="The report linked to this press release does not match this URL." />;
  }

  const stored = await readStoredReport(slug);
  if (!stored || !stored.rows?.length) {
    return <MessagePage title="Report Not Found" message="The report is linked to your press release but its report data is not available yet." />;
  }

  const { settings, rows } = stored;
  const accessParam = `&press-id=${encodeURIComponent(String(pressRelease.id))}`;
  const pdfDownloadUrl = `/api/press-report/pdf?slug=${encodeURIComponent(slug)}${accessParam}`;
  const pdfPreviewUrl = `${pdfDownloadUrl}&mode=inline`;
  const excelDownloadUrl = `/api/press-report/excel?slug=${encodeURIComponent(slug)}${accessParam}`;

  return (
    <ReportComponent
      pdfPreviewUrl={pdfPreviewUrl}
      pdfDownloadUrl={pdfDownloadUrl}
      excelDownloadUrl={excelDownloadUrl}
      user={user}
      settings={settings}
      rows={rows}
    />
  );
}

// import { FileSpreadsheet } from "lucide-react";
// import { readStoredReport } from "@/lib/reportStorage";
// import { createSupabaseServerClient } from "@/lib/server";
// import ReportComponent from "./ReportComponent";
// import ReportRequestButton from "./ReportRequestButton";

// type Props = {
//   params: Promise<{ slug: string }>;
//   searchParams: Promise<{ "press-id"?: string | string[] }>;
// };

// function MessagePage({ title, message }: { title: string; message: string }) {
//   return (
//     <div className="w-full min-h-screen flex items-center justify-center px-6 bg-gray-50">
//       <div className="text-center">
//         <h1 className="text-2xl font-bold text-[#0B163F] mb-2">{title}</h1>
//         <p className="text-gray-500">{message}</p>
//       </div>
//     </div>
//   );
// }

// function normalizedReportPath(value: string): string | null {
//   try {
//     const path = new URL(value, "https://zeestmedia.com").pathname;
//     return path.replace(/\/+$/, "") || "/";
//   } catch {
//     return null;
//   }
// }

// export default async function PublicReportPage({ params, searchParams }: Props) {
//   const [{ slug }, query] = await Promise.all([params, searchParams]);
//   const pressIdValue = query["press-id"];
//   const pressId = Array.isArray(pressIdValue) ? pressIdValue[0] : pressIdValue;

//   if (!pressId) {
//     return <MessagePage title="Report Not Available" message="The press release ID is missing from this link." />;
//   }

//   const supabase = await createSupabaseServerClient();
//   const {
//     data: { user },
//     error: authError,
//   } = await supabase.auth.getUser();

//   if (authError || !user) {
//     return <MessagePage title="Sign in required" message="Please sign in to view or request this press release report." />;
//   }

//   // Resolve the user's own press release from the query parameter. Never trust
//   // the ID alone: the user_id condition is the ownership authorization check.
//   const { data: pressRelease, error: pressReleaseError } = await supabase
//     .from("press_release")
//     .select("id, report, title")
//     .eq("user_id", user.id)
//     .eq("wp_pr_url", 'https://zeestmedia.com/newsroom/'+slug)
//     .maybeSingle();

//   if (pressReleaseError || !pressRelease) {
//     return <MessagePage title="Report Not Available" message="This press release was not found in your account, or you are not authorized to access it." />;
//   }

//   const requestedPath = normalizedReportPath(
//     `https://zeestmedia.com/dashboard/press-report/${encodeURIComponent(slug)}/`
//   );
//   if (!requestedPath) {
//     return <MessagePage title="Report Not Available" message="This report link is invalid." />;
//   }

//   const reportUrl = typeof pressRelease.report === "string" ? pressRelease.report.trim() : "";
//   const savedReportPath = reportUrl ? normalizedReportPath(reportUrl) : null;

//   // The owner is verified, but there is no report attached yet: allow them to
//   // request one rather than treating them as unauthorized.
//   if (!reportUrl) {
//     const pressReleaseUrl = `https://zeestmedia.com/dashboard/press-report/${encodeURIComponent(slug)}/?press-id=${encodeURIComponent(String(pressRelease.id))}`;
//     return (
//       <div className="w-full min-h-screen flex items-center justify-center px-6 bg-gray-50">
//         <div className="w-full max-w-lg rounded-2xl border border-gray-100 bg-white p-8 text-center shadow-sm">
//           <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#D34586]/10 text-[#D34586]">
//             <FileSpreadsheet className="h-6 w-6" />
//           </div>
//           <h1 className="text-2xl font-bold text-[#0B163F] mb-2">Your report is not ready yet</h1>
//           <p className="text-gray-500 mb-6">
//             {pressRelease.title ? `Request a distribution report for “${pressRelease.title}”.` : "Request a distribution report for this press release."}
//           </p>
//           <ReportRequestButton
//             pressReleaseId={String(pressRelease.id)}
//             clientEmail={user.email || ""}
//             pressReleaseUrl={pressReleaseUrl}
//           />
//         </div>
//       </div>
//     );
//   }

//   // A report is attached to this owned release, but only serve it on the
//   // matching report slug. A mismatch should not reveal another report.
//   if (!savedReportPath || savedReportPath !== requestedPath) {
//     return <MessagePage title="Report Not Available" message="The report linked to this press release does not match this URL." />;
//   }

//   const stored = await readStoredReport(slug);
//   if (!stored || !stored.rows?.length) {
//     return <MessagePage title="Report Not Found" message="The report is linked to your press release but its report data is not available yet." />;
//   }

//   const { settings, rows } = stored;
//   const accessParam = `&press-id=${encodeURIComponent(String(pressRelease.id))}`;
//   const pdfDownloadUrl = `/api/press-report/pdf?slug=${encodeURIComponent(slug)}${accessParam}`;
//   const pdfPreviewUrl = `${pdfDownloadUrl}&mode=inline`;
//   const excelDownloadUrl = `/api/press-report/excel?slug=${encodeURIComponent(slug)}${accessParam}`;

//   return (
//     <ReportComponent
//       pdfPreviewUrl={pdfPreviewUrl}
//       pdfDownloadUrl={pdfDownloadUrl}
//       excelDownloadUrl={excelDownloadUrl}
//       user={user}
//       settings={settings}
//       rows={rows}
//     />
//   );
// }



// import { Bell, FileDown, FileSpreadsheet, Menu } from "lucide-react";
// import { headers } from "next/headers";
// import { readStoredReport } from "@/lib/reportStorage";
// import { createSupabaseServerClient } from "@/lib/server";
// import AppSidebar from "../../AppSidebar";
// import ReportComponent from "./ReportComponent";
// import { useSearchParams } from "next/navigation";

// type Props = {
//   params: Promise<{ slug: string }>;
// };

// function normalizedReportPath(value: string): string | null {
//   try {
//     // Accept either a full URL or a relative URL stored in press_release.report.
//     const path = new URL(value, "https://zeestmedia.com").pathname;
//     return path.replace(/\/+$/, "") || "/";
//   } catch {
//     return null;
//   }
// }

// function UnauthorizedPage() {
//   return (
//     <div className="w-full min-h-screen flex items-center justify-center px-6 bg-gray-50">
//       <div className="text-center">
//         <h1 className="text-2xl font-bold text-[#0B163F] mb-2">
//           Report Not Available
//         </h1>
//         <p className="text-gray-500">
//           You are not authorized to view this report, or the link is invalid.
//         </p>
//       </div>
//     </div>
//   );
// }
//   const [sendingReport, setSendingReport] = useState(false)

//  const handleSendRequestEmail = async (id: string) => {
//     if (!user) return;
//     setSendingReport(true);
//     try {
//       const res = await fetch("/api/request-report", {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify({
//           clientEmail: user.email,
//           pressReleaseId: id,
//           pressReleaseUrl: window.location.href + "/" + id,
//         }),
//       });

//       const data = await res.json();

//       if (!res.ok) {
//         setSendingReport(false)
//         toast.error("Failed to send request");
//         throw new Error(data.error || "Failed to send request");
//       }
//       setSendingReport(false)
//       toast.success("Report request sent successfully!")
//     } catch (error: any) {
//       setSendingReport(false)
//       console.error(error);
//       toast.error("Failed to send request");
//     }
//   }


// export default async function PublicReportPage({ params }: Props) {
//   const { slug } = await params;
//   const searchParams = useSearchParams();
//   const pressId = searchParams.get('press-id')
//   const supabase = await createSupabaseServerClient();
//   const {
//     data: { user },
//     error: authError,
//   } = await supabase.auth.getUser();

//   if (
//     authError !== null ||
//     !user ||
//     (user.app_metadata?.role !== "super-admin" &&
//       user.app_metadata?.role !== "sales")
//   ) {
//     return <UnauthorizedPage />;
//   }

//   const requestHeaders = await headers();
//   const requestHost =
//     requestHeaders.get("x-forwarded-host") || requestHeaders.get("host");
//   const requestProto = requestHeaders.get("x-forwarded-proto") || "https";
//   const origin = requestHost
//     ? `${requestProto}://${requestHost}`
//     : "https://zeestmedia.com";
//   const requestedPath = normalizedReportPath(
//     `${origin}/dashboard/press-report/${encodeURIComponent(slug)}/`
//   );

//   if (!requestedPath) return <UnauthorizedPage />;

//   // Check the authenticated user's own press releases for an exact report path.
//   const { data: ownedReleases, error: releasesError } = await supabase
//     .from("press_release")
//     .select("report")
//     .eq('id', pressId)
//     .eq("user_id", user.id)
//     .not("report", "is", null);

//   if (
//     releasesError ||
//     !ownedReleases?.some(
//       (release) =>
//         typeof release.report === "string" &&
//         normalizedReportPath(release.report) === requestedPath
//     )
//   ) {
//     return <UnauthorizedPage />; 

//     // If no report then send 
//     <motion.div
//                   key="analytics"
//                   initial={{ opacity: 0, y: 20 }}
//                   animate={{ opacity: 1, y: 0 }}
//                   exit={{ opacity: 0, y: -20 }}
//                 >

//                     <Button
//                       className="bg-[#D34586] hover:bg-[#D34586]/90 text-white cursor-pointer px-3 py-3 text-md"
//                       onClick={async () => await handleSendRequestEmail(selectedPR.id)}
//                     >
//                       {
//                         sendingReport ? <Loader className='animate-spin' />
//                           : <FileText />
//                       }
//                       Request Report
//                     </Button>

//                 </motion.div>
//   }

//   // Only load report contents after role and ownership have both been verified.
//   const stored = await readStoredReport(slug);

//   if (!stored || !stored.rows?.length) {
//     return (
//       <div className="w-full min-h-screen flex items-center justify-center px-6 bg-gray-50">
//         <div className="text-center">
//           <h1 className="text-2xl font-bold text-[#0B163F] mb-2">
//             Report Not Found - not stored
//           </h1>
//           <p className="text-gray-500">
//             This report link is invalid or is no longer available.
//           </p>
//         </div>
//       </div>
//     );
//   }

//   const { settings, rows } = stored;
//   const pdfDownloadUrl = `/api/press-report/pdf?slug=${encodeURIComponent(slug)}`;
//   const pdfPreviewUrl = `${pdfDownloadUrl}&mode=inline`;
//   const excelDownloadUrl = `/api/press-report/excel?slug=${encodeURIComponent(slug)}`;

//   return <ReportComponent pdfPreviewUrl={pdfPreviewUrl} pdfDownloadUrl={pdfDownloadUrl} excelDownloadUrl={excelDownloadUrl} user={user}settings={settings} rows={rows} />
// }
