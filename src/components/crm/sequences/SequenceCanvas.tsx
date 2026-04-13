"use client";

import React, { useState, useCallback, useMemo } from 'react';
import {
  ReactFlow,
  Controls,
  Background,
  applyNodeChanges,
  applyEdgeChanges,
  addEdge,
  Node,
  Edge,
  NodeChange,
  EdgeChange,
  Connection,
  Handle,
  Position,
  Panel
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { Mail, Clock, Plus, Save, Play, Square } from 'lucide-react';
import { saveSequenceAction } from '@/app/actions/sequences';
import { useRouter } from 'next/navigation';

// ----------------------------------------------------
// Custom Nodes
// ----------------------------------------------------

const EmailNode = ({ id, data }: any) => {
  return (
    <div className="bg-slate-800 border border-slate-700 shadow-xl rounded-xl p-4 min-w-[280px]">
      <Handle type="target" position={Position.Top} className="!bg-indigo-500 !w-3 !h-3" />
      <div className="flex items-center gap-2 mb-3 border-b border-slate-700 pb-2">
        <div className="p-1.5 bg-indigo-500/20 rounded-md">
          <Mail className="w-4 h-4 text-indigo-400" />
        </div>
        <span className="font-semibold text-slate-200">Email Step</span>
      </div>
      
      <div className="flex flex-col gap-3">
        <div>
          <label className="text-xs text-slate-400 font-medium mb-1 block">Subject</label>
          <input 
            type="text" 
            defaultValue={data.subject}
            onChange={(e) => data.onChange({ subject: e.target.value })}
            className="w-full bg-slate-900 border border-slate-700 rounded-md px-3 py-1.5 text-sm text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            placeholder="Follow up..."
            dir="auto"
          />
        </div>
        <div>
          <label className="text-xs text-slate-400 font-medium mb-1 block">Body</label>
          <textarea 
            defaultValue={data.body}
            onChange={(e) => data.onChange({ body: e.target.value })}
            rows={3}
            className="w-full bg-slate-900 border border-slate-700 rounded-md px-3 py-1.5 text-sm text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500 resize-none mx-0"
            placeholder="Hi there,"
            dir="auto"
          />
        </div>
      </div>
      <Handle type="source" position={Position.Bottom} className="!bg-indigo-500 !w-3 !h-3" />
    </div>
  );
};

const DelayNode = ({ id, data }: any) => {
  return (
    <div className="bg-slate-800/80 backdrop-blur border border-slate-700 shadow-lg rounded-full px-4 py-2 min-w-[180px] flex items-center justify-between">
      <Handle type="target" position={Position.Top} className="!bg-amber-500 !w-2 !h-2" />
      <div className="flex items-center gap-2">
        <Clock className="w-4 h-4 text-amber-500" />
        <span className="text-sm font-medium text-slate-300">Wait</span>
      </div>
      <div className="flex items-center gap-1">
        <input 
          type="number"
          min="1"
          defaultValue={data.delayMinutes ? Math.round(data.delayMinutes / 1440) : 1}
          onChange={(e) => data.onChange({ delayMinutes: parseInt(e.target.value) * 1440 })}
          className="w-14 bg-slate-900 border border-slate-700 rounded text-center text-sm py-1 text-slate-200 focus:outline-none focus:ring-1 focus:ring-amber-500"
        />
        <span className="text-sm text-slate-400 font-medium">days</span>
      </div>
      <Handle type="source" position={Position.Bottom} className="!bg-amber-500 !w-2 !h-2" />
    </div>
  );
};

// ----------------------------------------------------
// Main Canvas Component
// ----------------------------------------------------

export default function SequenceCanvas({ initialSequence }: { initialSequence?: any }) {
  const router = useRouter();
  const [name, setName] = useState(initialSequence?.name || "New Sequence");
  const [description, setDescription] = useState(initialSequence?.description || "");
  const [isActive, setIsActive] = useState(initialSequence?.isActive || false);
  const [isSaving, setIsSaving] = useState(false);

  const initialNodesState = initialSequence?.canvasState?.nodes || [
    {
      id: 'node-1',
      type: 'emailNode',
      position: { x: 250, y: 100 },
      data: { subject: 'Welcome!', body: 'Thanks for signing up.', onChange: (update: any) => updateNodeData('node-1', update) },
    }
  ];
  const initialEdgesState = initialSequence?.canvasState?.edges || [];

  const [nodes, setNodes] = useState<Node[]>(initialNodesState);
  const [edges, setEdges] = useState<Edge[]>(initialEdgesState);

  // Helper to rebind onChange functions since they can't be stored losslessly in JSON DB
  const updateNodeData = useCallback((nodeId: string, update: any) => {
    setNodes((nds) => nds.map((n) => {
      if (n.id === nodeId) {
        return { ...n, data: { ...n.data, ...update } };
      }
      return n;
    }));
  }, []);

  // Re-bind onChange on mount to handle JSON parsed initial sequence
  useMemo(() => {
    if (initialSequence?.canvasState?.nodes) {
      setNodes(nds => nds.map(n => ({
        ...n,
        data: {
          ...n.data,
          onChange: (update: any) => updateNodeData(n.id, update)
        }
      })));
    }
  }, [initialSequence, updateNodeData]);

  const nodeTypes = useMemo(() => ({ emailNode: EmailNode, delayNode: DelayNode }), []);

  const onNodesChange = useCallback(
    (changes: NodeChange[]) => setNodes((nds) => applyNodeChanges(changes, nds)),
    []
  );
  
  const onEdgesChange = useCallback(
    (changes: EdgeChange[]) => setEdges((eds) => applyEdgeChanges(changes, eds)),
    []
  );

  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge({ ...params, animated: true, style: { stroke: '#6366f1', strokeWidth: 2 } }, eds)),
    []
  );

  const addEmailNode = () => {
    const newNodeId = `node-${Date.now()}`;
    setNodes((nds) => [
      ...nds, 
      { 
        id: newNodeId, 
        type: 'emailNode', 
        position: { x: 250, y: nds.length * 150 + 100 }, 
        data: { subject: '', body: '', onChange: (update: any) => updateNodeData(newNodeId, update) }
      }
    ]);
  };

  const addDelayNode = () => {
    const newNodeId = `node-${Date.now()}`;
    setNodes((nds) => [
      ...nds,
      {
        id: newNodeId,
        type: 'delayNode',
        position: { x: 300, y: nds.length * 150 + 100 },
        data: { delayMinutes: 1440, onChange: (update: any) => updateNodeData(newNodeId, update) }
      }
    ]);
  };

  const handleSave = async () => {
    setIsSaving(true);
    
    // Clean out functions before JSON stringifying
    const cleanNodes = nodes.map(n => {
      const cleanData = { ...n.data };
      delete cleanData.onChange;
      return { ...n, data: cleanData };
    });

    const payload = {
      id: initialSequence?.id,
      name,
      description,
      isActive,
      canvasState: {
        nodes: cleanNodes,
        edges
      }
    };

    const result = await saveSequenceAction(payload);
    setIsSaving(false);
    
    if (result.success) {
      router.push("/settings/sequences");
    } else {
      alert(result.error);
    }
  };

  return (
    <div className="w-full h-full flex flex-col bg-slate-950">
      {/* Top Header Panel */}
      <div className="flex-none p-4 border-b border-slate-800 bg-slate-900/50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex flex-col gap-2 flex-grow max-w-xl">
          <input 
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="bg-transparent text-xl font-bold text-white focus:outline-none placeholder:text-slate-600"
            placeholder="Sequence Name"
          />
          <input 
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="bg-transparent text-sm text-slate-400 focus:outline-none w-full placeholder:text-slate-600"
            placeholder="Add a brief description..."
          />
        </div>
        
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsActive(!isActive)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-colors duration-200 border ${
              isActive 
                ? "bg-emerald-500/10 border-emerald-500/50 text-emerald-400" 
                : "bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700"
            }`}
          >
            {isActive ? <Play className="w-4 h-4 fill-emerald-400" /> : <Square className="w-4 h-4" />}
            {isActive ? "Active" : "Paused"}
          </button>
          
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2 rounded-lg text-sm font-semibold transition shadow-md disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {isSaving ? "Saving..." : "Save Flow"}
          </button>
        </div>
      </div>

      {/* Canvas Area */}
      <div className="flex-grow w-full h-full relative" style={{ minHeight: "600px" }}>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          nodeTypes={nodeTypes}
          fitView
          className="bg-slate-950"
        >
          <Background color="#1e293b" gap={20} size={2} />
          <Controls className="!bg-slate-800 !border-slate-700 !fill-slate-300" />
          
          <Panel position="top-right" className="bg-slate-800/80 backdrop-blur border border-slate-700 p-2 rounded-xl shadow-lg flex flex-col gap-2 m-4">
            <button 
              onClick={addEmailNode}
              className="flex items-center gap-2 hover:bg-slate-700/80 text-slate-200 p-2 rounded-lg text-sm transition font-medium w-full text-left"
            >
              <div className="p-1.5 bg-indigo-500/20 rounded text-indigo-400"><Mail className="w-4 h-4" /></div>
              Add Email Step
            </button>
            <button 
              onClick={addDelayNode}
              className="flex items-center gap-2 hover:bg-slate-700/80 text-slate-200 p-2 rounded-lg text-sm transition font-medium w-full text-left"
            >
              <div className="p-1.5 bg-amber-500/20 rounded text-amber-500"><Clock className="w-4 h-4" /></div>
              Add Delay
            </button>
          </Panel>
        </ReactFlow>
      </div>
    </div>
  );
}
