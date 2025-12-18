import React from "react";
import { Link, useLocation } from "react-router-dom";
import { Send, FileSpreadsheet, Menu, QrCode, LayoutDashboard } from "lucide-react";
import { cn } from "../lib/utils";
import { Button } from "./ui/Button";
import logo from "../assets/logo.png";

import { useTranslation } from "react-i18next";

export const Layout = ({ children }: { children: React.ReactNode }) => {
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(false);
  const location = useLocation();
  const { t, i18n } = useTranslation();

  const toggleLanguage = () => {
    i18n.changeLanguage(i18n.language === 'fr' ? 'en' : 'fr');
  };

  const navItems = [
    {
      name: t('layout.dashboard'),
      path: "/",
      icon: LayoutDashboard,
    },
    {
      name: t('layout.flyer_automation'),
      path: "/flyers",
      icon: FileSpreadsheet,
    },
    {
      name: t('layout.bulk_messaging'),
      path: "/bulk",
      icon: Send,
    },
    {
      name: t('layout.connection'),
      path: "/connection",
      icon: QrCode,
    },
  ];

  return (
    <div className="min-h-screen bg-brand-gray/30 flex">
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex flex-col w-64 bg-brand-black text-white h-screen fixed left-0 top-0">
        <div className="">
          <img src={logo} alt="HelloDiffusion Logo" className="w-48 h-auto" />
          <h1 className="text-2xl font-bold tracking-tight text-brand-orange px-6">
            Hello<span className="text-white">Diffusion</span>
          </h1>
          <p className="text-xs text-gray-400 mt-1 px-6">{t('layout.by')}</p>
        </div>
        
        <nav className="flex-1 px-4 py-4 space-y-2 overflow-y-auto">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                "flex items-center gap-3 px-4 py-3 text-sm font-medium transition-colors border-l-2",
                location.pathname === item.path
                  ? "border-brand-orange bg-white/10 text-white"
                  : "border-transparent text-gray-400 hover:text-white hover:bg-white/5"
              )}
            >
              <item.icon size={20} />
              {item.name}
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-4 mt-auto">
           {/* Desktop Language Switcher */}
           <Button variant="ghost" size="sm" onClick={toggleLanguage} className="w-full justify-start text-gray-400 hover:text-white">
                <span className="mr-2 text-xs border border-gray-600 rounded px-1">{i18n.language.toUpperCase()}</span>
                {i18n.language === 'fr' ? 'English' : 'Français'}
           </Button>

           <div className="text-xs text-gray-500 text-center">
             &copy; 2025 Club GI
           </div>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-40 bg-brand-black text-white p-4 flex items-center justify-between">
         <h1 className="text-xl font-bold text-brand-orange">
            Hello<span className="text-white">Diffusion</span>
         </h1>
         <Button variant="ghost" onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="text-white">
            <Menu />
         </Button>
      </div>

       {/* Mobile Sidebar Overlay */}
       {isSidebarOpen && (
        <div className="md:hidden fixed inset-0 z-50 bg-black/50 backdrop-blur-sm" onClick={() => setIsSidebarOpen(false)}>
            <div className="absolute top-0 right-0 w-64 h-full bg-brand-black p-4 flex flex-col" onClick={e => e.stopPropagation()}>
                <div className="flex justify-between items-center mb-6">
                     <img src={logo} alt="Logo" className="w-10 h-auto" />
                     <Button variant="ghost" onClick={() => setIsSidebarOpen(false)} className="text-white">✕</Button>
                </div>
                 <nav className="space-y-2 mb-8 flex-1 overflow-y-auto">
                  {navItems.map((item) => (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={() => setIsSidebarOpen(false)}
                      className={cn(
                        "flex items-center gap-3 px-4 py-3 text-sm font-medium transition-colors border-l-2",
                        location.pathname === item.path
                          ? "border-brand-orange bg-white/10 text-white"
                          : "border-transparent text-gray-400 hover:text-white hover:bg-white/5"
                      )}
                    >
                      <item.icon size={20} />
                      {item.name}
                    </Link>
                  ))}
                </nav>

                {/* Mobile Language Switcher */}
                <div className="px-4 mt-auto">
                     <Button variant="ghost" size="sm" onClick={toggleLanguage} className="w-full justify-start text-gray-400 hover:text-white border border-white/10">
                        <span className="mr-2 text-xs border border-gray-600 rounded px-1">{i18n.language.toUpperCase()}</span>
                        {i18n.language === 'fr' ? 'Change to English' : 'Passer en Français'}
                   </Button>
                </div>
            </div>
        </div>
       )}


      {/* Main Content */}
      <main className="flex-1 md:ml-64 p-4 md:p-8 mt-16 md:mt-0 overflow-auto">
        {children}
      </main>
    </div>
  );
};
