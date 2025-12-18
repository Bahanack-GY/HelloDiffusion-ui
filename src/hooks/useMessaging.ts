import { useMutation } from '@tanstack/react-query';
import { api } from '../lib/api';

export type SendMessageData = {
    senderName: string;
    recipients: (string | { phone: string; name?: string })[];
    content: string;
    // Les fichiers ne sont pas encore supportés par le backend pour l'envoi WhatsApp
    // files?: File[]; 
};

export type SendFlyerData = {
    file: File;
    config: { x: number; y: number; fontSize: number; color: string; previewWidth?: number; previewHeight?: number; fontFamily?: string, qrConfig?: { enabled: boolean, x: number, y: number, size: number } };
    senderName: string;
    recipients: { phone: string; name?: string }[];
};

export const useSendMessage = () => {
    // const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (data: SendMessageData) => {
            const response = await api.post('/messaging/send', data);
            return response.data;
        },
        onSuccess: () => {
            // Invalider ou rafraîchir l'historique si on l'affichait
            // queryClient.invalidateQueries({ queryKey: ['messages'] });
        },
    });
};

export const useSendFlyer = () => {
    return useMutation({
        mutationFn: async (data: SendFlyerData) => {
            const formData = new FormData();
            formData.append('file', data.file);
            formData.append('config', JSON.stringify(data.config));
            formData.append('senderName', data.senderName);
            formData.append('recipients', JSON.stringify(data.recipients));

            const response = await api.post('/messaging/send-flyer', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });
            return response.data;
        },
    });
};

export const usePreviewFlyer = () => {
    return useMutation({
        mutationFn: async (data: Omit<SendFlyerData, 'senderName' | 'recipients'> & { senderName?: string, recipients?: any[] }) => {
            const formData = new FormData();
            formData.append('file', data.file);
            formData.append('config', JSON.stringify(data.config));

            const response = await api.post('/messaging/preview-flyer', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });
            return response.data;
        },
    });
};
