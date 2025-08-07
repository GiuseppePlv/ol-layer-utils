import 'ol/ol.css';
import Map from 'ol/Map';
import View from 'ol/View';
import TileLayer from 'ol/layer/Tile';
import LayerGroup from 'ol/layer/Group';
import OSM from 'ol/source/OSM';
import VectorLayer from 'ol/layer/Vector';
import VectorSource from 'ol/source/Vector';
import Feature from 'ol/Feature';
import Point from 'ol/geom/Point';
import Style from 'ol/style/Style';
import CircleStyle from 'ol/style/Circle';
import Fill from 'ol/style/Fill';
import Stroke from 'ol/style/Stroke';
import { fromLonLat } from 'ol/proj';
import { getAllLayers } from '../lib/getAllLayers';
import { findLayerByParam } from '../lib/findLayerByParam';
import { getLayersByLevel } from '../lib/getLayersByLevel';
import { zoomToLayerByName } from '../lib/zoomToLayerByName';
import 'bootstrap/dist/css/bootstrap.min.css';
declare const map: Map;
const pointStyle = new Style({
  image: new CircleStyle({
    radius: 7,
    fill: new Fill({ color: 'red' }),
    stroke: new Stroke({ color: 'white', width: 2 }),
  }),
});
const pointStyle2 = new Style({
  image: new CircleStyle({
    radius: 7,
    fill: new Fill({ color: 'yellow' }),
    stroke: new Stroke({ color: 'white', width: 2 }),
  }),
});
const pointStyle3 = new Style({
  image: new CircleStyle({
    radius: 7,
    fill: new Fill({ color: 'orange' }),
    stroke: new Stroke({ color: 'white', width: 2 }),
  }),
});
// Helper to set common properties to layers
function setupLayer(layer: any, id: string, name: string, level?: number, visible = true, opacity = 1) {
  layer.set('id', id);
  layer.set('name', name);
  if (level) layer.set('level', level);
  layer.setVisible(visible);
  layer.setOpacity(opacity);
  return layer;
}

// Create layers without description, but with ids and other props

const osmLayer = setupLayer(
  new TileLayer({ source: new OSM() }),
  'osmLayer',
  'OpenStreetMap Base Layer',
  0
);

const stamenLayer = setupLayer(
  new TileLayer({ source: new OSM() }),
  'stamenLayer',
  'Stamen Base Layer',
  0
);

const pointFeature1 = new Feature(new Point(fromLonLat([12.4964, 41.9028]))); // Rome
const pointFeature2 = new Feature(new Point(fromLonLat([9.1900, 45.4642])));  // Milan
const pointFeaturePalermo = new Feature(new Point(fromLonLat([13.3615, 38.1157]))); // Palermo


const vectorLayerA = setupLayer(
  new VectorLayer({
    source: new VectorSource({ features: [pointFeature1] }),
    style: pointStyle3
  }),
  'vectorLayerA',
  'Rome Points',
  0
);

const vectorLayerPalermo = setupLayer(
  new VectorLayer({
    source: new VectorSource({ features: [pointFeaturePalermo] }),
    style: pointStyle2
  }),
  'vectorLayerA',
  'Palermo Points',
  0
);

const vectorLayerB = setupLayer(
  new VectorLayer({
    source: new VectorSource({ features: [pointFeature2] }),
    style: pointStyle
  }),
  'vectorLayerB',
  'Milan Points',
  0
);

const thirdLevelGroup = setupLayer(
  new LayerGroup({
    layers: [
      setupLayer(
        new VectorLayer({
          source: new VectorSource({
            features: [new Feature(new Point(fromLonLat([14.2681, 40.8518])))], // Naples
          }),
          style: pointStyle2

        }),
        'naplesPoint',
        'Naples Point',
        0
      )
    ]
  }),
  'thirdLevelGroup',
  'Third Level Group',
  3
);

const secondLevelGroup1 = setupLayer(
  new LayerGroup({
    layers: [
      vectorLayerA,
      thirdLevelGroup
    ]
  }),
  'secondLevelGroup1',
  'Second Level Group 1',
  2
);

const secondLevelGroup2 = setupLayer(
  new LayerGroup({
    layers: [
      vectorLayerB,
      vectorLayerPalermo,

    ]
  }),
  'secondLevelGroup2',
  'Second Level Group 2',
  2
);

const rootGroup = setupLayer(
  new LayerGroup({
    layers: [osmLayer, stamenLayer, secondLevelGroup1, secondLevelGroup2]
  }),
  'rootGroup',
  'Root Group',
  1
);

osmLayer.setOpacity(0.4);
stamenLayer.setOpacity(0.4);
secondLevelGroup1.getLayers().forEach(layer => {
  if (layer instanceof TileLayer) layer.setOpacity(0.4);
});
secondLevelGroup2.getLayers().forEach(layer => {
  if (layer instanceof TileLayer) layer.setOpacity(0.4);
});
thirdLevelGroup.getLayers().forEach(layer => {
  if (layer instanceof TileLayer) layer.setOpacity(0.4);
});
// Initialize map
const map = new Map({
  target: 'map',
  layers: [rootGroup],
  view: new View({
    center: fromLonLat([12.4964, 41.9028]),
    zoom: 5
  })
});

//populate selects
function populateLayerSelect(root: any) {
  const selects = document.querySelectorAll<HTMLSelectElement>('.layer-select');
  if (!selects.length) return;

  const allLayers = getAllLayers(root);

  selects.forEach((select) => {
    select.innerHTML = ''; // Pulisce il contenuto corrente
    allLayers.forEach((layer) => {
      const name = layer.get('name');
      if (name) {
        const option = document.createElement('option');
        option.value = name;
        option.textContent = name;
        select.appendChild(option);
      }
    });
  });
}


// Recursive function to create nested layer list without description
function createLayerTreeList(layer: any, depth = 0): HTMLElement {
  const li = document.createElement('li');
  const name = layer.get('name') || (layer instanceof LayerGroup ? 'Group' : 'Unnamed Layer');
  const level = layer.get('level');

  // Create prefix of dashes according to depth, e.g. depth=2 -> '--'
  const dashes = '-'.repeat(depth) + (depth > 0 ? ' ' : '');

  // Compose title with dashes and level if present
  const titleText = dashes + (level ? `${name} (Level ${level})` : name);

  const container = document.createElement('span');
  if (level) {
    container.style.fontWeight = 'bold';  // Bold only for groups with level
  }
  container.textContent = titleText;

  li.appendChild(container);

  if (layer instanceof LayerGroup) {
    const ul = document.createElement('ul');
    ul.style.paddingLeft = '15px';
    layer.getLayers().forEach((childLayer: any) => {
      ul.appendChild(createLayerTreeList(childLayer, depth + 1)); // increase depth
    });
    li.appendChild(ul);
  }
  return li;
}

// Populate sidebar with layer list
const container = document.getElementById('layer-list');
if (container) {
  container.innerHTML = '';
  const rootUl = document.createElement('ul');
  rootUl.style.listStyleType = 'none';
  rootUl.style.paddingLeft = '10px';
  rootUl.appendChild(createLayerTreeList(rootGroup));
  container.appendChild(rootUl);
}

// Display all layers flattened
function displayAllLayers(layers: any[]) {
  const container = document.getElementById('all-layers-list');
  if (!container) return;

  container.innerHTML = ''; // clear previous content

  const ul = document.createElement('ul');
  ul.style.listStyleType = 'disc';
  ul.style.paddingLeft = '20px';

  layers.forEach(layer => {
    const li = document.createElement('li');
    const name = layer.get('name') || 'Unnamed Layer';
    const id = layer.get('id') || 'no-id';
    li.textContent = `${name} (id: ${id})`;
    ul.appendChild(li);
  });

  container.appendChild(ul);
}

//Found Layers by param
const foundLayer = findLayerByParam(rootGroup, 'name', 'Rome Points');
if (foundLayer) {
  console.log('Layer:', foundLayer.get('name'), foundLayer.get('id'));
} else {
  console.log('Layer not found');
}

//get layers by level
const searchLevelBtn = document.getElementById('search-level-btn');
const levelInput = document.getElementById('level-input') as HTMLInputElement;
const levelSearchList = document.getElementById('level-search-list');

if (searchLevelBtn && levelInput && levelSearchList) {
  searchLevelBtn.addEventListener('click', () => {
    const levelValue = Number(levelInput.value);
    if (isNaN(levelValue)) {
      levelSearchList.innerHTML = '<p>Please enter a valid number for level.</p>';
      return;
    }

    const foundLayers = getLayersByLevel(rootGroup, levelValue);

    if (foundLayers.length > 0) {
      // Mostro elenco dei layer trovati
      const ul = document.createElement('ul');
      foundLayers.forEach(layer => {
        const li = document.createElement('li');
        li.textContent = `${layer.get('name') || 'Unnamed Layer'} (Level: ${layer.get('level')})`;
        ul.appendChild(li);
      });
      levelSearchList.innerHTML = '';
      levelSearchList.appendChild(ul);
    } else {
      levelSearchList.innerHTML = '<p>No layers found for this level.</p>';
    }
  });
}

// toggleLayerVisibilityByName
function toggleLayerVisibilityByName(rootGroup: LayerGroup, layerName: string): boolean {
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
    return true;  // Toggle 
  } else {
    return false; // Layer not found
  }
}

// toggleLayerVisibilityByName input
const toggleBtn = document.getElementById('toggle-visibility-btn');
if (toggleBtn) {
  toggleBtn.addEventListener('click', () => {
    const select = document.getElementById('layer-select') as HTMLSelectElement;
    const selectedName = select?.value;
    if (selectedName) {
      toggleLayerVisibilityByName(rootGroup, selectedName);
    }
  });
}

//ZoomToLayerByName
document.getElementById('zoomToLayerBtn')?.addEventListener('click', () => {
  const select = document.getElementById('zoomLayerSelect') as HTMLSelectElement;
  const selectedName = select.value;
  if (selectedName) {
    zoomToLayerByName(selectedName, rootGroup, map);
  }
});

populateLayerSelect(rootGroup);
///// LISTENERS
// Add event listener to the button to show all layers on click
const showAllBtn = document.getElementById('show-all-layers-btn');
if (showAllBtn) {
  showAllBtn.addEventListener('click', () => {
    const allLayers = getAllLayers(rootGroup);
    displayAllLayers(allLayers);
  });
}
// search layer by param
const showSearchBtn = document.getElementById('search-layers-btn');
if (showSearchBtn) {
  showSearchBtn.addEventListener('click', () => {
    const paramSelect = document.getElementById('param-select') as HTMLSelectElement;
    const paramValueInput = document.getElementById('param-value') as HTMLInputElement;
    const searchList = document.getElementById('search-list');

    if (!paramSelect || !paramValueInput || !searchList) return;

    const param = paramSelect.value;
    let value: any = paramValueInput.value;

    if (!value) {
      searchList.innerHTML = '<p>Please enter a value to search for.</p>';
      return;
    }

    if (param === 'level') {
      value = Number(value);
      if (isNaN(value)) {
        searchList.innerHTML = '<p>Please enter a valid number for level.</p>';
        return;
      }
    }

    const foundLayer = findLayerByParam(rootGroup, param, value);

    if (foundLayer) {
      searchList.innerHTML = `<p>Found layer: <strong>${foundLayer.get('name') || 'Unnamed'}</strong> (Level: ${foundLayer.get('level') || 'N/A'})</p>`;
    } else {
      searchList.innerHTML = '<p>No layers found matching your criteria.</p>';
    }
  });
}
