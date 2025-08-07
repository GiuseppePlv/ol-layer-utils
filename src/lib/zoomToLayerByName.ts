import type { Feature } from "ol";
import { extend as extendExtent, boundingExtent, type Extent } from 'ol/extent';
import Map from 'ol/Map';
import { getVectorLayersWithName } from "./getVectorLayersWithName";

export function zoomToLayerByName(name: string, rootLayer: any, map: Map) {
    const vectorLayers = getVectorLayersWithName(rootLayer);
    const layer = vectorLayers.find((l) => l.get('name') === name);
    if (!layer) return;

    const source = layer.getSource();
    const features = source?.getFeatures();
    if (!features || features.length === 0) return;

    // Calcola extent totale delle feature
    let totalExtent: Extent | undefined;
    features.forEach((feature: Feature) => {
        const extent = feature.getGeometry()?.getExtent();
        if (extent) {
            if (!totalExtent) {
                totalExtent = extent.slice() as Extent;
            } else {
                extendExtent(totalExtent, extent);
            }
        }
    });

    if (totalExtent) {
        map.getView().fit(totalExtent, { padding: [5000, 5000, 5000, 5000], duration: 2000 });
    }
}