import { useState } from "react";
import { FiActivity, FiClock, FiList, FiBarChart2 } from "react-icons/fi";
import QueueStatusPanel from "../components/QueueStatusPanel";
import QueueHistoryTable from "../components/QueueHistoryTable";
import QueueStatsCards from "../components/QueueStatsCards";
import TaskDetailModal from "../components/TaskDetailModal";
import useQueueStatus from "../hooks/useQueueStatus";

const TABS = {
  STATUS: "status",
  HISTORY: "history",
  STATS: "stats",
};

const QueueMonitorPage = () => {
  const [activeTab, setActiveTab] = useState(TABS.STATUS);
  const [selectedTask, setSelectedTask] = useState(null);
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

  const handleViewDetails = (task) => {
    setSelectedTask(task);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedTask(null);
  };

  const TabButton = ({ tab, icon: Icon, label, count }) => {
    const isActive = activeTab === tab;
    return (
      <button
        onClick={() => setActiveTab(tab)}
        className={`flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium transition-all ${
          isActive
            ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-200"
            : "border border-slate-200 bg-white text-slate-700 hover:border-indigo-200 hover:bg-slate-50"
        } `}
      >
        <Icon className="h-4 w-4" />
        <span>{label}</span>
        {count !== undefined && (
          <span
            className={`rounded-full px-2 py-0.5 text-xs font-bold ${isActive ? "bg-white/20" : "bg-indigo-100 text-indigo-700"} `}
          >
            {count}
          </span>
        )}
      </button>
    );
  };

  return (
    <div className="min-h-screen bg-white p-3 sm:p-4 lg:p-6">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Header */}
        <section className="glass-panel glass-border-gradient space-y-4 rounded-2xl border border-white/40 p-4 shadow-lg sm:p-6">
          <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <h1 className="flex items-center gap-2 text-2xl font-bold text-indigo-700 sm:text-3xl">
                <FiActivity className="h-6 w-6" /> Monitor de Tareas
              </h1>
              <p className="text-sm text-slate-600">
                Supervisa la actividad de la cola de procesamiento en tiempo
                real y detecta cuellos de botella rápidamente.
              </p>
            </div>
            {activeTab === TABS.STATUS && (
              <div className="inline-flex items-center gap-2 rounded-xl border border-white/60 bg-white/70 px-3 py-2 text-xs text-slate-500 shadow-sm">
                <FiClock className="h-4 w-4" />
                <span>{`Actualización automática cada ${Math.round((pollInterval || 1000) / 1000)}s`}</span>
                {isStale && (
                  <span className="font-medium text-rose-500">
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
