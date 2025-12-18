import React, { useState } from "react";
import { Send, Download, Upload, FileSpreadsheet, Paperclip, X, Check } from "lucide-react";
import Papa from "papaparse";
import { Card } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { Loader } from "../components/ui/Loader";
import { useTranslation } from "react-i18next";
import { useSendMessage } from "../hooks/useMessaging";

const BulkMessaging = () => {
    const { t } = useTranslation();
    const { mutate: sendMessage, isPending: isSending } = useSendMessage();
    
    const [inputMethod, setInputMethod] = useState<'manual' | 'file'>('manual');
    const [phones, setPhones] = useState(""); // For manual method
    const [fileContacts, setFileContacts] = useState<{ phone: string; name?: string }[]>([]); // To store parsed numbers from file
    const [senderName, setSenderName] = useState(""); 
    const [message, setMessage] = useState("");
    const [files, setFiles] = useState<File[]>([]);
    const [contactFile, setContactFile] = useState<File | null>(null);
    const [parsedContactsCount, setParsedContactsCount] = useState<number>(0);

    const handleTemplateDownload = () => {
        const csvContent = "data:text/csv;charset=utf-8,Name,Phone\nJohn Doe,+1234567890\nJane Smith,+0987654321";
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", "contacts_template.csv");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handleContactFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setContactFile(file);
        
        Papa.parse(file, {
            header: true,
            skipEmptyLines: true,
            complete: (results) => {
                if (results.data) {
                    setParsedContactsCount(results.data.length);
                    
                    const extractedContacts = results.data.map((row: any) => {
                        // Extract Phone
                        let phone = "";
                        if (row.Phone) phone = row.Phone;
                        else if (row.phone) phone = row.phone;
                        else phone = Object.values(row).find((val: any) => typeof val === 'string' && val.match(/\d/)) as string || "";

                        // Extract Name
                        let name = "";
                        if (row.Name) name = row.Name;
                        else if (row.name) name = row.name;
                        else if (row.Nom) name = row.Nom;
                        else if (row.nom) name = row.nom;

                        return { phone, name };
                    }).filter(c => c.phone && c.phone.trim().length > 0);
                    
                    setFileContacts(extractedContacts);
                }
            },
            error: (err) => {
                console.error(err);
                alert(t('bulk.error_parsing'));
            }
        });
    };

    const handleSend = (e: React.FormEvent) => {
        e.preventDefault();
        
        let recipients: { phone: string; name?: string }[] = [];

        if (inputMethod === 'manual') {
             if(!phones.trim()) {
                alert(t('bulk.alert_no_recipients'));
                return;
             }
             // Parse manual entry: "Phone, Name" or just "Phone"
             recipients = phones.split('\n').map(line => {
                const parts = line.split(',');
                const phone = parts[0].trim();
                const name = parts[1] ? parts[1].trim() : undefined;
                return { phone, name };
             }).filter(c => c.phone);
        } else {
             if (!contactFile || fileContacts.length === 0) {
                 alert(t('bulk.alert_no_file'));
                 return;
             }
             recipients = fileContacts;
        }

        if (inputMethod === 'file' && !contactFile) {
            alert(t('bulk.alert_no_file'));
            return;
        }

        if (!senderName.trim()) {
            alert(t('bulk.alert_no_sender'));
            return;
        }

        if (!message.trim() && files.length === 0) {
            alert(t('bulk.alert_no_content'));
            return;
        }

        // Call the mutation
        sendMessage({
            senderName,
            content: message,
            recipients,
            // files are ignored for now as per backend limitation
        }, {
            onSuccess: () => {
                alert(t('bulk.success_alert'));
                // Clear form
                setPhones("");
                setFileContacts([]);
                setMessage("");
                setFiles([]);
                setContactFile(null);
                setParsedContactsCount(0);
                setSenderName("");
            },
            onError: (error) => {
                console.error("Failed to send message", error);
                alert("Failed to send message: " + error.message);
            }
        });
    };

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            {isSending && <Loader />}
            
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-brand-black mb-2">
                        {t('bulk.title')}
                    </h1>
                    <p className="text-gray-500 max-w-2xl">
                        {t('bulk.subtitle')}
                    </p>
                </div>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
                 <div className="md:col-span-2 space-y-6">
                    <Card>
                        <form onSubmit={handleSend} className="space-y-6">
                            
                            {/* Input Method Toggle */}
                            <div className="bg-gray-100 p-1 flex rounded-none mb-6">
                                <button 
                                    type="button"
                                    onClick={() => setInputMethod('manual')}
                                    className={`flex-1 py-2 text-sm font-medium transition-colors ${inputMethod === 'manual' ? 'bg-white shadow-sm text-brand-black' : 'text-gray-500 hover:text-brand-black'}`}
                                >
                                    {t('bulk.manual_recipients')}
                                </button>
                                <button 
                                    type="button"
                                    onClick={() => setInputMethod('file')}
                                    className={`flex-1 py-2 text-sm font-medium transition-colors ${inputMethod === 'file' ? 'bg-white shadow-sm text-brand-black' : 'text-gray-500 hover:text-brand-black'}`}
                                >
                                    {t('bulk.upload_recipients')}
                                </button>
                            </div>

                                {inputMethod === 'manual' ? (
                                    <div>
                                        <label className="block text-sm font-medium text-brand-black mb-2">
                                            {t('bulk.manual_recipients')}
                                        </label>
                                        <textarea
                                            className="w-full h-32 px-4 py-3 rounded-none border border-brand-black/20 focus:border-brand-orange focus:ring-1 focus:ring-brand-orange outline-none resize-none bg-gray-50 font-mono text-sm"
                                            placeholder={t('bulk.recipient_placeholder') + "\n612345678, John"}
                                            value={phones}
                                            onChange={(e) => setPhones(e.target.value)}
                                        />
                                        <p className="text-xs text-gray-400 mt-1 text-right">
                                            {t('bulk.recipients_count', { count: phones.split('\n').filter(p => p.trim()).length })}
                                        </p>
                                    </div>
                                ) : (
                                    <div className="space-y-4">
                                        <div className="flex justify-between items-center">
                                            <label className="block text-sm font-medium text-brand-black">
                                                {t('bulk.upload_contact_file')}
                                            </label>
                                            <Button type="button" variant="ghost" size="sm" onClick={handleTemplateDownload} className="text-brand-orange hover:bg-orange-50 h-auto py-1 px-2 text-xs">
                                               <Download size={14} className="mr-1" /> {t('common.download_template')}
                                            </Button>
                                        </div>
                                        
                                        {!contactFile ? (
                                            <div className="border border-brand-black/20 border-dashed p-8 text-center hover:bg-gray-50 transition-colors relative">
                                                <input 
                                                    type="file" 
                                                    accept=".csv,.xlsx,.xls"
                                                    className="absolute inset-0 opacity-0 cursor-pointer"
                                                    onChange={handleContactFileUpload}
                                                />
                                                <Upload className="w-8 h-8 mx-auto text-gray-300 mb-2" />
                                                <p className="font-medium text-brand-black text-sm">{t('common.click_upload')}</p>
                                                <p className="text-xs text-gray-400 mt-1">{t('bulk.csv_excel_only')}</p>
                                            </div>
                                        ) : (
                                            <div className="bg-green-50 border border-green-200 p-4 flex items-center justify-between">
                                                <div className="flex items-center gap-3">
                                                     <div className="bg-white p-2 rounded-full border border-green-100">
                                                        <FileSpreadsheet className="w-5 h-5 text-green-600" />
                                                     </div>
                                                     <div>
                                                         <p className="text-sm font-medium text-green-800">{contactFile.name}</p>
                                                         <p className="text-xs text-green-600">{t('common.records_found', { count: parsedContactsCount })}</p>
                                                     </div>
                                                </div>
                                                <button 
                                                    type="button"
                                                    onClick={() => { setContactFile(null); setParsedContactsCount(0); setFileContacts([]); }}
                                                    className="text-green-600 hover:text-green-800"
                                                >
                                                    <X size={18} />
                                                </button>
                                            </div>
                                        )}

                                        {parsedContactsCount > 0 && (
                                            <div className="flex items-center gap-2 text-sm text-gray-500 bg-gray-50 p-2 border-l-2 border-brand-orange">
                                                <Check size={14} className="text-brand-orange" />
                                                {t('bulk.ready_send', { count: parsedContactsCount })}
                                            </div>
                                        )}
                                    </div>
                                )}

                            <Input 
                                label={t('bulk.sender_name_label')} 
                                placeholder={t('bulk.sender_name_placeholder')} 
                                value={senderName}
                                onChange={(e) => setSenderName(e.target.value)}
                            />

                            <div>
                                <label className="block text-sm font-medium text-brand-black mb-2">
                                    {t('bulk.message_content')}
                                </label>
                                <textarea
                                    className="w-full h-32 px-4 py-3 rounded-none border border-brand-black/20 focus:border-brand-orange focus:ring-1 focus:ring-brand-orange outline-none resize-y bg-gray-50"
                                    placeholder={t('bulk.message_placeholder')}
                                    value={message}
                                    onChange={(e) => setMessage(e.target.value)}
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="block text-sm font-medium text-brand-black">
                                    {t('bulk.attachments')}
                                </label>
                                
                                {!files.length ? (
                                    <div className="border border-brand-black/20 border-dashed p-8 text-center hover:bg-gray-50 transition-colors relative">
                                        <input 
                                            type="file" 
                                            multiple
                                            className="absolute inset-0 opacity-0 cursor-pointer"
                                            onChange={(e) => {
                                                if (e.target.files) {
                                                    setFiles([...files, ...Array.from(e.target.files)]);
                                                }
                                            }}
                                        />
                                        <Paperclip className="w-6 h-6 mx-auto text-gray-400 mb-2" />
                                        <span className="text-sm text-gray-500">{t('bulk.attach_files')}</span>
                                    </div>
                                ) : (
                                    <div className="space-y-2">
                                        <div className="border border-brand-black/20 border-dashed p-4 text-center hover:bg-gray-50 transition-colors relative">
                                            <input 
                                                type="file" 
                                                multiple
                                                className="absolute inset-0 opacity-0 cursor-pointer"
                                                onChange={(e) => {
                                                    if (e.target.files) {
                                                        setFiles([...files, ...Array.from(e.target.files)]);
                                                    }
                                                }}
                                            />
                                            <span className="text-sm text-brand-orange font-medium">{t('bulk.add_more')}</span>
                                        </div>
                                        {files.map((f, idx) => (
                                            <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 border border-brand-black/10">
                                                <div className="flex items-center gap-2 overflow-hidden">
                                                    <Paperclip className="w-4 h-4 text-brand-orange flex-shrink-0" />
                                                    <span className="text-sm truncate">{f.name}</span>
                                                </div>
                                                <button 
                                                    type="button"
                                                    onClick={() => setFiles(files.filter((_, i) => i !== idx))}
                                                    className="text-gray-400 hover:text-red-500"
                                                >
                                                    <X className="w-4 h-4" />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            <Button type="submit" className="w-full" disabled={isSending}>
                                {t('bulk.broadcast_btn')} <Send className="w-4 h-4 ml-2" />
                            </Button>
                        </form>
                    </Card>
                 </div>

                 <div className="md:col-span-1">
                    {/* Device Preview / Tips */}
                     <div className="sticky top-8 space-y-6">
                        <div className="bg-brand-black text-white p-6 rounded-none relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-20 h-20 bg-brand-orange rounded-full blur-2xl opacity-20 -translate-y-10 translate-x-10"></div>
                            <h3 className="text-lg font-bold mb-4 z-10 relative">{t('bulk.tips_title')}</h3>
                            <ul className="space-y-3 text-sm text-gray-300 z-10 relative">
                                <li className="flex gap-2">
                                    <span className="text-brand-orange">•</span>
                                    {t('bulk.tip_1')}
                                </li>
                                <li className="flex gap-2">
                                    <span className="text-brand-orange">•</span>
                                    {t('bulk.tip_2')}
                                </li>
                                <li className="flex gap-2">
                                    <span className="text-brand-orange">•</span>
                                    {t('bulk.tip_3')}
                                </li>
                            </ul>
                        </div>

                        {/* Minimal Preview */}
                        <div className="border border-brand-black/10 p-4 bg-white">
                            <h4 className="font-bold text-sm mb-2 text-gray-400 uppercase tracking-wider text-xs">{t('common.preview')}</h4>
                             <div className="bg-gray-100 p-4 border-l-4 border-brand-orange">
                                 <h4 className="font-bold text-sm mb-2 text-brand-black">{senderName || "Sender"}</h4>
                                 <div className="bg-white p-3 rounded-none shadow-sm text-sm max-w-[90%]">
                                    {files.length > 0 && (
                                        <div className="mb-2 bg-gray-200 h-24 w-full flex flex-col items-center justify-center text-xs text-gray-500 gap-1">
                                            <span>[{t('bulk.attachments')}]</span>
                                            {files.map((f, i) => (
                                                <span key={i} className="truncate max-w-[90%]">• {f.name}</span>
                                            ))}
                                        </div>
                                    )}
                                    <p className="whitespace-pre-wrap">{message || t('bulk.message_placeholder')}</p>
                                    <p className="text-[10px] text-gray-400 text-right mt-1">10:30 AM</p>
                                 </div>
                             </div>
                        </div>
                     </div>
                </div>
            </div>
        </div>
    );
};

export default BulkMessaging;
