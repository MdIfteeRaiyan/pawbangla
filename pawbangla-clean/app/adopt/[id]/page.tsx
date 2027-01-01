import { AdoptionDetail } from "../../native/adoption";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return <AdoptionDetail id={(await params).id} />;
}
