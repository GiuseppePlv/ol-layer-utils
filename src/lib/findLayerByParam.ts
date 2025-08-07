import LayerGroup from "ol/layer/Group";

export function findLayerByParam(layer: any, paramName: string, paramValue: any): any | null {
    if (layer.get(paramName) === paramValue) {
        return layer;
    }

    if (layer instanceof LayerGroup) {
        const layers = layer.getLayers().getArray();
        for (const childLayer of layers) {
            const found = findLayerByParam(childLayer, paramName, paramValue);
            if (found) return found;
        }
    }

    return null;
}
