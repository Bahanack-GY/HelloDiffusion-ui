import React, { useState, useRef } from "react";
import Papa from "papaparse";
import Draggable from "react-draggable";
import type { DraggableEventHandler } from "react-draggable";
import { Upload, X, Send, Palette, Type, FileSpreadsheet, Check, FileImage, Eye, Loader2, QrCode } from 'lucide-react';
import { Card } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { Loader } from "../components/ui/Loader";
import { Input } from "../components/ui/Input";
import type { FlyerData } from "../types";

import { useTranslation } from "react-i18next";
import { useSendFlyer, usePreviewFlyer } from "../hooks/useMessaging";

const FlyerAutomation = () => {
  const { t } = useTranslation();
  const { mutate: sendFlyer, isPending: isSending } = useSendFlyer();

  const [data, setData] = useState<FlyerData[]>([]);
  // const [headers, setHeaders] = useState<string[]>([]);
  const [fileName, setFileName] = useState<string | null>(null);
  
  const [inputMethod, setInputMethod] = useState<'upload' | 'manual'>('upload');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);

  // Manual Entry States
  const [manualHeaders] = useState<string[]>(['phone', 'name']);
  const [manualRows, setManualRows] = useState<Record<string, string>[]>([{ phone: '', name: '' }]);

  // Design State
  const [flyerImage, setFlyerImage] = useState<File | null>(null);
  const [flyerPreviewUrl, setFlyerPreviewUrl] = useState<string | null>(null);
  const [textConfig, setTextConfig] = useState<{ x: number; y: number; fontSize: number; color: string; fontFamily?: string }>({ x: 100, y: 100, fontSize: 40, color: '#ffffff', fontFamily: 'sans' });
  const [qrConfig, setQrConfig] = useState<{ enabled: boolean, x: number, y: number, size: number }>({ enabled: true, x: 50, y: 50, size: 150 });

  const [designName, setDesignName] = useState('My Flyer Campaign');
  
  /* Design State Refs */
  const containerRef = useRef<HTMLDivElement>(null);
  const draggableRef = useRef<HTMLDivElement>(null);
  const qrDraggableRef = useRef<HTMLDivElement>(null);
  const designImageRef = useRef<HTMLImageElement>(null);

  // Preview State
  const { mutate: previewFlyer, isPending: isPreviewing } = usePreviewFlyer();
  const [generatedPreview, setGeneratedPreview] = useState<string | null>(null);

  const handlePreviewGeneration = () => {
      if (!flyerImage) return;

      let previewWidth = 0;
      let previewHeight = 0;
      if (designImageRef.current) {
          previewWidth = designImageRef.current.offsetWidth;
          previewHeight = designImageRef.current.offsetHeight;
      }

      previewFlyer({
          file: flyerImage,
          config: { ...textConfig, qrConfig: qrConfig.enabled ? qrConfig : undefined, previewWidth, previewHeight }
      }, {
          onSuccess: (res) => {
              setGeneratedPreview(res.image);
          }
      });
  };

  const handleTemplateDownload = () => {
     const csvContent = "data:text/csv;charset=utf-8,Phone,Name\n690000000,Nom Exemple";
     const encodedUri = encodeURI(csvContent);
     const link = document.createElement("a");
     link.setAttribute("href", encodedUri);
     link.setAttribute("download", "modele_contacts.csv");
     document.body.appendChild(link);
     link.click();
     document.body.removeChild(link);
  };
  
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        if (results.data && results.data.length > 0) {
            // setHeaders(Object.keys(results.data[0] as object));
            setData(results.data as FlyerData[]);
        }
      },
      error: (error) => {
        console.error("Error parsing CSV:", error);
      }
    });
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFlyerImage(file);
    setFlyerPreviewUrl(URL.createObjectURL(file));
  };


  const handleClear = () => {
    setData([]);
    // setHeaders([]);
    setFileName(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleDragStop: DraggableEventHandler = (_, data) => {
      setTextConfig(prev => ({ ...prev, x: data.x, y: data.y }));
  };

  const handleQrDragStop: DraggableEventHandler = (_, data) => {
      setQrConfig(prev => ({ ...prev, x: data.x, y: data.y }));
  };

  const handleSend = () => {
    const rawData = inputMethod === 'upload' ? data : manualRows.filter(r => Object.values(r).some(v => v));
    
    if (rawData.length === 0) {
        alert(t('flyer.no_data'));
        return;
    }
    
    if (!flyerImage) {
        alert(t('flyer.alert_upload_image'));
        return;
    }

    // Capture Preview Dimensions
    let previewWidth = 0;
    let previewHeight = 0;
    if (designImageRef.current) {
        previewWidth = designImageRef.current.offsetWidth || designImageRef.current.clientWidth;
        previewHeight = designImageRef.current.offsetHeight || designImageRef.current.clientHeight;
    }

    if (previewWidth === 0 || previewHeight === 0) {
        alert(t('flyer.alert_dimensions'));
        return;
    }

    // Normalize Data ... (recipients logic)
    const recipients = rawData.map(row => {
        // Find phone
        let phone = "";
        // @ts-ignore
        if (row.Phone) phone = row.Phone;
        // @ts-ignore
        else if (row.phone) phone = row.phone;
        // @ts-ignore
        else phone = Object.values(row).find((val: any) => typeof val === 'string' && val.match(/\d/)) as string || "";

        // Find Name
        let name = "";
        // @ts-ignore
        if (row.Name) name = row.Name;
        // @ts-ignore
        else if (row.name) name = row.name;
        // @ts-ignore
        else if (row.Nom) name = row.Nom;
        // @ts-ignore
        else if (row.nom) name = row.nom;

        return { phone, name };
    }).filter(c => c.phone && c.phone.length > 5);

    if(recipients.length === 0) {
        alert(t('flyer.alert_no_phones'));
        return;
    }

    // Send
    sendFlyer({
        file: flyerImage,
        config: {
            ...textConfig,
            qrConfig: qrConfig.enabled ? qrConfig : undefined,
            previewWidth: designImageRef.current?.offsetWidth || 0,
            previewHeight: designImageRef.current?.offsetHeight || 0
        }, 
        senderName: designName,
        recipients
    }, {
        onSuccess: () => {
             alert(t('flyer.success_msg', { count: recipients.length }));
             handleClear();
             setFlyerImage(null);
             setFlyerPreviewUrl(null);
        },
        onError: (err) => {
            alert(t('flyer.alert_error') + " " + err.message);
        }
    });

  };

  // Manual Table Operations
  const addRow = () => {
      const newRow: Record<string, string> = {};
      manualHeaders.forEach(h => newRow[h] = '');
      setManualRows([...manualRows, newRow]);
  };

  const updateCell = (rowIndex: number, header: string, value: string) => {
      const newRows = [...manualRows];
      newRows[rowIndex][header] = value;
      setManualRows(newRows);
  };

  /* Resize Logic */
  const isResizing = useRef(false);
  const lastMousePos = useRef<{x: number, y: number} | null>(null);

  const startResize = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent drag start
    e.preventDefault();
    isResizing.current = true;
    lastMousePos.current = { x: e.clientX, y: e.clientY };
    document.addEventListener('mousemove', handleResizeMove);
    document.addEventListener('mouseup', handleResizeUp);
  };

  const handleResizeMove = (e: MouseEvent) => {
      if (!isResizing.current || !lastMousePos.current) return;
      
      const deltaX = e.clientX - lastMousePos.current.x;
      // const deltaY = e.clientY - lastMousePos.current.y; // Keep aspect ratio 1:1, use X delta
      
      // Update size
      setQrConfig(prev => {
          const newSize = Math.max(50, Math.min(300, prev.size + deltaX));
          return { ...prev, size: newSize };
      });

      lastMousePos.current = { x: e.clientX, y: e.clientY };
  };

  const handleResizeUp = () => {
      isResizing.current = false;
      document.removeEventListener('mousemove', handleResizeMove);
      document.removeEventListener('mouseup', handleResizeUp);
  };

  // Cleanup on unmount
  React.useEffect(() => {
      return () => {
          document.removeEventListener('mousemove', handleResizeMove);
          document.removeEventListener('mouseup', handleResizeUp);
      }
  }, []);

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {isSending && <Loader />}
      
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
            <h1 className="text-3xl font-bold text-brand-black mb-2">
                {t('flyer.title')}
            </h1>
            <p className="text-gray-500 max-w-2xl">
            {t('flyer.subtitle')}
            </p>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* LEFT COLUMN: Data Input */}
        <div className="space-y-6">
             <Card className="p-6">
                <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                    <Check className="w-5 h-5 text-brand-orange" /> {t('flyer.upload_label')}
                </h3>

                 {/* Method Toggle */}
                 <div className="bg-gray-100 p-1 flex rounded-none mb-4">
                     <button 
                        onClick={() => setInputMethod('upload')}
                        className={`flex-1 py-2 text-sm font-medium transition-colors ${inputMethod === 'upload' ? 'bg-white shadow-sm text-brand-black' : 'text-gray-500 hover:text-brand-black'}`}
                     >
                        {t('common.upload_file')}
                     </button>
                     <button 
                        onClick={() => setInputMethod('manual')}
                        className={`flex-1 py-2 text-sm font-medium transition-colors ${inputMethod === 'manual' ? 'bg-white shadow-sm text-brand-black' : 'text-gray-500 hover:text-brand-black'}`}
                     >
                        {t('common.manual_entry')}
                     </button>
                 </div>

                 {inputMethod === 'upload' ? (
                     <div className="space-y-4">
                        <div className="border-dashed border-2 border-gray-200 hover:border-brand-orange transition-colors p-6 text-center relative bg-gray-50/50">
                            <input
                                type="file"
                                accept=".csv"
                                onChange={handleFileUpload}
                                className="absolute inset-0 opacity-0 cursor-pointer"
                                ref={fileInputRef}
                            />
                            {fileName ? (
                                <div className="space-y-2 pointer-events-none">
                                    <FileSpreadsheet className="w-8 h-8 mx-auto text-green-600" />
                                    <p className="font-medium text-brand-black">{fileName}</p>
                                    <p className="text-xs text-green-600">{t('common.records_found', { count: data.length })}</p>
                                </div>
                            ) : (
                                <div className="space-y-2 pointer-events-none">
                                    <Upload className="w-8 h-8 mx-auto text-gray-300" />
                                    <p className="font-medium text-sm text-gray-500">{t('common.click_upload')}</p>
                                </div>
                            )}
                        </div>
                        <div className="flex justify-between items-center">
                            <button
                                onClick={handleTemplateDownload}
                                className="text-xs text-brand-blue flex items-center hover:underline"
                            >
                                <FileSpreadsheet size={14} className="mr-1" />
                                {t('common.download_template')}
                            </button>
                            {data.length > 0 && <p className="text-xs text-brand-orange">Data ready.</p>}
                        </div>
                     </div>
                 ) : (
                    // Manual Table (Simplified)
                     <div className="border border-gray-200 rounded overflow-hidden">
                        <table className="w-full text-sm">
                            <thead className="bg-gray-50 text-xs text-gray-500 uppercase">
                                <tr>
                                    {manualHeaders.map(h => <th key={h} className="px-3 py-2 border-r">{h}</th>)}
                                </tr>
                            </thead>
                            <tbody>
                                {manualRows.map((row, i) => (
                                    <tr key={i} className="border-t">
                                        {manualHeaders.map(h => (
                                            <td key={h} className="border-r p-0">
                                                <input className="w-full px-3 py-2 text-xs outline-none" value={row[h]} onChange={e => updateCell(i, h, e.target.value)} placeholder="..." />
                                            </td>
                                        ))}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        <Button variant="ghost" size="sm" onClick={addRow} className="w-full text-xs text-gray-500">{t('common.add_row')}</Button>
                     </div>
                 )}
             </Card>

             {/* Image Upload Card */}
             <Card className="p-6">
                <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                    <FileImage className="w-5 h-5 text-brand-orange" /> {t('flyer.design_label')}
                </h3>
                <div className="border-dashed border-2 border-gray-200 hover:border-brand-orange transition-colors p-8 text-center relative bg-gray-50/50 min-h-[150px] flex items-center justify-center">
                    <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="absolute inset-0 opacity-0 cursor-pointer"
                        ref={imageInputRef}
                    />
                     {flyerImage ? (
                        <div className="flex items-center gap-3">
                            <img src={flyerPreviewUrl!} className="w-16 h-16 object-cover rounded shadow-sm" alt="Preview"/>
                            <div className="text-left">
                                <p className="font-medium text-sm text-brand-black">{flyerImage.name}</p>
                                <p className="text-xs text-gray-400">{t('flyer.click_replace')}</p>
                            </div>
                        </div>
                     ) : (
                         <div className="space-y-2 pointer-events-none">
                            <FileImage className="w-10 h-10 mx-auto text-gray-300" />
                            <p className="font-medium text-sm text-gray-500">{t('flyer.upload_image_placeholder')}</p>
                        </div>
                     )}
                </div>
             </Card>
        </div>

        {/* RIGHT COLUMN: Design Preview */}
        <div className="space-y-6">
             <Card className="p-0 h-full overflow-hidden flex flex-col relative bg-gray-900 border-none min-h-[500px]">
                {!flyerPreviewUrl ? (
                    <div className="flex-1 flex flex-col items-center justify-center text-gray-600 p-12">
                        <FileImage className="w-16 h-16 opacity-20 mb-4" />
                        <p>{t('flyer.upload_prompt')}</p>
                    </div>
                ) : (
                    <div className="relative flex-1 bg-black/50 flex items-center justify-center overflow-auto p-4">
                        {/* Design Canvas Container */}
                        <div 
                            ref={containerRef}
                            className="relative shadow-2xl inline-block" 
                            style={{ maxWidth: '100%', maxHeight: '100%' }}
                        >
                            <img 
                                ref={designImageRef}
                                src={flyerPreviewUrl} 
                                alt="Design" 
                                className="block max-w-full max-h-[600px] object-contain"
                                draggable={false}
                            />
                            
                            {/* Draggable Text Overlay */}
                            <Draggable
                                nodeRef={draggableRef}
                                bounds="parent"
                                defaultPosition={{ x: 100, y: 100 }}
                                onStop={handleDragStop}
                            >
                                <div 
                                    ref={draggableRef}
                                    className="absolute top-0 left-0 cursor-move border-2 border-dashed border-brand-orange/50 hover:border-brand-orange active:border-brand-orange px-2 py-1 bg-black/30 rounded text-center whitespace-nowrap z-10"
                                    style={{ 
                                        color: textConfig.color, 
                                        fontSize: `${textConfig.fontSize}px`,
                                        fontFamily: textConfig.fontFamily === 'ubuntu' ? 'Ubuntu, sans-serif' : 
                                                    textConfig.fontFamily === 'serif' ? 'serif' :
                                                    textConfig.fontFamily === 'mono' ? 'monospace' :
                                                    'sans-serif',
                                        fontWeight: 'bold',
                                        textShadow: '0 2px 4px rgba(0,0,0,0.5)'
                                    }}
                                >
                                    {"${nom}"}
                                    {/* Resize handle hint */}
                                    <div className="absolute -bottom-3 -right-3 w-4 h-4 bg-white rounded-full shadow border border-gray-200"></div>
                                </div>
                            </Draggable>

                            {/* Draggable QR Code */}
                            {qrConfig.enabled && (
                                <Draggable
                                    nodeRef={qrDraggableRef}
                                    bounds="parent"
                                    defaultPosition={{ x: 50, y: 50 }}
                                    onStop={handleQrDragStop}
                                >
                                    <div 
                                        ref={qrDraggableRef}
                                        className="absolute top-0 left-0 cursor-move border-2 border-dashed border-black bg-white z-20 flex items-center justify-center shadow-lg group"
                                        style={{ 
                                            width: qrConfig.size,
                                            height: qrConfig.size,
                                        }}
                                    >
                                        <QrCode className="w-full h-full text-black p-2" />
                                        
                                        {/* Resize Handle */}
                                        <div 
                                            className="absolute -bottom-3 -right-3 w-6 h-6 bg-brand-orange rounded-full border-2 border-white cursor-nwse-resize z-50 shadow-md flex items-center justify-center hover:scale-110 transition-transform"
                                            onMouseDown={startResize}
                                        >
                                            <div className="w-2 h-2 bg-white rounded-full"></div>
                                        </div>
                                    </div>
                                </Draggable>
                            )}
                        </div>
                    </div>
                )}
                
                {/* Controls Bar */}
                 {flyerPreviewUrl && (
                    <div className="bg-white p-4 border-t border-gray-100 grid grid-cols-2 gap-4">
                        {/* QR Code Toggle */}
                        <div className="col-span-2 flex items-center justify-between bg-gray-50 p-2 rounded">
                            <label className="flex items-center gap-2 cursor-pointer">
                                <span className="text-sm font-bold text-gray-700">QR Code Invite</span>
                            </label>
                            <button 
                                onClick={() => setQrConfig(prev => ({...prev, enabled: !prev.enabled}))}
                                className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${qrConfig.enabled ? 'bg-brand-orange text-white' : 'bg-gray-200 text-gray-500'}`}
                            >
                                {qrConfig.enabled ? 'ENABLED' : 'DISABLED'}
                            </button>
                        </div>
                        
                        {qrConfig.enabled && (
                           <div className="col-span-2">
                                <label className="text-xs font-bold text-gray-400 mb-1 block uppercase">QR Size ({qrConfig.size}px)</label>
                                <input 
                                    type="range" 
                                    min="50" 
                                    max="300"
                                    value={qrConfig.size}
                                    onChange={(e) => setQrConfig({...qrConfig, size: parseInt(e.target.value)})}
                                    className="w-full accent-brand-black"
                                />
                           </div>
                        )}

                        <div>
                            <label className="text-xs font-bold text-gray-400 mb-1 block uppercase">{t('flyer.font_size')}</label>
                            <div className="flex items-center gap-2">
                                <Type size={16} className="text-gray-400" />
                                <input 
                                    type="range" 
                                    min="12" 
                                    max="120"
                                    value={textConfig.fontSize}
                                    onChange={(e) => setTextConfig({...textConfig, fontSize: parseInt(e.target.value)})}
                                    className="w-full accent-brand-orange"
                                />
                                <span className="text-xs font-mono w-8">{textConfig.fontSize}</span>
                            </div>
                        </div>

                        <div>
                            <label className="text-xs font-bold text-gray-400 mb-1 block uppercase">{t('flyer.color')}</label>
                            <div className="flex items-center gap-2">
                                <Palette size={16} className="text-gray-400" />
                                <input 
                                    type="color" 
                                    value={textConfig.color}
                                    onChange={(e) => setTextConfig({...textConfig, color: e.target.value})}
                                    className="h-8 w-full cursor-pointer rounded overflow-hidden"
                                />
                            </div>
                        </div>

                        <div className="col-span-2">
                            <label className="text-xs font-bold text-gray-400 mb-1 block uppercase">{t('flyer.font_family')}</label>
                            <div className="flex items-center gap-2">
                                <Type size={16} className="text-gray-400" />
                                <select
                                    value={textConfig.fontFamily || 'sans'}
                                    onChange={(e) => setTextConfig({...textConfig, fontFamily: e.target.value})}
                                    className="w-full h-9 text-sm border border-gray-200 rounded px-2"
                                >
                                    <option value="sans">{t('flyer.font_modern')}</option>
                                    <option value="serif">{t('flyer.font_classic')}</option>
                                    <option value="mono">{t('flyer.font_code')}</option>
                                    <option value="ubuntu">Ubuntu</option>
                                </select>
                            </div>
                        </div>

                        <div className="col-span-2 pt-2 border-t border-dashed mt-2">
                            <button
                                onClick={handlePreviewGeneration}
                                disabled={isPreviewing || !flyerImage}
                                className="w-full flex items-center justify-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-700 py-2 rounded-lg text-sm font-bold transition-colors"
                            >
                                {isPreviewing ? <Loader2 className="animate-spin mr-2" size={16} /> : <Eye size={16} />}
                                {t('flyer.generate_preview')}
                            </button>
                        </div>
                    </div>
                 )}
             </Card>
             
             <div className="bg-white p-6 border border-gray-100 shadow-sm sticky bottom-4">
                 <div className="mb-4">
                    <Input 
                        label={t('flyer.campaign_name')} 
                        value={designName} 
                        onChange={e => setDesignName(e.target.value)} 
                    />
                 </div>
                 <Button className="w-full h-12 text-lg" onClick={handleSend} disabled={isSending}>
                      <Send className="w-5 h-5 mr-2" />
                      {t('flyer.send_btn')} {inputMethod === 'upload' ? `(${data.length})` : `(${manualRows.length})`}
                 </Button>
             </div>
        </div>
      </div>

      {/* Preview Modal */}
      {generatedPreview && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4" onClick={() => setGeneratedPreview(null)}>
              <div className="bg-white rounded-xl overflow-hidden max-w-3xl w-full max-h-[90vh] flex flex-col" onClick={e => e.stopPropagation()}>
                  <div className="p-4 border-b flex justify-between items-center bg-gray-50">
                      <h3 className="font-bold flex items-center gap-2">
                          <Eye size={20} className="text-brand-orange" />
                          {t('flyer.preview_title')}
                      </h3>
                      <button onClick={() => setGeneratedPreview(null)} className="p-1 hover:bg-gray-200 rounded-full">
                          <X size={20} />
                      </button>
                  </div>
                  <div className="p-8 bg-gray-900 flex-1 overflow-auto flex items-center justify-center">
                      <img src={generatedPreview} alt="Generated Preview" className="max-w-full max-h-[60vh] object-contain shadow-2xl rounded" />
                  </div>
                  <div className="p-4 border-t flex justify-end gap-2 bg-gray-50">
                      <Button variant="outline" onClick={() => setGeneratedPreview(null)}>{t('flyer.close')}</Button>
                      <Button onClick={() => setGeneratedPreview(null)}>{t('flyer.looks_good')}</Button>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};

export default FlyerAutomation;