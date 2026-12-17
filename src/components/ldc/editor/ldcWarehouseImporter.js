/**
 * LDC Warehouse CAD Importer — Jedinstveni izvor istine (Single Source of Truth)
 * Generiše kompletan, 1:1 CAD-usklađen skup dinamičkih elemenata za sve 4 zone
 * (Zona P, Zona V, Zona S, Zona Z): zidove, stalaže, rampe, buffer polja,
 * cross-dock mreže, kancelarije, vrata i oznake hodnika.
 */

import { buildCadWallsAndOffices } from "./cad/cadWallsAndOffices";
import { buildCadRampsAndBuffers } from "./cad/cadRampsAndBuffers";
import { buildCadZonePRacks } from "./cad/cadZonePRacks";
import { buildCadZoneVRacks } from "./cad/cadZoneVRacks";
import { buildCadZoneSZRacks } from "./cad/cadZoneSZRacks";

export function loadFullWarehouseElements() {
  return [
    ...buildCadWallsAndOffices(),
    ...buildCadRampsAndBuffers(),
    ...buildCadZonePRacks(),
    ...buildCadZoneVRacks(),
    ...buildCadZoneSZRacks(),
  ];
}
