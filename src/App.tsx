import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navigation } from './components/Navigation';
import { DashboardScreen } from './components/DashboardScreen';
import { CustomersScreen } from './components/CustomersScreen';
import { AppointmentsScreen } from './components/AppointmentsScreen';
import { StaffScreen } from './components/StaffScreen';
import { CustomerReturnScreen } from './components/CustomerReturnScreen';
import { ServicesScreen } from './components/ServicesScreen';
import { BridalGroomScreen } from './components/BridalGroomScreen';
import { PerfectScreen } from './components/PerfectScreen';
import { SalonProfileScreen } from './components/SalonProfileScreen';
import { ArchitectureExplorer } from './components/ArchitectureExplorer';
import { SalesVisitorScreen } from './components/SalesVisitorScreen';
import { OwnerPortalScreen } from './components/OwnerPortalScreen';
import { SettlementScreen } from './components/SettlementScreen';
import { BookingWizardModal } from './components/BookingWizardModal';
import { OnboardingModal } from './components/OnboardingModal';
import {
  Wifi,
  Battery,
  Signal,
  LayoutDashboard,
  Users,
  Calendar,
  RotateCcw,
  Sparkles,
  Scissors,
  Store,
  Crown,
  Wand2,
  Code2,
} from 'lucide-react';

const MainContent: React.FC = () => {
  const { activeTab, setActiveTab, viewMode, isRtl, appointments, reminders } = useApp();

  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);
  const [customerAddTrigger, setCustomerAddTrigger] = useState(false);

  const pendingRemindersCount = reminders.filter((r) => r.status === 'PENDING').length;
  const todayApptsCount = appointments.filter((a) => {
    const today = new Date();
    const apptDate = new Date(a.startTimeTimestamp);
    return (
      today.toDateString() === apptDate.toDateString() &&
      a.status !== 'CANCELLED' &&
      a.status !== 'COMPLETED'
    );
  }).length;

  const phoneNavItems = [
    { id: 'dashboard', label: 'داشبورد', icon: LayoutDashboard },
    { id: 'customers', label: 'مشتریان', icon: Users },
    { id: 'appointments', label: 'نوبت‌ها', icon: Calendar, badge: todayApptsCount || undefined },
    { id: 'sales', label: 'دایرکتوری', icon: Sparkles },
    { id: 'owner_portal', label: 'مالک/اشتراک', icon: Store },
  ];

  const renderActiveScreen = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <DashboardScreen
            onOpenBooking={() => setIsBookingOpen(true)}
            onOpenAddCustomer={() => {
              setActiveTab('customers');
              setCustomerAddTrigger(true);
            }}
          />
        );
      case 'customers':
        return <CustomersScreen onOpenAdd={() => setIsBookingOpen(true)} />;
      case 'appointments':
        return <AppointmentsScreen onOpenBooking={() => setIsBookingOpen(true)} />;
      case 'staff':
        return <StaffScreen />;
      case 'returns':
        return <CustomerReturnScreen onOpenBooking={() => setIsBookingOpen(true)} />;
      case 'services':
        return <ServicesScreen />;
      case 'bridal':
        return <BridalGroomScreen />;
      case 'perfect':
        return <PerfectScreen />;
      case 'profile':
        return <SalonProfileScreen />;
      case 'sales':
        return <SalesVisitorScreen />;
      case 'owner_portal':
        return <OwnerPortalScreen />;
      case 'settlement':
        return <SettlementScreen />;
      case 'explorer':
        return <ArchitectureExplorer />;
      default:
        return (
          <DashboardScreen
            onOpenBooking={() => setIsBookingOpen(true)}
            onOpenAddCustomer={() => setActiveTab('customers')}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-rose-500 selection:text-white">
      <Navigation onOpenOnboarding={() => setIsOnboardingOpen(true)} />

      {viewMode === 'phone' ? (
        // Android Phone Frame Simulator
        <div className="flex-1 flex items-center justify-center p-3 sm:p-6 bg-slate-950/80">
          <div className="w-full max-w-[430px] h-[860px] max-h-[92vh] bg-slate-900 border-[8px] border-slate-800 rounded-[44px] shadow-2xl flex flex-col overflow-hidden relative ring-1 ring-slate-700/50">
            {/* Android Status Bar */}
            <div className="bg-slate-950 px-6 py-2.5 flex items-center justify-between text-[11px] text-slate-400 font-mono select-none shrink-0 border-b border-slate-800/60">
              <span className="font-bold text-slate-200">
                {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
              <div className="w-20 h-4 bg-slate-900 rounded-full mx-auto" />
              <div className="flex items-center gap-1.5 text-slate-300">
                <Wifi className="w-3.5 h-3.5" />
                <Signal className="w-3.5 h-3.5" />
                <Battery className="w-4 h-4" />
              </div>
            </div>

            {/* Android Screen Body */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {renderActiveScreen()}
            </div>

            {/* Android Bottom Navigation Bar */}
            <div className="bg-slate-950/95 backdrop-blur border-t border-slate-800/90 px-2 py-2 flex items-center justify-around shrink-0">
              {phoneNavItems.map((item) => {
                const Icon = item.icon;
                const isSelected = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`flex flex-col items-center gap-1 p-1 rounded-xl text-[10px] font-semibold transition relative ${
                      isSelected
                        ? 'text-rose-400'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                    {item.badge !== undefined && (
                      <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-rose-500 text-[9px] text-white flex items-center justify-center font-bold">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Android Gesture Bar */}
            <div className="bg-slate-950 py-1.5 flex justify-center shrink-0">
              <div className="w-28 h-1 bg-slate-700 rounded-full" />
            </div>
          </div>
        </div>
      ) : (
        // Expanded Desktop / Tablet Workspace
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-6">
          {renderActiveScreen()}
        </main>
      )}

      {/* Global Modals */}
      <BookingWizardModal
        isOpen={isBookingOpen}
        onClose={() => setIsBookingOpen(false)}
      />

      <OnboardingModal
        isOpen={isOnboardingOpen}
        onClose={() => setIsOnboardingOpen(false)}
      />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainContent />
    </AppProvider>
  );
}
