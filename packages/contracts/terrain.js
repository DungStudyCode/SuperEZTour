export function golfMapStyle(key, fallback=false){
 const token=key?.trim();
 return token&&!fallback
   ? 'https://api.maptiler.com/maps/streets-v4/style.json?key='+encodeURIComponent(token)
   : 'https://tiles.openfreemap.org/styles/bright';
}
// OpenFreeMap Bright base layer IDs. Keep the vector map usable without elevation.
export function addGolfRelief(map,streets=false){
 if(!streets){
 const colors={'landcover-wood':'#69a782','landcover-grass':'#abd987',water:'#67bfc9','landuse-residential':'#f5ead4','landuse-park':'#8ebc84'};
 for(const [id,color] of Object.entries(colors)){
  if(map.getLayer(id)?.type==='fill'){map.setPaintProperty(id,'fill-color',color);map.setPaintProperty(id,'fill-opacity',0.94)}
 }
 if(map.getLayer('background'))map.setPaintProperty('background','background-color','#e2edcf');
 }
 map.addSource('mountains',{type:'raster-dem',encoding:'terrarium',tileSize:256,maxzoom:14,tiles:['https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'],attribution:'<a href="https://github.com/tilezen/joerd/blob/master/docs/attribution.md">Terrain © Mapzen</a>'});
 map.addLayer({id:'relief',type:'hillshade',layout:{visibility:streets?'none':'visible'},source:'mountains',paint:{'hillshade-shadow-color':'#15462f','hillshade-highlight-color':'#fff9d8','hillshade-exaggeration':0.53}},map.getLayer('water')?'water':map.getStyle().layers.find(layer=>layer.type==='symbol')?.id);
}
export function showGolfRelief(map,enabled){
 if(!map?.getLayer('relief'))return;
 map.setLayoutProperty('relief','visibility',enabled?'visible':'none');
 map.easeTo({pitch:enabled?24:0,duration:350});
}
