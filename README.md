# OpenLayers Layer Utilities

A collection of handy utility functions for managing OpenLayers layers, simplifying common tasks like searching, toggling visibility and zooming.

---

## Features

### 1. Search layers by level  
Retrieve all child layers at a specific hierarchy level within group layers.

### 2. Search group layer by parameter  
Recursively search a group layer by a property (e.g., name).

### 3. Toggle layer visibility by name  
Show or hide a layer given its name.

### 4. Zoom to layer by name  
Automatically zoom the map view to the extent of features within a specified layer.

### 5. Get all layer names  
Return a list of all layer names present on the map or within a group.

### 6. Export/Import layer GeoJSON  
- Export features of a vector layer as a GeoJSON string.  
- Import GeoJSON features into an existing vector layer, replacing its content.

---

## Setup & Usage

Make sure you have OpenLayers installed in your project:

---

## Usage as a Library

All the above functionalities are implemented as modular, exportable functions.  
You can easily import the utilities you need into your project files:

```ts
import { 
  getAllLayers, 
  toggleLayerVisibilityByName, 
  zoomToLayerByName, 
  findLayerByParam, 
  getLayersByLevel,
  getVectorLayersWithName 
} from './lib';

// Toggle visibility example
toggleLayerVisibilityByName(rootGroup, 'LayerName');

// Zoom to layer example
zoomToLayerByName('LayerName', rootGroup, map);


```bash
npm install ol
