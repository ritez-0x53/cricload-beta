import { MatchListPage } from "@/components/MatchListPage";

export default function Completed() {
  return <MatchListPage title="Recent results" description="Browse recently completed matches." defaultStatus="completed" />;
}