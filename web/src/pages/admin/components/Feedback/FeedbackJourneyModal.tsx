import { useQuery } from "@tanstack/react-query";
import { Route } from "lucide-react";
import LoadingPrimoLogo from "../../../../components/animations/LoadingPrimoLogo";
import Modal from "../../../../ui/Modal";
import { getAnalyticsSession } from "../../../../requests/analytics";
import type { AnalyticsSessionRecord } from "../../../../types/analytics";
import SessionJourneyView from "../UsersList/UserProfile/SessionJourneyView";

type FeedbackJourneyModalProps = { sessionId: string; title: string; onClose: () => void };

export default function FeedbackJourneyModal({ sessionId, title, onClose }: FeedbackJourneyModalProps) {
  const { data: session, isPending, isError } = useQuery<AnalyticsSessionRecord>({
    queryKey: ["analyticsSession", sessionId],
    queryFn: () => getAnalyticsSession(sessionId),
  });

  return (
    <Modal title="Parcours avant ce retour" subtitle={title} icon={Route} size="xl" bodyClassName="@container" onClose={onClose}>
      {isPending && <div className="flex justify-center py-12"><LoadingPrimoLogo className="h-8 w-8 dark:invert" /></div>}
      {isError && <p className="p-5 text-sm text-gray-500">Parcours introuvable (session supprimée ou jamais envoyée).</p>}
      {session && <SessionJourneyView session={session} />}
    </Modal>
  );
}
