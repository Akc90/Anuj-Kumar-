import React, { useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNotes } from '../hooks/useNotes';
import * as d3 from 'd3';
import { motion } from 'motion/react';
import { Network, Info } from 'lucide-react';

export const KnowledgeGraph = () => {
  const { user } = useAuth();
  const { notes } = useNotes(user?.uid);
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!notes.length || !svgRef.current) return;

    const width = svgRef.current.clientWidth;
    const height = 400;

    // Create graph data
    const nodes: any[] = notes.map(n => ({ id: n.id, title: n.title, type: 'note' }));
    const links: any[] = [];
    
    // Add tag nodes and link them
    const tagsMap = new Set<string>();
    notes.forEach(n => {
      n.tags?.forEach(tag => {
        tagsMap.add(tag);
        links.push({ source: n.id, target: tag });
      });
    });

    tagsMap.forEach(tag => {
      nodes.push({ id: tag, title: tag, type: 'tag' });
    });

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    const simulation = d3.forceSimulation(nodes)
      .force("link", d3.forceLink(links).id((d: any) => d.id).distance(100))
      .force("charge", d3.forceManyBody().strength(-200))
      .force("center", d3.forceCenter(width / 2, height / 2));

    const link = svg.append("g")
      .attr("stroke", "rgba(255,255,255,0.1)")
      .attr("stroke-width", 1)
      .selectAll("line")
      .data(links)
      .join("line");

    const node = svg.append("g")
      .selectAll("g")
      .data(nodes)
      .join("g")
      .call(d3.drag<any, any>()
        .on("start", (event, d) => {
          if (!event.active) simulation.alphaTarget(0.3).restart();
          d.fx = d.x;
          d.fy = d.y;
        })
        .on("drag", (event, d) => {
          d.fx = event.x;
          d.fy = event.y;
        })
        .on("end", (event, d) => {
          if (!event.active) simulation.alphaTarget(0);
          d.fx = null;
          d.fy = null;
        }));

    node.append("circle")
      .attr("r", (d: any) => d.type === 'note' ? 8 : 4)
      .attr("fill", (d: any) => d.type === 'note' ? "#6366f1" : "#a855f7")
      .attr("stroke", "rgba(255,255,255,0.2)")
      .attr("stroke-width", 2);

    node.append("text")
      .text((d: any) => d.title)
      .attr("fill", "rgba(255,255,255,0.6)")
      .attr("font-size", "8px")
      .attr("dx", 12)
      .attr("dy", 4)
      .attr("font-weight", "bold");

    simulation.on("tick", () => {
      link
        .attr("x1", (d: any) => d.source.x)
        .attr("y1", (d: any) => d.source.y)
        .attr("x2", (d: any) => d.target.x)
        .attr("y2", (d: any) => d.target.y);

      node.attr("transform", (d: any) => `translate(${d.x},${d.y})`);
    });

  }, [notes]);

  return (
    <div className="p-6 h-[calc(100vh-6rem)] overflow-hidden flex flex-col">
      <div className="mb-6">
        <h1 className="text-xl font-bold flex items-center gap-2">
          <Network className="text-indigo-400" /> Knowledge Graph
        </h1>
        <p className="text-[10px] text-white/40 uppercase tracking-widest font-bold">Neural Note Mapping</p>
      </div>

      <div className="flex-1 bg-white/5 border border-white/10 rounded-3xl overflow-hidden relative backdrop-blur-md">
        <svg ref={svgRef} className="w-full h-full" />
        <div className="absolute top-4 right-4 text-[10px] bg-white/10 p-2 rounded-lg backdrop-blur-md text-white/60">
          <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-indigo-500" /> Notes</div>
          <div className="flex items-center gap-2 mt-1"><div className="w-2 h-2 rounded-full bg-purple-500" /> Tags</div>
        </div>
      </div>

      <div className="mt-4 p-4 glass-card bg-indigo-500/10 flex gap-3 items-center">
        <Info size={20} className="text-indigo-400 shrink-0" />
        <p className="text-[11px] text-white/60">This graph shows how your thoughts are interconnected. Drag nodes to explore relationships.</p>
      </div>
    </div>
  );
};
