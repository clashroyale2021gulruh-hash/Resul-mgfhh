import React, { useState } from 'react';
import { FolderTree, ShieldCheck, Layers, Cpu } from 'lucide-react';
import {
  ANDROID_PERMISSIONS,
  PROJECT_TREE,
  type ArchitectureNode,
} from '../data/catalog';

interface ArchitecturePanelProps {
  onOpenKotlinFile: (fileId: string) => void;
}

const LAYER_BUDGET = [
  {
    layer: 'Layer 1 · Wallpaper & Specular',
    zIndex: '0',
    gpuProps: 'scale, translationX/Y, alpha',
    blurMethod: 'Precomputed radial light gradient + dimmed scrim',
    frameBudget: '< 0.4 ms',
  },
  {
    layer: 'Layer 2 · Clock & Date',
    zIndex: '10',
    gpuProps: 'scaleX/Y, translationX/Y, alpha',
    blurMethod: 'Static Brush vertical gradient text shader',
    frameBudget: '< 0.3 ms',
  },
  {
    layer: 'Layer 3 · Depth Subject Mask',
    zIndex: '20',
    gpuProps: 'translationX/Y (1.35x parallax)',
    blurMethod: 'One-time offscreen SubjectSegmenter Bitmap',
    frameBudget: '< 0.5 ms',
  },
  {
    layer: 'Layer 4 · Widgets & Actions',
    zIndex: '30',
    gpuProps: 'translationY, scale (tap feedback)',
    blurMethod: 'Solid translucent slate surface (#0F131C @ 78%)',
    frameBudget: '< 0.6 ms',
  },
];

export const ArchitecturePanel: React.FC<ArchitecturePanelProps> = ({
  onOpenKotlinFile,
}) => {
  const [selectedNode, setSelectedNode] = useState<ArchitectureNode>(PROJECT_TREE[0]);

  const mapNodeToKotlinId = (nodeId: string): string | null => {
    if (nodeId === 'node-root') return 'kt-root';
    if (nodeId === 'node-fsm') return 'kt-fsm';
    if (nodeId === 'node-subject') return 'kt-subject';
    if (nodeId === 'node-clock') return 'kt-depth';
    if (nodeId === 'node-auth') return 'kt-auth';
    if (nodeId === 'node-tilt') return 'kt-sensor';
    return null;
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-semibold text-white tracking-tight">
          120 FPS Android Architecture & System Permissions
        </h2>
        <p className="text-sm text-slate-400 mt-1 max-w-2xl">
          Unified root container strategy for Jetpack Compose: zero Compose relayouts during
          gestures, GPU-only RenderNode transforms, and OS-compliant security boundaries.
        </p>
      </div>

      {/* GitHub Actions APK Build Callout */}
      <div className="rounded-2xl bg-[#11151E] border border-emerald-500/25 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="text-xs font-semibold text-emerald-300">
            GitHub Actions APK Pipeline Ready
          </div>
          <p className="text-xs text-slate-300">
            Пуш в <span className="font-mono text-white">main</span> /{' '}
            <span className="font-mono text-white">master</span> (или ручной запуск Workflow
            Dispatch) автоматически собирает{' '}
            <span className="font-mono text-emerald-300">app-debug.apk</span> и{' '}
            <span className="font-mono text-slate-200">app-release-unsigned.apk</span> из проекта{' '}
            <span className="font-mono text-slate-200">/android</span>.
          </p>
        </div>
        <div className="text-[11px] font-mono text-slate-400 shrink-0">
          .github/workflows/build-apk.yml
        </div>
      </div>

      {/* 1. Render Pipeline & Layer Budget */}
      <section className="space-y-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-white">
          <Cpu className="w-4 h-4 text-amber-400" />
          <h3>01. 60–120 FPS Compositor & Layer Budget</h3>
        </div>

        <div className="rounded-2xl bg-[#11151E] border border-white/10 overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/8 text-[11px] font-medium text-slate-400">
                <th className="py-3 px-4">Layer</th>
                <th className="py-3 px-4">Animated GPU Properties</th>
                <th className="py-3 px-4">Glass / Depth Strategy</th>
                <th className="py-3 px-4 text-right">Frame Cost</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/6 text-xs">
              {LAYER_BUDGET.map((row) => (
                <tr key={row.layer} className="hover:bg-white/[0.02]">
                  <td className="py-3 px-4 font-medium text-white whitespace-nowrap">
                    {row.layer}
                  </td>
                  <td className="py-3 px-4 font-mono text-slate-300">
                    {row.gpuProps}
                  </td>
                  <td className="py-3 px-4 text-slate-400">{row.blurMethod}</td>
                  <td className="py-3 px-4 text-right font-mono text-amber-400 tabular-nums whitespace-nowrap">
                    {row.frameBudget}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 2. Android Project Tree */}
      <section className="space-y-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-white">
          <FolderTree className="w-4 h-4 text-amber-400" />
          <h3>02. Modular Android Project Structure</h3>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
          <div className="xl:col-span-7 rounded-2xl bg-[#11151E] border border-white/10 divide-y divide-white/6 overflow-hidden">
            {PROJECT_TREE.map((node) => {
              const active = selectedNode.id === node.id;
              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => setSelectedNode(node)}
                  className={`w-full text-left px-4 py-3 flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                    active ? 'bg-white/8' : 'hover:bg-white/[0.03]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-white font-mono truncate">
                      {node.name}
                    </div>
                    <div className="text-[11px] text-slate-500 font-mono truncate mt-0.5">
                      {node.path}
                    </div>
                  </div>
                  <span className="text-[11px] text-slate-400 shrink-0 whitespace-nowrap">
                    {active ? 'Selected' : 'Inspect'}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="xl:col-span-5 rounded-2xl bg-[#11151E] border border-white/10 p-4 flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
                <Layers className="w-3.5 h-3.5 text-amber-400" />
                <span className="font-mono">{selectedNode.gpuBudget}</span>
              </div>
              <h4 className="text-sm font-semibold text-white font-mono">
                {selectedNode.name}
              </h4>
              <p className="text-xs text-slate-300 leading-relaxed mt-2">
                {selectedNode.role}
              </p>
            </div>

            {mapNodeToKotlinId(selectedNode.id) && (
              <button
                type="button"
                onClick={() => {
                  const ktId = mapNodeToKotlinId(selectedNode.id);
                  if (ktId) onOpenKotlinFile(ktId);
                }}
                className="w-full py-2.5 px-4 rounded-xl bg-white/8 hover:bg-white/14 text-xs font-medium text-white transition-colors cursor-pointer"
              >
                Open Starter Code
              </button>
            )}
          </div>
        </div>
      </section>

      {/* 3. Android Permissions & Keyguard Compliance */}
      <section className="space-y-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-white">
          <ShieldCheck className="w-4 h-4 text-amber-400" />
          <h3>03. Android Permissions & Keyguard Safety</h3>
        </div>

        <div className="rounded-2xl bg-[#11151E] border border-white/10 divide-y divide-white/8">
          {ANDROID_PERMISSIONS.map((perm) => (
            <div key={perm.id} className="p-4 space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-sm font-semibold text-white">{perm.title}</h4>
                <span className="text-xs text-amber-300 font-medium">
                  {perm.criticality}
                </span>
              </div>
              <p className="font-mono text-[11px] text-slate-400 break-all">
                {perm.permission}
              </p>
              <p className="text-xs text-slate-300 leading-relaxed pt-1">
                {perm.purpose}
              </p>
              <p className="text-[11px] text-slate-400">
                Implementation: {perm.integrationNote}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
