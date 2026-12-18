import { copy } from "@fire-service-law/laws";
import { LawsView } from "@/components/laws-view";

export const metadata = {
  title: copy.laws.title,
};

export default function LawsPage() {
  return <LawsView />;
}
