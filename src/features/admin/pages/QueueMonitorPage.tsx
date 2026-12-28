import { useState } from "react";
import { FiActivity, FiClock, FiList, FiBarChart2 } from "react-icons/fi";
import QueueStatusPanel from "@/features/admin/components/QueueStatusPanel";
import QueueHistoryTable from "@/features/admin/components/QueueHistoryTable";
import QueueStatsCards from "@/features/admin/components/QueueStatsCards";
import TaskDetailModal from "@/features/admin/components/TaskDetailModal";
import useQueueStatus from "@/features/admin/hooks/useQueueStatus";
import { useRecordado } from "@/shared/hooks/useRecordado";
import type { ComponentType } from "react";
import type { ColaTarea } from "@/shared/api/schemas";

const TABS = {
  STATUS: "status",
  HISTORY: "history",
  STATS: "stats",
} as const;

type IdDePestana = (typeof TABS)[keyof typeof TABS];

const QueueMonitorPage = () => {
  const [activeTab, setActiveTab] = useRecordado<IdDePestana>(
    "pestana",
    TABS.STATUS,
  );
  const [selectedTask, setSelectedTask] = useState<ColaTarea | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const {
    status,
    loading,
    error,
    refresh,
    isPolling,
    pollInterval,
    lastUpdatedAt,
    isStale,
  } = useQueueStatus({ pollInterval: 8000 });

  const handleViewDetails = (task: ColaTarea) => {
    setSelectedTask(task);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedTask(null);
  };

  const TabButton = ({
    tab,
    icon: Icon,
    label,
    count,
  }: {
    tab: IdDePestana;
    icon: ComponentType<{ className?: string }>;
    label: string;
    count?: number | null;
  }) => {
    const isActive = activeTab === tab;
    return (
      <button
        type="button"
        onClick={() => setActiveTab(tab)}
        className={`flex items-center gap-2 rounded-card px-3 py-2.5 text-xs font-medium whitespace-nowrap transition-all sm:px-4 sm:py-3 sm:text-sm ${
          isActive
            ? "bg-accent-bg text-white"
            : "border border-border-subtle bg-card text-fg hover:border-accent/25 hover:bg-window"
        } `}
      >
        <Icon className="h-4 w-4 shrink-0" />
        <span>{label}</span>
        {count !== undefined && (
          <span
            className={`rounded-full px-2 py-0.5 text-xs font-bold ${isActive ? "bg-white/20" : "bg-accent/10 text-accent"} `}
          >
            {count}
          </span>
        )}
      </button>
    );
  };

  return (
    <div className="min-h-full bg-window px-3 pt-3 pb-20 sm:px-4 sm:pt-4 lg:px-6 lg:pt-6">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Header */}
        <section className="space-y-4 rounded-card border border-white/40 bg-card p-4 sm:p-6">
          <header className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="min-w-0 flex-1 space-y-1">
              <h1 className="flex items-center gap-2 text-2xl font-bold text-accent sm:text-3xl">
                <FiActivity className="h-6 w-6 shrink-0" />
                <span>Monitor de Tareas</span>
              </h1>
              <p className="text-sm text-muted">
                Supervisa la actividad de la cola de procesamiento en tiempo
                real y detecta cuellos de botella rápidamente.
              </p>
            </div>
            {activeTab === TABS.STATUS && (
              <div className="inline-flex max-w-full flex-wrap items-center gap-2 self-start rounded-card border border-border-subtle bg-card px-3 py-2 text-xs text-muted md:shrink-0 md:self-auto">
                <FiClock className="h-4 w-4 shrink-0" />
                <span>{`Actualización automática cada ${Math.round((pollInterval || 1000) / 1000)}s`}</span>
                {isStale && (
                  <span className="font-medium text-destructive">
                    · Datos desactualizados
                  </span>
                )}
              </div>
            )}
          </header>

          {/* Tabs */}
          <div className="flex flex-wrap gap-2">
            <TabButton
              tab={TABS.STATUS}
              icon={FiActivity}
              label="Estado en Tiempo Real"
              count={status?.queueLength}
            />
            <TabButton tab={TABS.HISTORY} icon={FiList} label="Historial" />
            <TabButton
              tab={TABS.STATS}
              icon={FiBarChart2}
              label="Estadísticas"
            />
          </div>
        </section>

        {/* Content */}
        {activeTab === TABS.STATUS && (
          <QueueStatusPanel
            status={status}
            loading={loading}
            error={error}
            onRefresh={refresh}
            isPolling={isPolling}
            pollInterval={pollInterval}
            lastUpdatedAt={lastUpdatedAt}
            isStale={isStale}
          />
        )}

        {activeTab === TABS.HISTORY && (
          <QueueHistoryTable onViewDetails={handleViewDetails} />
        )}

        {activeTab === TABS.STATS && <QueueStatsCards />}
      </div>

      {/* Modal de Detalles */}
      <TaskDetailModal
        task={selectedTask}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
      />
    </div>
  );
};

export default QueueMonitorPage;
