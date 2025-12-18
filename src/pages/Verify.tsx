import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { api } from '../lib/api';

type InvitationStatus = 'SENT' | 'SCANNED' | 'VERIFIED';

interface Invitation {
    id: string;
    recipientName: string;
    status: InvitationStatus;
    scannedAt: string;
}

export default function Verify() {
    const { id } = useParams<{ id: string }>();
    const [invitation, setInvitation] = useState<Invitation | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!id) return;

        api.get(`/invitations/${id}/verify`)
            .then(res => {
                if (res.data.valid) {
                    setInvitation(res.data.invitation);
                } else {
                    setError("Invitation invalide ou introuvable.");
                }
            })
            .catch(() => {
                setError("Erreur lors de la vérification.");
            })
            .finally(() => setLoading(false));
    }, [id]);

    if (loading) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
                <Loader2 className="w-12 h-12 text-brand-orange animate-spin mb-4" />
                <p className="text-lg font-medium text-gray-600">Vérification de l'invitation...</p>
            </div>
        );
    }

    if (error || !invitation) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-red-50 p-4">
                <div className="bg-white p-8 rounded-2xl shadow-xl text-center max-w-md w-full border-t-8 border-red-500">
                    <XCircle className="w-20 h-20 text-red-500 mx-auto mb-6" />
                    <h1 className="text-2xl font-bold text-gray-800 mb-2">Accès Refusé</h1>
                    <p className="text-gray-600">{error || "Invitation invalide."}</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-green-50 p-4">
             <div className="bg-white p-10 rounded-2xl shadow-xl text-center max-w-md w-full border-t-8 border-green-500 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-green-400 to-green-600"></div>
                
                <CheckCircle className="w-24 h-24 text-green-500 mx-auto mb-6 drop-shadow-lg" />
                
                <h1 className="text-3xl font-extrabold text-gray-900 mb-2 uppercase tracking-tight">Accès Autorisé</h1>
                <div className="w-16 h-1 bg-green-200 mx-auto mb-6 rounded-full"></div>
                
                <p className="text-gray-500 uppercase text-xs font-bold tracking-wider mb-1">Invité</p>
                <h2 className="text-2xl font-bold text-brand-black mb-6">{invitation.recipientName || "Invité"}</h2>

                <div className="bg-gray-50 rounded-lg p-4 text-left text-sm space-y-2 border border-gray-100">
                    <div className="flex justify-between">
                        <span className="text-gray-500">Statut :</span>
                        <span className="font-bold text-green-600 uppercase badge bg-green-100 px-2 rounded">
                            {invitation.status}
                        </span>
                    </div>
                    <div className="flex justify-between">
                         <span className="text-gray-500">ID :</span>
                         <span className="font-mono text-gray-400 text-xs">{invitation.id.slice(0, 8)}...</span>
                    </div>
                </div>

                <p className="mt-8 text-xs text-center text-gray-400">
                    Scanné le {new Date(invitation.scannedAt).toLocaleString()}
                </p>
            </div>
        </div>
    );
}
