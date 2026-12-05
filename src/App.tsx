import React, { useState } from 'react';
import { useSalesData } from './hooks/useSalesData';
import { useCreditsData } from './hooks/useCreditsData';
import { Header } from './components/Header';
import { BottomNav, DesktopSidebar, NavTab } from './components/BottomNav';
import { MonthSelector } from './components/ui/MonthSelector';
import { LoadingSkeleton } from './components/ui/LoadingSkeleton';
import { TodayTab } from './components/TodayTab';
import { MonthTab } from './components/MonthTab';
import { CreditsTab } from './components/CreditsTab';
import { GoalsTab } from './components/GoalsTab';
import { SettingsTab } from './components/SettingsTab';
import { SaleFormModal } from './components/SaleFormModal';
import { CalculatorModal } from './components/CalculatorModal';
import { PWAInstallBanner } from './components/PWAInstallBanner';
import { FirebaseAuthHelperModal } from './components/FirebaseAuthHelperModal';
import { useAuth } from './context/AuthContext';
import { DailySale } from './types/sales';

export default function App() {
  const {
    sales,
    currentMonthSales,
    settings,
    selectedYear,
    selectedMonth,
    setSelectedYear,
    setSelectedMonth,
    monthSummary,
    todaySale,
    allRecentTransactions,
    isLoaded,
    addOrUpdateSale,
    addCost,
    deleteCostEntry,
    deleteSale,
    deleteSaleEntry,
    updateSaleEntry,
    updateSettings,
    clearAllData,
    purgeMockData,
    resetToSampleData,
    importData,
  } = useSalesData();

  const {
    credits,
    addCredit,
    deductCredit,
    deleteCredit,
    activeCreditsCount,
    totalActiveBalance,
  } = useCreditsData();

  const { isUnauthorizedDomain, clearAuthError } = useAuth();
  const [currentTab, setCurrentTab] = useState<NavTab>('today');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [saleModalType, setSaleModalType] = useState<'sale' | 'cost'>('sale');
  const [saleToEdit, setSaleToEdit] = useState<DailySale | null>(null);
  const [isCalculatorOpen, setIsCalculatorOpen] = useState(false);

  const handlePrevMonth = () => {
    if (selectedMonth === 1) {
      setSelectedMonth(12);
      setSelectedYear((y) => y - 1);
    } else {
      setSelectedMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (selectedMonth === 12) {
      setSelectedMonth(1);
      setSelectedYear((y) => y + 1);
    } else {
      setSelectedMonth((m) => m + 1);
    }
  };

  const handleOpenNewSale = (sale?: DailySale) => {
    setSaleToEdit(sale || null);
    setSaleModalType('sale');
    setIsModalOpen(true);
  };

  const handleOpenNewCost = () => {
    setSaleToEdit(null);
    setSaleModalType('cost');
    setIsModalOpen(true);
  };

  if (!isLoaded) {
    return <LoadingSkeleton />;
  }

  return (
    <div className="min-h-screen bg-[#071218] text-[#F5F7FA] flex selection:bg-[#00D68F] selection:text-[#071218]">
      {/* Responsive Desktop Sidebar */}
      <DesktopSidebar
        businessName={settings.businessName}
        currentTab={currentTab}
        onTabChange={setCurrentTab}
        onOpenNewSale={() => handleOpenNewSale()}
        onOpenNewCost={handleOpenNewCost}
        activeCreditsCount={activeCreditsCount}
      />

      {/* Main Responsive Workspace Column */}
      <div className="flex-1 min-w-0 flex flex-col min-h-screen">
        {/* Top App Header */}
        <Header
          businessName={settings.businessName}
          currentTab={currentTab}
          onOpenCalculator={() => setIsCalculatorOpen(true)}
          onNavigateToCredits={() => setCurrentTab('credits')}
          onNavigateToSettings={() => setCurrentTab('settings')}
          activeCreditsCount={activeCreditsCount}
          totalActiveCreditsBalance={totalActiveBalance}
        />

        {/* Main Scrollable Content */}
        <main className="flex-1 w-full max-w-6xl mx-auto px-4 lg:px-6 pt-4 pb-28 lg:pb-10 space-y-4">
          {/* Dedicated Month Selector Card */}
          <MonthSelector
            selectedYear={selectedYear}
            selectedMonth={selectedMonth}
            onPrevMonth={handlePrevMonth}
            onNextMonth={handleNextMonth}
          />

          {/* PWA Install Banner */}
          <PWAInstallBanner />

          {/* Active Tab View */}
          {currentTab === 'today' && (
            <TodayTab
              todaySale={todaySale}
              allSales={sales}
              allRecentTransactions={allRecentTransactions}
              monthSummary={monthSummary}
              onOpenNewSale={handleOpenNewSale}
              onOpenNewCost={handleOpenNewCost}
              onDeleteSale={deleteSale}
              onDeleteSaleEntry={deleteSaleEntry}
              onDeleteCostEntry={deleteCostEntry}
              onUpdateSaleEntry={updateSaleEntry}
              onNavigateToCredits={() => setCurrentTab('credits')}
              onNavigateToSettings={() => setCurrentTab('settings')}
              activeCreditsCount={activeCreditsCount}
              totalActiveCreditsBalance={totalActiveBalance}
            />
          )}

          {currentTab === 'month' && (
            <MonthTab
              summary={monthSummary}
              monthSales={currentMonthSales}
              settings={settings}
              onOpenNewSale={handleOpenNewSale}
              onAddCost={addCost}
            />
          )}

          {currentTab === 'credits' && (
            <CreditsTab
              credits={credits}
              onAddCredit={addCredit}
              onDeductCredit={deductCredit}
              onDeleteCredit={deleteCredit}
              businessName={settings.businessName || 'MY Brechó'}
            />
          )}

          {currentTab === 'goals' && (
            <GoalsTab
              summary={monthSummary}
              settings={settings}
              onUpdateSettings={updateSettings}
            />
          )}

          {currentTab === 'settings' && (
            <SettingsTab
              settings={settings}
              sales={sales}
              onUpdateSettings={updateSettings}
              onClearAll={clearAllData}
              onPurgeMock={purgeMockData}
              onResetSample={resetToSampleData}
              onImportData={importData}
            />
          )}
        </main>
      </div>

      {/* Fixed Bottom Mobile Navigation */}
      <BottomNav
        currentTab={currentTab}
        onTabChange={setCurrentTab}
        activeCreditsCount={activeCreditsCount}
      />

      {/* Modal for adding/editing sales or costs */}
      <SaleFormModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSaleToEdit(null);
          setSaleModalType('sale');
        }}
        onSave={addOrUpdateSale}
        onSaveCost={addCost}
        initialSale={saleToEdit}
        initialType={saleModalType}
        settings={settings}
        existingSales={sales}
      />

      {/* Global In-App Quick Calculator */}
      <CalculatorModal
        isOpen={isCalculatorOpen}
        onClose={() => setIsCalculatorOpen(false)}
        onLaunchAsSale={(calculatedVal) => {
          handleOpenNewSale({
            id: '',
            date: '',
            totalSales: calculatedVal,
            cost: 0,
            profit: 0,
            profitMargin: 0,
            salesCount: 1,
            averageTicket: calculatedVal,
            createdAt: '',
            updatedAt: '',
          });
        }}
      />

      {/* Global Firebase Vercel Domain Helper Modal */}
      <FirebaseAuthHelperModal isOpen={isUnauthorizedDomain} onClose={clearAuthError} />
    </div>
  );
}
