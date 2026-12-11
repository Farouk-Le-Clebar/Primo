import { MessageSquareDashed } from "lucide-react";
import EmptyState from "../../../../ui/EmptyState";
import { Route, Trash2 } from "lucide-react";
import { useState } from "react";
import FeedbackJourneyModal from "./FeedbackJourneyModal";
import {
    Table,
    TableHead,
    TableRow,
    TableHeaderCell,
    TableBody,
    TableCell,
} from "@tremor/react";

type FeedbacksTableProps = {
    feedbacks: any[];
    isWorking: boolean;
    isDeletePending: boolean;
    onDelete: (id: string) => void;
};

const FeedbacksTable = ({ feedbacks, isWorking, isDeletePending, onDelete }: FeedbacksTableProps) => {
    const [journey, setJourney] = useState<{ sessionId: string; title: string } | null>(null);

    return (
        <div className="overflow-x-auto">
            <Table>
                <TableHead>
                    <TableRow className="border-b border-gray-200 dark:border-white/5">
                        <TableHeaderCell className="text-gray-500 dark:text-gray-400">Date</TableHeaderCell>
                        <TableHeaderCell className="text-gray-500 dark:text-gray-400">Auteur</TableHeaderCell>
                        <TableHeaderCell className="text-gray-500 dark:text-gray-400">Sujet</TableHeaderCell>
                        <TableHeaderCell className="text-gray-500 dark:text-gray-400">Message</TableHeaderCell>
                        <TableHeaderCell className="text-right text-gray-500 dark:text-gray-400">Actions</TableHeaderCell>
                    </TableRow>
                </TableHead>
                
                <TableBody>
                    {feedbacks.map((feedback) => (
                        <TableRow key={feedback.id} className="hover:bg-gray-50 dark:hover:bg-white/[0.02] transition-colors">
                            <TableCell className="text-xs tabular-nums text-gray-600 dark:text-gray-400">
                                {new Date(feedback.createdAt).toLocaleDateString('fr-FR', { 
                                    day: '2-digit', month: 'short', year: 'numeric' 
                                })}
                            </TableCell>
                            <TableCell className="font-medium text-gray-900 dark:text-gray-200">
                                {feedback.user ? (
                                    <div className="flex flex-col">
                                        <span>{feedback.user.firstName} {feedback.user.surName}</span>
                                        <span className="text-xs text-gray-400 font-normal">{feedback.user.email}</span>
                                    </div>
                                ) : (
                                    <span className="text-gray-400 italic text-xs">Utilisateur supprimé</span>
                                )}
                            </TableCell>
                            <TableCell className="text-gray-900 dark:text-gray-200 font-medium">
                                {feedback.title}
                            </TableCell>
                            <TableCell className="text-gray-600 dark:text-gray-400 max-w-xs truncate" title={feedback.description}>
                                {feedback.description}
                            </TableCell>
                            
                            <TableCell className="text-right">
                                {feedback.analyticsSessionId && (
                                    <button
                                        onClick={() => setJourney({ sessionId: feedback.analyticsSessionId, title: feedback.title })}
                                        className="p-2 text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-500/10 rounded-lg transition-colors cursor-pointer"
                                        title="Voir le parcours avant ce retour"
                                    >
                                        <Route className="w-4 h-4" />
                                    </button>
                                )}
                                <button
                                    onClick={() => {
                                        if(window.confirm("Êtes-vous sûr de vouloir supprimer ce retour ?")) {
                                            onDelete(feedback.id);
                                        }
                                    }}
                                    disabled={isDeletePending}
                                    className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-colors cursor-pointer"
                                    title="Supprimer le feedback"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>

            {journey && <FeedbackJourneyModal sessionId={journey.sessionId} title={journey.title} onClose={() => setJourney(null)} />}

            {feedbacks.length === 0 && !isWorking && (
                <EmptyState icon={MessageSquareDashed} title="Aucun retour pour l’instant" description="Les suggestions et signalements envoyés depuis l’app s’afficheront ici." size="sm" framed={false} />
            )}
        </div>
    );
};

export default FeedbacksTable;