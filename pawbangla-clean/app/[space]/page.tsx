import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { AdoptionPage, RehomePage } from "../native/adoption";
import { DirectoryPage } from "../native/directory";
import { SosPage, SosReportPage } from "../native/sos";
import { CommunityPage, SharePage } from "../native/community";
import { SimplePage } from "../native/simple";

const spaces: Record<string, { title: string; description: string }> = {
  adopt: { title: "Free pet adoption · PawBangla", description: "Browse approved, free pet rehoming posts in Bangladesh." },
  rehome: { title: "Rehome a pet · PawBangla", description: "Submit a free rehoming post for review." },
  "find-care": { title: "Clinics and pet shops · PawBangla", description: "Find sourced animal care listings across Bangladesh." },
  care: { title: "Pet care · PawBangla", description: "Practical pet care information and service links." },
  help: { title: "Pet SOS · PawBangla", description: "See reviewed lost, found and injured pet reports." },
  "report-cat": { title: "Report a pet SOS · PawBangla", description: "Submit a lost, found or injured pet report for review." },
  community: { title: "Pet community · PawBangla", description: "Approved photos shared by PawBangla members." },
  "share-photo": { title: "Share a pet photo · PawBangla", description: "Submit a pet photo for review." },
  about: { title: "About PawBangla", description: "Learn about the PawBangla community project." },
  "verify-adopter": { title: "Identity checks · PawBangla", description: "Current status of private identity checks." },
};

export async function generateMetadata({ params }: { params: Promise<{ space: string }> }): Promise<Metadata> {
  const page = spaces[(await params).space];
  return page ? { title: page.title, description: page.description } : {};
}

export default async function SpacePage({ params, searchParams }: { params: Promise<{ space: string }>; searchParams?: Promise<Record<string, string | string[] | undefined>> }) {
  const { space } = await params;
  const query = await searchParams;
  if (!spaces[space]) notFound();
  switch (space) {
    case "adopt": return <AdoptionPage />;
    case "rehome": return <RehomePage />;
    case "find-care": return <DirectoryPage initialDivision={typeof query?.division === "string" ? query.division : ""} />;
    case "help": return <SosPage />;
    case "report-cat": return <SosReportPage />;
    case "community": return <CommunityPage />;
    case "share-photo": return <SharePage />;
    default: return <SimplePage space={space} />;
  }
}
