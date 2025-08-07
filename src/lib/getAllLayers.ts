import LayerGroup from 'ol/layer/Group';
import BaseLayer from 'ol/layer/Base';

export function getAllLayers(group: LayerGroup): BaseLayer[] {
  const layers: BaseLayer[] = [];

  function collectLayers(layerGroup: LayerGroup) {
    layerGroup.getLayers().forEach(layer => {
      if (layer instanceof LayerGroup) {
        collectLayers(layer);
      } else {
        layers.push(layer);
      }
    });
  }

  collectLayers(group);
  return layers;
}
