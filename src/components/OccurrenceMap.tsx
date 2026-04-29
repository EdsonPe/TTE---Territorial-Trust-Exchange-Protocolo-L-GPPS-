import { useEffect, useRef } from 'react';
import Plotly from 'plotly.js-dist-min';
import { Occurrence } from '../types/tte';
import ngeohash from 'ngeohash';

interface MapProps {
  occurrences: Occurrence[];
}

export function OccurrenceMap({ occurrences }: MapProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current || occurrences.length === 0) return;

    // Convert geohashes back to approximate coordinates for visualization
    const data = occurrences.map(occ => {
      const { latitude, longitude } = ngeohash.decode(occ.geohash_coarse);
      return {
        lat: latitude,
        lon: longitude,
        z: occ.confidence,
        text: `${occ.type}: ${occ.status}`
      };
    });

    const plotData: any = [{
      type: 'densitymapbox',
      lat: data.map(d => d.lat),
      lon: data.map(d => d.lon),
      z: data.map(d => d.z),
      radius: 30,
      hoverinfo: 'text',
      text: data.map(d => d.text),
      colorscale: [
        [0, 'rgba(20, 20, 20, 0)'],
        [0.5, 'rgba(255, 120, 0, 0.5)'],
        [1, 'rgba(255, 0, 0, 0.8)']
      ]
    }];

    const layout: any = {
      mapbox: {
        style: 'carto-positron', // Cleaner alternative to toner
        center: data.length > 0 ? { lat: data[0].lat, lon: data[0].lon } : { lat: -23.55, lon: -46.63 },
        zoom: 12
      },
      margin: { r: 0, t: 0, b: 0, l: 0 },
      paper_bgcolor: '#F5F5F5',
      plot_bgcolor: '#F5F5F5',
      showlegend: false
    };

    const config = {
      responsive: true,
      displayModeBar: false
    };

    Plotly.newPlot(containerRef.current, plotData, layout, config);

    return () => {
      if (containerRef.current) Plotly.purge(containerRef.current);
    };
  }, [occurrences]);

  return (
    <div className="h-full w-full">
      {occurrences.length === 0 ? (
        <div className="flex h-full items-center justify-center bg-[#E4E3E0]">
          <p className="font-mono text-xs uppercase opacity-40">Aguardando dados territoriais para gerar Heatmap...</p>
        </div>
      ) : (
        <div ref={containerRef} className="h-full w-full" />
      )}
    </div>
  );
}
