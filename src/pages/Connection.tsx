import { useState, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { RefreshCw, Unplug, CheckCircle, Loader } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { api } from '../lib/api';

const Connection = () => {
    const { t } = useTranslation();
    const [status, setStatus] = useState<'open' | 'connecting' | 'close'>('connecting');
    const [qrCode, setQrCode] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const fetchStatus = async () => {
        try {
            const res = await api.get('/whatsapp/status');
            setStatus(res.data.status);
            setQrCode(res.data.qrCode);
        } catch (error) {
            console.error('Failed to fetch status', error);
        }
    };

    const handleLogout = async () => {
        if (!confirm(t('connection.confirm_disconnect'))) return;
        setIsLoading(true);
        try {
            await api.post('/whatsapp/logout');
            await fetchStatus();
        } catch (error) {
            console.error('Logout failed', error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchStatus();
        const interval = setInterval(fetchStatus, 3000); // Polling every 3s
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="max-w-4xl mx-auto py-8 px-4">
            <h1 className="text-3xl font-bold text-gray-900 mb-8 flex items-center gap-2">
                {t('connection.title')}
            </h1>

            <div className="grid md:grid-cols-2 gap-8">
                {/* Status Card */}
                <Card className="p-6 flex flex-col items-center justify-center min-h-[300px]">
                    {status === 'open' ? (
                        <div className="text-center">
                            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <CheckCircle className="w-10 h-10 text-green-600" />
                            </div>
                            <h2 className="text-2xl font-bold text-green-700 mb-2">{t('connection.status_connected')}</h2>
                            <p className="text-gray-500 mb-6">{t('connection.status_connected_desc')}</p>
                            
                            <Button 
                                variant="outline" 
                                className="text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700"
                                onClick={handleLogout}
                                disabled={isLoading}
                            >
                                <Unplug className="w-4 h-4 mr-2" />
                                {t('connection.disconnect_btn')}
                            </Button>
                        </div>
                    ) : (
                        <div className="text-center">
                            <h2 className="text-xl font-bold text-gray-800 mb-4">{t('connection.status_scan')}</h2>
                            {qrCode ? (
                                <div className="bg-white p-4 rounded-xl shadow-sm border inline-block mb-4">
                                    <QRCodeSVG value={qrCode} size={256} />
                                </div>
                            ) : (
                                <div className="w-64 h-64 bg-gray-100 rounded-xl flex items-center justify-center mb-4 mx-auto animate-pulse">
                                    <Loader className="w-8 h-8 text-gray-400 animate-spin" />
                                </div>
                            )}
                            <p className="text-sm text-gray-500 max-w-xs mx-auto">
                                {t('connection.status_scan_desc')}
                            </p>
                        </div>
                    )}
                </Card>

                {/* Instructions / Info */}
                <Card className="p-6 bg-blue-50 border-blue-100">
                    <h3 className="font-bold text-blue-900 mb-4 flex items-center gap-2">
                        {t('connection.how_it_works')}
                    </h3>
                    <ul className="space-y-3 text-blue-800 text-sm">
                        <li className="flex gap-2">
                            <span className="font-bold bg-blue-200 w-6 h-6 rounded-full flex items-center justify-center text-xs shrink-0">1</span>
                            {t('connection.step_1')}
                        </li>
                        <li className="flex gap-2">
                            <span className="font-bold bg-blue-200 w-6 h-6 rounded-full flex items-center justify-center text-xs shrink-0">2</span>
                            <span dangerouslySetInnerHTML={{ __html: t('connection.step_2') }} />
                        </li>
                        <li className="flex gap-2">
                            <span className="font-bold bg-blue-200 w-6 h-6 rounded-full flex items-center justify-center text-xs shrink-0">3</span>
                            <span dangerouslySetInnerHTML={{ __html: t('connection.step_3') }} />
                        </li>
                        <li className="flex gap-2">
                            <span className="font-bold bg-blue-200 w-6 h-6 rounded-full flex items-center justify-center text-xs shrink-0">4</span>
                            {t('connection.step_4')}
                        </li>
                    </ul>

                    <div className="mt-8 pt-6 border-t border-blue-200">
                        <h4 className="font-bold text-blue-900 mb-2">{t('connection.troubleshooting')}</h4>
                        <p className="text-xs text-blue-800 mb-4">
                            {t('connection.troubleshooting_desc')}
                        </p>
                        <Button 
                            variant="primary" 
                            size="sm" 
                            className="w-full bg-blue-600 hover:bg-blue-700"
                            onClick={fetchStatus}
                        >
                            <RefreshCw className="w-4 h-4 mr-2" />
                            {t('connection.refresh_btn')}
                        </Button>
                    </div>
                </Card>
            </div>
        </div>
    );
};

export default Connection;
