import VectorLayer from "ol/layer/Vector";

export function getVectorLayersWithName(layer: any, result: any[] = []) {
    if (layer instanceof VectorLayer) {
        const name = layer.get('name');
        if (name) result.push(layer);
    } else if (layer.getLayers) {
        layer.getLayers().forEach((l: any) => getVectorLayersWithName(l, result));
    }
    return result;
}