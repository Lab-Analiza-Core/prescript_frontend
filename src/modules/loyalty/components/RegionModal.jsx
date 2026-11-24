import { MapPin } from "lucide-react";
import { useState } from "react";

import { listRegions, saveRegion } from "../services/loyaltyService";
import { LoyaltyDialog } from "./LoyaltyParts";
import { SearchSelect } from "../../../shared/components/SearchSelect";
import { useToast } from "../../../shared/context/useToast";
import { useApiResource } from "../../../shared/hooks/useApiResource";
import { getApiErrorMessage } from "../../../shared/utils/apiErrors";

// La asistente elige su región (la coordinadora también puede cambiarla desde Interactive Core).
export function RegionModal({ current, onClose, onSaved, suggested }) {
  const { showToast } = useToast();
  const regions = useApiResource(listRegions, "regions");
  const [regionId, setRegionId] = useState(String(current?.id || suggested?.id || ""));
  const [isSaving, setIsSaving] = useState(false);

  const save = async () => {
    setIsSaving(true);
    try {
      await saveRegion(Number(regionId));
      showToast("Región guardada.", "success");
      onSaved();
    } catch (error) {
      showToast(getApiErrorMessage(error, "No se pudo guardar la región."), "error");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <LoyaltyDialog
      actions={
        <>
          <button className="secondary-action compact" onClick={onClose} type="button">
            {current ? "Cancelar" : "Más tarde"}
          </button>
          <button className="primary-action compact" disabled={!regionId || isSaving} onClick={save} type="button">
            {isSaving ? "Guardando" : "Guardar"}
          </button>
        </>
      }
      eyebrow="Tu región"
      icon={MapPin}
      onClose={onClose}
      title={current ? "Cambiar región" : "¿En qué región trabajas?"}
    >
      <p>
        Con tu región, Fidelización sabe quién atiende tus solicitudes.
        {suggested && !current ? ` Por tus consultorios te sugerimos ${suggested.name}.` : ""}
      </p>
      {regions.error ? <p className="form-error">No se pudieron cargar las regiones.</p> : null}
      <label>
        Región
        <SearchSelect aria-label="Región" onChange={(event) => setRegionId(event.target.value)} value={regionId}>
          <option value="">Elige una región</option>
          {(regions.data || []).map((region) => (
            <option key={region.id} value={region.id}>
              {region.name}
            </option>
          ))}
        </SearchSelect>
      </label>
    </LoyaltyDialog>
  );
}
