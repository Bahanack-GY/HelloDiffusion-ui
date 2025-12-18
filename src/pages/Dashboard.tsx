import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Card } from '../components/ui/Card';
import { api } from '../lib/api';
import { MessageSquare, Users, FileImage } from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
} from 'recharts';

interface Stats {
  counters: {
    totalMessages: number;
    totalCampaigns: number;
    totalInvitations: number;
  };
  chartData: {
    date: string;
    messages: number;
    flyers: number;
  }[];
}

const Dashboard = () => {
    const { t } = useTranslation();
    const [stats, setStats] = useState<Stats | null>(null);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const res = await api.get('/messaging/stats');
                setStats(res.data);
            } catch (error) {
                console.error('Failed to fetch stats', error);
            }
        };
        fetchStats();
    }, []);

    if (!stats) {
        return <div className="p-8 text-center text-gray-500">{t('common.loading')}</div>;
    }

    return (
        <div className="max-w-6xl mx-auto space-y-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-8">{t('dashboard.title')}</h1>

            {/* Counters */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="p-6 flex items-center space-x-4 border-l-4 border-l-blue-500">
                    <div className="p-3 bg-blue-100 rounded-full">
                        <MessageSquare className="w-8 h-8 text-blue-600" />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-gray-500">{t('dashboard.messages_sent')}</p>
                        <h3 className="text-2xl font-bold text-gray-900">{stats.counters.totalMessages}</h3>
                    </div>
                </Card>

                <Card className="p-6 flex items-center space-x-4 border-l-4 border-l-orange-500">
                    <div className="p-3 bg-orange-100 rounded-full">
                        <FileImage className="w-8 h-8 text-orange-600" />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-gray-500">{t('dashboard.campaigns_created')}</p>
                        <h3 className="text-2xl font-bold text-gray-900">{stats.counters.totalCampaigns}</h3>
                    </div>
                </Card>

                <Card className="p-6 flex items-center space-x-4 border-l-4 border-l-green-500">
                    <div className="p-3 bg-green-100 rounded-full">
                        <Users className="w-8 h-8 text-green-600" />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-gray-500">{t('dashboard.invitations_sent')}</p>
                        <h3 className="text-2xl font-bold text-gray-900">{stats.counters.totalInvitations}</h3>
                    </div>
                </Card>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 h-96">
                <Card className="p-6 h-full flex flex-col">
                    <h3 className="text-lg font-bold text-gray-800 mb-4">{t('dashboard.activity_overview')}</h3>
                    <div className="flex-1 w-full min-h-0">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={stats.chartData}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="date" />
                                <YAxis />
                                <Tooltip />
                                <Legend />
                                <Line type="monotone" dataKey="messages" stroke="#3b82f6" activeDot={{ r: 8 }} name={t('dashboard.series_messages')} />
                                <Line type="monotone" dataKey="flyers" stroke="#f97316" name={t('dashboard.series_flyers')} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </Card>

                 <Card className="p-6 h-full flex flex-col">
                    <h3 className="text-lg font-bold text-gray-800 mb-4">{t('dashboard.volume_distribution')}</h3>
                    <div className="flex-1 w-full min-h-0">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={stats.chartData}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="date" />
                                <YAxis />
                                <Tooltip />
                                <Legend />
                                <Bar dataKey="messages" fill="#3b82f6" stackId="a" name={t('dashboard.series_messages')} />
                                <Bar dataKey="flyers" fill="#f97316" stackId="a" name={t('dashboard.series_flyers')} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </Card>
            </div>
        </div>
    );
};

export default Dashboard;
