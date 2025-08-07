import LayerGroup from 'ol/layer/Group';

export function getLayersByLevel(layer: any, level: number): any[] {
    let result: any[] = [];

    // If layer has level
    if (layer.get('level') === level) {
        result.push(layer);
    }

    // If layergroup get children
    if (layer instanceof LayerGroup) {
        const layers = layer.getLayers().getArray();
        for (const childLayer of layers) {
            result = result.concat(getLayersByLevel(childLayer, level));
        }
    }

    return result;
}
