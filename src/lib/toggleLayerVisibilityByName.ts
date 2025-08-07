import LayerGroup from "ol/layer/Group";

export function toggleLayerVisibilityByName(rootGroup: LayerGroup, layerName: string): void {
    function findLayer(layer: any): any | null {
        if (layer.get('name') === layerName) {
            return layer;
        }
        if (layer instanceof LayerGroup) {
            const layers = layer.getLayers().getArray();
            for (const child of layers) {
                const found = findLayer(child);
                if (found) return found;
            }
        }
        return null;
    }

    const layer = findLayer(rootGroup);
    if (layer) {
        const currentVisibility = layer.getVisible();
        layer.setVisible(!currentVisibility);
        console.log(`Layer "${layerName}" visibility toggled to ${!currentVisibility}`);
    } else {
        console.warn(`Layer "${layerName}" not found.`);
    }
}
