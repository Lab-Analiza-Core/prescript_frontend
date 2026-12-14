import { FileText, TrendingUp, UserCheck, Users } from "lucide-react";

import { MetricCard } from "../../../shared/components/MetricCard";
import { PageHeader } from "../../../shared/components/PageHeader";

export function ManagerDashboard() {
  return (
    <div className="page-stack">
      <PageHeader eyebrow="Dashboard" title="KPIs privados">
        Lectura ejecutiva de actividad, asistencia y recurrencia.
      </PageHeader>

      <div className="metric-grid">
        <MetricCard icon={UserCheck} label="Presentismo" value="88%" hint="Control de agenda" />
        <MetricCard icon={FileText} tone="accent" label="Recetas emitidas" value="126" hint="Firma medica" />
        <MetricCard icon={Users} tone="copper" label="Pacientes activos" value="342" hint="Seguimiento vivo" />
      </div>

      <section className="detail-panel">
        <h2>
          <TrendingUp size={19} aria-hidden="true" />
          Evolucion
        </h2>
        <div className="chart-placeholder" />
      </section>
    </div>
  );
}
