import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  SkillDifficulty,
  SkillNode,
  SkillNodeType
} from '../data/skillTreeData';
import { ALL_300_SKILL_NODES } from '../data/challenges300';
import { localizeSkillNode } from '../data/challengesEn';
import { APP_LANG_CHANGED_EVENT, getAppLanguage, type SupportedLangCode } from '../utils/appLanguage';
import { VoiceRecorderWidget } from './VoiceRecorderWidget';
import { addMemoriesToArchive } from '../utils/memoryArchive';

interface LifeSkillTreeViewProps {
  initialOpenQuestId?: string | null;
  onClearInitialQuest?: () => void;
  onClaimReward?: (addXp: number, addTime: number) => void;
  onQuestCompleted?: (questNodeId: string) => void;
  onOpenInList?: (node: SkillNode) => void;
  onAddToSchedule?: (task: {
    dateKey: string;
    title: string;
    startTime: string;
    durationMin: number;
    questNodeId?: string;
  }) => void;
}

type NodeStatus = 'locked' | 'available' | 'completed';

interface VerificationState {
  checks: [boolean, boolean, boolean];
  proofNote: string;
  photos?: string[];
  videoUrl?: string;
  audioUrl?: string;
  screenshotUrl?: string;
}

const STORAGE_NODES_KEY = 'tc3_skill_tree_nodes_v8_epic';
const STORAGE_COMPLETED_KEY = 'tc3_skill_tree_completed_v4_web';

const DIFFICULTY_BADGE: Record<SkillDifficulty, { cls: string; xp: number; time: number }> = {
  Beginner: {
    cls: 'border-emerald-400/50 bg-emerald-500/15 text-emerald-300',
    xp: 60,
    time: 120
  },
  Intermediate: {
    cls: 'border-amber-400/55 bg-amber-500/15 text-amber-300',
    xp: 160,
    time: 320
  },
  Hardcore: {
    cls: 'border-rose-500/70 bg-rose-500/20 text-rose-300 shadow-[0_0_12px_rgba(244,63,94,0.35)]',
    xp: 450,
    time: 1000
  }
};

export function LifeSkillTreeView({
  initialOpenQuestId,
  onClearInitialQuest,
  onClaimReward,
  onQuestCompleted,
  onOpenInList,
  onAddToSchedule
}: LifeSkillTreeViewProps) {
  const [appLang, setAppLang] = useState<SupportedLangCode>(() => getAppLanguage());

  useEffect(() => {
    const onLangChange = (e: Event) => {
      const next = (e as CustomEvent<SupportedLangCode>).detail ?? getAppLanguage();
      setAppLang(next);
    };
    window.addEventListener(APP_LANG_CHANGED_EVENT, onLangChange);
    return () => window.removeEventListener(APP_LANG_CHANGED_EVENT, onLangChange);
  }, []);

  const [rawNodes, setNodes] = useState<SkillNode[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_NODES_KEY);
      if (!raw) return ALL_300_SKILL_NODES;
      const saved = JSON.parse(raw) as SkillNode[];
      const baseMap = new Map(ALL_300_SKILL_NODES.map((n) => [n.id, n]));
      // Keep base Ukrainian nodes pristine from ALL_300_SKILL_NODES; preserve any custom user nodes
      const customOnly = saved.filter((n) => !baseMap.has(n.id));
      return [...ALL_300_SKILL_NODES, ...customOnly];
    } catch {
      return ALL_300_SKILL_NODES;
    }
  });

  const nodes = useMemo(
    () => rawNodes.map((n) => localizeSkillNode(n, appLang)),
    [rawNodes, appLang]
  );

  const [completedIds, setCompletedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_COMPLETED_KEY);
      return raw ? (JSON.parse(raw) as string[]) : ['hub'];
    } catch {
      return ['hub'];
    }
  });

  // Viewport Pan & Zoom (with anchored 2-finger pinch-to-zoom & wheel zoom)
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(0.42);
  const panRef = useRef(pan);
  const zoomRef = useRef(zoom);
  panRef.current = pan;
  zoomRef.current = zoom;

  const isDraggingRef = useRef(false);
  const dragStartRef = useRef({ x: 0, y: 0, panX: 0, panY: 0 });
  const activePointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchStartRef = useRef<{
    dist: number;
    zoom: number;
    worldX: number;
    worldY: number;
  } | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);

  // Filters & Search
  const [search, setSearch] = useState('');
  const [branchFilter, setBranchFilter] = useState<string>('Усі');
  const [activeDirection, setActiveDirection] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<'all' | 'available' | 'completed'>('all');
  const [focusedNodeId, setFocusedNodeId] = useState<string | null>(null);

  // Quest Details Modal + 3-step verification + schedule picker
  const [selectedNode, setSelectedNode] = useState<SkillNode | null>(null);
  const [verifications, setVerifications] = useState<Record<string, VerificationState>>({});
  const [isSchedulePickerOpen, setIsSchedulePickerOpen] = useState(false);
  const [scheduleDate, setScheduleDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [scheduleTime, setScheduleTime] = useState('10:00');
  const [activeSubPicker, setActiveSubPicker] = useState<'date' | 'time' | null>(null);
  const [calMonthDate, setCalMonthDate] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });

  // Editor Modal (+ Add Node) & Import/Export toast
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('Кулінарія');
  const [newDescription, setNewDescription] = useState('');
  const [newParentId, setNewParentId] = useState('hub');
  const [newType, setNewType] = useState<SkillNodeType>('normal');
  const [newDifficulty, setNewDifficulty] = useState<SkillDifficulty>('Beginner');
  const [newIcon, setNewIcon] = useState('🎯');
  const [newX, setNewX] = useState(0);
  const [newY, setNewY] = useState(-180);
  const [openDropdown, setOpenDropdown] = useState<
    'parent' | 'category' | 'type' | 'difficulty' | null
  >(null);
  const [toast, setToast] = useState<string | null>(null);
  const importInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_NODES_KEY, JSON.stringify(rawNodes));
    } catch {
      // ignore
    }
  }, [rawNodes]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_COMPLETED_KEY, JSON.stringify(completedIds));
    } catch {
      // ignore
    }
  }, [completedIds]);

  useEffect(() => {
    if (!initialOpenQuestId) return;
    const found = nodes.find((n) => n.id === initialOpenQuestId);
    if (found) {
      setZoom(0.95);
      setPan({ x: -found.x * 0.95, y: -found.y * 0.95 });
      setFocusedNodeId(found.id);
      setSelectedNode(found);
      onClearInitialQuest?.();
    }
  }, [initialOpenQuestId, nodes, onClearInitialQuest]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2400);
  };

  const completedSet = useMemo(() => new Set(completedIds), [completedIds]);

  // Bidirectional adjacency map so player can move in any direction across connected quests
  const adjacency = useMemo(() => {
    const map = new Map<string, Set<string>>();
    const link = (a: string, b: string) => {
      if (!map.has(a)) map.set(a, new Set());
      if (!map.has(b)) map.set(b, new Set());
      map.get(a)!.add(b);
      map.get(b)!.add(a);
    };
    for (const node of nodes) {
      for (const pid of node.parentIds) {
        link(node.id, pid);
      }
    }
    return map;
  }, [nodes]);

  const getNodeStatus = (node: SkillNode): NodeStatus => {
    if (completedSet.has(node.id)) return 'completed';
    const neighbors = adjacency.get(node.id);
    if (!neighbors || neighbors.size === 0) return 'available';
    for (const nid of neighbors) {
      if (completedSet.has(nid)) return 'available';
    }
    return 'locked';
  };

  const branches = useMemo(() => {
    const cats = Array.from(new Set(nodes.map((n) => n.category).filter((c) => c !== 'Старт')));
    return ['Усі', ...cats];
  }, [nodes]);

  const searchMatches = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return [];
    return nodes
      .filter((n) =>
        `${n.title} ${n.category} ${n.tags.join(' ')}`.toLowerCase().includes(q)
      )
      .slice(0, 5);
  }, [nodes, search]);

  const centerOnNode = (node: SkillNode) => {
    if (node.id !== 'hub' && node.category !== 'Старт') {
      setActiveDirection(node.category);
    }
    setZoom(0.95);
    setPan({ x: -node.x * 0.95, y: -node.y * 0.95 });
    setFocusedNodeId(node.id);
    setSearch('');
  };

  // Pointer Pan & Anchored 2-Finger Pinch-to-Zoom handlers
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activePointersRef.current.size === 2) {
      const pts = Array.from(activePointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const rect = viewportRef.current?.getBoundingClientRect();
      const midX = (pts[0].x + pts[1].x) / 2;
      const midY = (pts[0].y + pts[1].y) / 2;
      const dx = rect ? midX - (rect.left + rect.width / 2) : 0;
      const dy = rect ? midY - (rect.top + rect.height / 2) : 0;
      const curZoom = zoomRef.current;
      const curPan = panRef.current;
      pinchStartRef.current = {
        dist: Math.max(dist, 1),
        zoom: curZoom,
        worldX: (dx - curPan.x) / curZoom,
        worldY: (dy - curPan.y) / curZoom
      };
      isDraggingRef.current = false;
    } else if (activePointersRef.current.size === 1) {
      isDraggingRef.current = true;
      dragStartRef.current = {
        x: e.clientX,
        y: e.clientY,
        panX: panRef.current.x,
        panY: panRef.current.y
      };
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!activePointersRef.current.has(e.pointerId)) return;
    activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activePointersRef.current.size === 2 && pinchStartRef.current) {
      const pts = Array.from(activePointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const rect = viewportRef.current?.getBoundingClientRect();
      const midX = (pts[0].x + pts[1].x) / 2;
      const midY = (pts[0].y + pts[1].y) / 2;
      const dx = rect ? midX - (rect.left + rect.width / 2) : 0;
      const dy = rect ? midY - (rect.top + rect.height / 2) : 0;
      const nextZoom = Math.min(
        1.6,
        Math.max(0.05, Number((pinchStartRef.current.zoom * (dist / pinchStartRef.current.dist)).toFixed(4)))
      );
      const nextPan = {
        x: dx - pinchStartRef.current.worldX * nextZoom,
        y: dy - pinchStartRef.current.worldY * nextZoom
      };
      zoomRef.current = nextZoom;
      panRef.current = nextPan;
      setZoom(nextZoom);
      setPan(nextPan);
      return;
    }

    if (!isDraggingRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    const nextPan = { x: dragStartRef.current.panX + dx, y: dragStartRef.current.panY + dy };
    panRef.current = nextPan;
    setPan(nextPan);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    activePointersRef.current.delete(e.pointerId);
    if (activePointersRef.current.size < 2) {
      pinchStartRef.current = null;
    }
    if (activePointersRef.current.size === 1) {
      const remaining = Array.from(activePointersRef.current.values())[0];
      isDraggingRef.current = true;
      dragStartRef.current = {
        x: remaining.x,
        y: remaining.y,
        panX: panRef.current.x,
        panY: panRef.current.y
      };
    } else {
      isDraggingRef.current = false;
    }
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.12 : 0.89;
    const curZoom = zoomRef.current;
    const curPan = panRef.current;
    const nextZoom = Math.min(1.6, Math.max(0.05, Number((curZoom * factor).toFixed(4))));
    const rect = viewportRef.current?.getBoundingClientRect();
    const dx = rect ? e.clientX - (rect.left + rect.width / 2) : 0;
    const dy = rect ? e.clientY - (rect.top + rect.height / 2) : 0;
    const worldX = (dx - curPan.x) / curZoom;
    const worldY = (dy - curPan.y) / curZoom;
    const nextPan = {
      x: dx - worldX * nextZoom,
      y: dy - worldY * nextZoom
    };
    zoomRef.current = nextZoom;
    panRef.current = nextPan;
    setZoom(nextZoom);
    setPan(nextPan);
  };

  // 3-Step Verification helpers
  const getVerification = (nodeId: string): VerificationState =>
    verifications[nodeId] ?? { checks: [false, false, false], proofNote: '' };

  const toggleVerificationStep = (nodeId: string, stepIdx: 0 | 1 | 2) => {
    setVerifications((prev) => {
      const cur = prev[nodeId] ?? { checks: [false, false, false], proofNote: '' };
      const nextChecks: [boolean, boolean, boolean] = [...cur.checks] as [
        boolean,
        boolean,
        boolean
      ];
      nextChecks[stepIdx] = !nextChecks[stepIdx];
      return { ...prev, [nodeId]: { ...cur, checks: nextChecks } };
    });
  };

  const handleCompleteMission = (node: SkillNode) => {
    const v = getVerification(node.id);
    const all3Checked = v.checks[0] && v.checks[1] && v.checks[2];
    const hasProof = v.proofNote.trim().length >= 5;
    if (!all3Checked || !hasProof) return;

    if (!completedSet.has(node.id)) {
      setCompletedIds((prev) => [...prev, node.id]);
      const reward = DIFFICULTY_BADGE[node.difficulty];
      onClaimReward?.(reward.xp, reward.time);
      onQuestCompleted?.(node.id);

      // Save all attached quest proofs into the Life History Family Album
      const mems: Parameters<typeof addMemoriesToArchive>[0] = [];
      (v.photos ?? []).forEach((url) =>
        mems.push({
          source: 'challenge',
          sourceTitle: `${node.icon} ${node.title}`,
          category: node.category,
          reflection: v.proofNote.trim(),
          mediaType: 'photo',
          mediaUrl: url
        })
      );
      if (v.videoUrl) {
        mems.push({
          source: 'challenge',
          sourceTitle: `${node.icon} ${node.title}`,
          category: node.category,
          reflection: v.proofNote.trim(),
          mediaType: 'video',
          mediaUrl: v.videoUrl
        });
      }
      if (v.audioUrl) {
        mems.push({
          source: 'challenge',
          sourceTitle: `${node.icon} ${node.title}`,
          category: node.category,
          reflection: v.proofNote.trim(),
          mediaType: 'audio',
          mediaUrl: v.audioUrl
        });
      }
      if (v.screenshotUrl) {
        mems.push({
          source: 'challenge',
          sourceTitle: `${node.icon} ${node.title}`,
          category: node.category,
          reflection: v.proofNote.trim(),
          mediaType: 'screenshot',
          mediaUrl: v.screenshotUrl
        });
      }
      addMemoriesToArchive(mems);

      showToast(`✨ Місію «${node.title}» виконано! (+${reward.xp} XP)`);
    }
    setSelectedNode(null);
  };

  // Add Node in Editor
  const handleAddNode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newDescription.trim()) return;
    const id = `custom_${Date.now()}`;
    const created: SkillNode = {
      id,
      x: Number(newX) || 0,
      y: Number(newY) || -180,
      parentIds: [newParentId],
      category: newCategory,
      title: newTitle.trim(),
      description: newDescription.trim(),
      type: newType,
      difficulty: newDifficulty,
      icon: newIcon.trim() || '🎯',
      tags: ['#власний'],
      verificationSteps: [
        'Підготувати все необхідне та розпочати',
        'Виконати основний критерій квесту',
        'Зафіксувати результат та власні враження'
      ]
    };
    setNodes((prev) => [...prev, created]);
    setIsEditorOpen(false);
    setNewTitle('');
    setNewDescription('');
    centerOnNode(created);
    showToast(`🌳 Вузол «${created.title}» додано на мапу!`);
  };

  // Export / Import JSON
  const handleExportJson = () => {
    const payload = JSON.stringify({ nodes, completedIds }, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'life-skill-tree.json';
    a.click();
    URL.revokeObjectURL(url);
    showToast('📤 Мапу експортовано в JSON');
  };

  const handleImportJson = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (Array.isArray(parsed.nodes)) {
          setNodes(parsed.nodes);
          if (Array.isArray(parsed.completedIds)) setCompletedIds(parsed.completedIds);
          showToast('📥 Мапу успішно імпортовано!');
        }
      } catch {
        showToast('⚠️ Помилка формату JSON');
      }
    };
    reader.readAsText(file);
  };

  // Edges computation
  const edges = useMemo(() => {
    const map = new Map(nodes.map((n) => [n.id, n]));
    const list: { from: SkillNode; to: SkillNode; state: NodeStatus }[] = [];
    for (const node of nodes) {
      const toStatus = getNodeStatus(node);
      for (const pid of node.parentIds) {
        const parent = map.get(pid);
        if (!parent) continue;
        const fromDone = completedSet.has(parent.id);
        const state: NodeStatus =
          fromDone && toStatus === 'completed'
            ? 'completed'
            : fromDone || toStatus === 'completed'
              ? 'available'
              : 'locked';
        list.push({ from: parent, to: node, state });
      }
    }
    return list;
  }, [nodes, completedSet]);

  const completedCount = completedIds.filter((id) => id !== 'hub').length;
  const totalCount = Math.max(1, nodes.length - 1);

  // Progressive Ring & Active Direction Optimization (60fps on mobile):
  // - Start: Hub + 1st ring (30 starting directions) + completed/available nodes
  // - When a direction is chosen: Main branch + up to 5 nearby side branches (early tiers) + 6 bridge transitions
  const effectiveDirection = branchFilter !== 'Усі' ? branchFilter : activeDirection;

  const activeNodeIdSet = useMemo(() => {
    const allowed = new Set<string>(['hub']);
    if (focusedNodeId) allowed.add(focusedNodeId);

    // 1. Always show Ring 1 (direct children of hub) + completed + available nodes
    for (const n of nodes) {
      if (n.parentIds.includes('hub') || completedSet.has(n.id)) {
        allowed.add(n.id);
      } else {
        const neighbors = adjacency.get(n.id);
        if (neighbors) {
          for (const nid of neighbors) {
            if (completedSet.has(nid)) {
              allowed.add(n.id);
              break;
            }
          }
        }
      }
    }

    // 2. If a direction is selected, reveal its main branch + 5 neighboring side branches + 6 bridge quests
    if (effectiveDirection) {
      const catList = branches.filter((b) => b !== 'Усі');
      const idx = catList.indexOf(effectiveDirection);
      const sideCats = new Set<string>();
      if (idx !== -1 && catList.length > 1) {
        const offsets = [-2, -1, 1, 2, 3];
        for (const off of offsets) {
          const ni = (idx + off + catList.length) % catList.length;
          if (catList[ni] !== effectiveDirection) sideCats.add(catList[ni]);
        }
      }

      const sideCounts = new Map<string, number>();
      let bridgeCount = 0;

      for (const n of nodes) {
        const isBridge = n.id.startsWith('bridge_') || n.parentIds.length > 1;
        if (n.category === effectiveDirection) {
          if (isBridge) {
            if (bridgeCount < 6) {
              allowed.add(n.id);
              bridgeCount++;
            }
          } else {
            allowed.add(n.id);
          }
        } else if (sideCats.has(n.category) && !isBridge) {
          const c = sideCounts.get(n.category) ?? 0;
          if (c < 4) {
            allowed.add(n.id);
            sideCounts.set(n.category, c + 1);
          }
        }
      }
    }

    return allowed;
  }, [nodes, completedSet, adjacency, effectiveDirection, branches, focusedNodeId]);

  return (
    <div className="relative -mt-3.5 flex flex-col">
      {/* Top Bar: clean transparent container (no old backdrop blur strip) */}
      <div className="relative z-20 ml-[calc(50%-50vw)] w-screen bg-transparent pb-2.5 pt-0.5">
        <div className="mx-auto max-w-[430px] space-y-2 px-5">
        <div className="flex items-center gap-1.5">
          <div className="relative flex-1">
            <div className="tc-card flex items-center gap-2 !rounded-full px-3.5 py-2 focus-within:!border-purple-400/65">
              <span className="text-xs text-white/45">🔍</span>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Знайти квест на мапі..."
                className="w-full bg-transparent text-[0.78rem] text-white placeholder:text-white/35 focus:outline-none"
              />
            </div>

            {searchMatches.length > 0 && (
              <div className="absolute left-0 right-0 top-11 z-40 overflow-hidden rounded-2xl border border-purple-400/40 bg-[#120824]/95 shadow-2xl backdrop-blur-xl">
                {searchMatches.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => centerOnNode(m)}
                    className="flex w-full cursor-pointer items-center justify-between border-b border-white/8 px-3 py-2 text-left text-[0.76rem] last:border-b-0 hover:bg-purple-500/20"
                  >
                    <span className="font-bold text-white">
                      {m.icon} {m.title}
                    </span>
                    <span className="text-[0.65rem] text-purple-300">{m.category}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Branch + Status Filters */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {branches.map((b) => (
            <button
              key={b}
              type="button"
              onClick={() => {
                setBranchFilter(b);
                setActiveDirection(b === 'Усі' ? null : b);
              }}
              className={`tc-card shrink-0 whitespace-nowrap cursor-pointer !rounded-full px-2.5 py-1 text-[0.68rem] font-bold transition-all ${
                (branchFilter === b || (branchFilter === 'Усі' && activeDirection === b))
                  ? '!border-purple-300/70 !bg-purple-600/40 text-white'
                  : 'text-white/70 hover:text-white'
              }`}
            >
              {b}
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1">
            {(
              [
                { id: 'all', label: 'Усі' },
                { id: 'available', label: 'Доступні' },
                { id: 'completed', label: 'Мій маршрут' }
              ] as const
            ).map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setStatusFilter(s.id)}
                className={`tc-card cursor-pointer !rounded-full px-2.5 py-1 text-[0.66rem] font-bold transition-all ${
                  statusFilter === s.id
                    ? '!border-amber-400/65 !bg-amber-500/20 text-amber-200'
                    : 'text-white/70 hover:text-white'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          <div className="tc-card shrink-0 !rounded-full !border-amber-400/35 px-2.5 py-1 font-mono text-[0.66rem] font-bold text-amber-300">
            ⭐ Пройдено: {completedCount}/{totalCount}
          </div>
        </div>
      </div>
      </div>

      {/* Interactive Pan/Zoom RPG Canvas (True full-screen fixed layer, zero scroll, zero clipping) */}
      <div
        ref={viewportRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onWheel={handleWheel}
        className="fixed inset-x-0 bottom-[78px] top-[186px] z-0 mx-auto max-w-[412px] touch-none select-none overflow-hidden bg-transparent"
      >
        {/* Zoom Controls (Bottom Right) */}
        <div className="tc-card absolute bottom-3 right-3 z-20 flex items-center gap-1 !rounded-full p-1">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.05, Number((z * 0.72).toFixed(3))))}
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-sm font-black text-white/80 hover:bg-white/10"
          >
            −
          </button>
          <button
            type="button"
            onClick={() => {
              setPan({ x: 0, y: 0 });
              setZoom(0.42);
            }}
            className="cursor-pointer px-1.5 font-mono text-[0.66rem] font-bold text-purple-200 hover:text-white"
          >
            ⌖
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(1.6, Number((z * 1.28).toFixed(3))))}
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-sm font-black text-white/80 hover:bg-white/10"
          >
            +
          </button>
        </div>

        {/* Active Direction Pill (Bottom Left) */}
        <div className="tc-card absolute bottom-3 left-3 z-20 flex items-center gap-1.5 !rounded-full px-3 py-2 text-[0.68rem] font-bold text-purple-100">
          <span>🧭</span>
          {effectiveDirection ? (
            <>
              <span className="max-w-[170px] truncate">{effectiveDirection}</span>
              <button
                type="button"
                onClick={() => {
                  setActiveDirection(null);
                  setBranchFilter('Усі');
                  setPan({ x: 0, y: 0 });
                  setZoom(0.42);
                }}
                className="ml-1 flex h-4 w-4 cursor-pointer items-center justify-center rounded-full bg-white/15 text-[0.62rem] text-white hover:bg-rose-500/50"
                title="Повернутись до стартового кола"
              >
                ✕
              </button>
            </>
          ) : (
            <span className="text-white/70">Обери напрямок на колі</span>
          )}
        </div>

        {/* Transformed World Container (Origin at center of canvas) */}
        <div
          className="absolute left-1/2 top-1/2"
          style={{
            transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
            transformOrigin: '0 0',
            willChange: 'transform'
          }}
        >
          {/* SVG Edges (viewport-culled for 60fps mobile performance) */}
          <svg
            width="16000"
            height="16000"
            viewBox="-8000 -8000 16000 16000"
            className="pointer-events-none absolute -left-[8000px] -top-[8000px] overflow-visible"
          >
            {edges
              .filter(({ from, to, state }) => {
                if (!activeNodeIdSet.has(from.id) || !activeNodeIdSet.has(to.id)) return false;
                if (zoom < 0.22 && state === 'locked') return false;
                const vw = (viewportRef.current?.clientWidth || 440) / 2;
                const vh = (viewportRef.current?.clientHeight || 680) / 2;
                const margin = 220 / Math.max(zoom, 0.15);
                const minX = (-pan.x - vw) / zoom - margin;
                const maxX = (-pan.x + vw) / zoom + margin;
                const minY = (-pan.y - vh) / zoom - margin;
                const maxY = (-pan.y + vh) / zoom + margin;
                const fromIn = from.x >= minX && from.x <= maxX && from.y >= minY && from.y <= maxY;
                const toIn = to.x >= minX && to.x <= maxX && to.y >= minY && to.y <= maxY;
                return fromIn || toIn;
              })
              .map(({ from, to, state }) => {
              const dimmed =
                branchFilter !== 'Усі' &&
                to.category !== branchFilter &&
                from.category !== branchFilter;
              const stroke =
                state === 'completed'
                  ? '#f59e0b'
                  : state === 'available'
                    ? '#a855f7'
                    : 'rgba(255,255,255,0.14)';
              return (
                <line
                  key={`${from.id}-${to.id}`}
                  x1={from.x}
                  y1={from.y}
                  x2={to.x}
                  y2={to.y}
                  stroke={stroke}
                  strokeWidth={state === 'completed' ? 4 : state === 'available' ? 2.5 : 1.8}
                  strokeDasharray={state === 'locked' ? '5 5' : undefined}
                  opacity={dimmed ? 0.15 : 1}
                />
              );
            })}
          </svg>

          {/* RPG Nodes (progressive ring + viewport-culled for 60fps mobile performance) */}
          {nodes
            .filter((node) => {
              if (!activeNodeIdSet.has(node.id)) return false;
              if (node.id === 'hub' || node.id === focusedNodeId) return true;
              const vw = (viewportRef.current?.clientWidth || 440) / 2;
              const vh = (viewportRef.current?.clientHeight || 680) / 2;
              const margin = 220 / Math.max(zoom, 0.15);
              const minX = (-pan.x - vw) / zoom - margin;
              const maxX = (-pan.x + vw) / zoom + margin;
              const minY = (-pan.y - vh) / zoom - margin;
              const maxY = (-pan.y + vh) / zoom + margin;
              return node.x >= minX && node.x <= maxX && node.y >= minY && node.y <= maxY;
            })
            .map((node) => {
            const status = getNodeStatus(node);
            const isDimmedByBranch =
              branchFilter !== 'Усі' && node.category !== branchFilter && node.id !== 'hub';
            const isDimmedByStatus =
              (statusFilter === 'available' && status !== 'available') ||
              (statusFilter === 'completed' && status !== 'completed');
            const dimmed = isDimmedByBranch || isDimmedByStatus;
            const isFocused = focusedNodeId === node.id;
            const isHardcore = node.difficulty === 'Hardcore' || node.type === 'boss';

            const isHub = node.id === 'hub';
            if (isHub) {
              return (
                <div
                  key={node.id}
                  style={{ left: node.x, top: node.y, transform: 'translate(-50%, -50%)' }}
                  className="pointer-events-none absolute z-10 flex h-28 w-28 items-center justify-center overflow-hidden rounded-full border-2 border-purple-400/70 bg-[#0c071a] shadow-[0_0_32px_rgba(139,92,246,0.75)]"
                >
                  <img
                    src="./logo.png"
                    alt="TIME CAPITAL"
                    className="h-full w-full object-cover"
                  />
                </div>
              );
            }
            const sizeCls = isHub
              ? 'h-[360px] w-[360px]'
              : node.type === 'boss'
                ? 'h-20 w-20'
                : node.type === 'milestone'
                  ? 'h-[68px] w-[68px]'
                  : 'h-16 w-16';

            const shapeCls = isHub
              ? 'rounded-full'
              : node.type === 'milestone'
                ? 'rotate-45 rounded-xl'
                : node.type === 'boss'
                  ? 'rounded-2xl'
                  : 'rounded-full';

            const stateCls = isHub
              ? 'border-purple-300/80 bg-[#120922] text-amber-300 shadow-[0_0_34px_rgba(168,85,247,0.7),inset_0_0_18px_rgba(168,85,247,0.4)]'
              : status === 'completed'
                ? 'border-amber-300 bg-gradient-to-b from-amber-400 to-orange-600 text-white shadow-[0_0_24px_rgba(245,158,11,0.75)]'
                : status === 'available'
                  ? isHardcore
                    ? 'border-rose-400 bg-rose-950/90 text-white shadow-[0_0_22px_rgba(244,63,94,0.75)] animate-pulse'
                    : 'border-purple-300 bg-purple-950/90 text-white shadow-[0_0_20px_rgba(168,85,247,0.65)]'
                  : 'border-white/15 bg-[#120b22]/90 text-white/35';

            return (
              <div
                key={node.id}
                style={{
                  left: node.x,
                  top: node.y,
                  transform: 'translate(-50%, -50%)',
                  opacity: dimmed ? 0.2 : 1
                }}
                className="absolute flex flex-col items-center"
              >
                <button
                  type="button"
                  onClick={() => {
                    if (
                      node.id !== 'hub' &&
                      node.parentIds.includes('hub') &&
                      effectiveDirection !== node.category
                    ) {
                      setActiveDirection(node.category);
                      setFocusedNodeId(node.id);
                      showToast(`🧭 Відкрито напрямок: ${node.category}`);
                      return;
                    }
                    if (node.id !== 'hub' && onOpenInList) {
                      onOpenInList(node);
                      return;
                    }
                    setSelectedNode(node);
                    setFocusedNodeId(node.id);
                  }}
                  className={`relative flex cursor-pointer items-center justify-center border-2 transition-transform hover:scale-110 ${sizeCls} ${shapeCls} ${stateCls} ${
                    isFocused ? 'ring-4 ring-amber-300/60' : ''
                  }`}
                >
                  <span
                    className={`${node.type === 'milestone' && !isHub ? '-rotate-45' : ''} ${
                      isHub
                        ? 'text-[8rem] leading-none drop-shadow-[0_0_32px_rgba(251,191,36,1)]'
                        : node.type === 'boss'
                          ? 'text-3xl'
                          : 'text-2xl'
                    }`}
                  >
                    {status === 'locked' ? '🔒' : node.icon}
                  </span>
                </button>
                {zoom >= 0.25 && (
                  <span
                    className={`mt-2 max-w-[155px] whitespace-normal break-words rounded-xl bg-black/80 px-2.5 py-1 text-center text-[0.76rem] font-bold leading-tight ${
                      status === 'completed'
                        ? 'text-amber-300'
                        : isHardcore && status === 'available'
                          ? 'text-rose-300'
                          : 'text-white/85'
                    }`}
                  >
                    {node.title}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="rounded-2xl border border-amber-400/45 bg-amber-500/15 px-3.5 py-2 text-center text-[0.76rem] font-bold text-amber-200"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Quest Details & 3-Step Verification Modal */}
      <AnimatePresence>
        {selectedNode && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[95] mx-auto flex max-w-[430px] items-end justify-center bg-black/75 p-4 backdrop-blur-md sm:items-center"
          >
            {(() => {
              const status = getNodeStatus(selectedNode);
              const v = getVerification(selectedNode.id);
              const checksDone = v.checks.filter(Boolean).length;
              const canConfirm = checksDone === 3 && v.proofNote.trim().length >= 5;
              const diff = DIFFICULTY_BADGE[selectedNode.difficulty];

              return (
                <motion.div
                  initial={{ y: 24, scale: 0.96 }}
                  animate={{ y: 0, scale: 1 }}
                  exit={{ y: 24, scale: 0.96 }}
                  className="tc-card max-h-[85vh] w-full space-y-3.5 overflow-y-auto border-purple-400/40 bg-[#100622]/95 p-5 shadow-2xl"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-black/45 text-2xl">
                        {selectedNode.icon}
                      </span>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-[0.65rem] font-extrabold uppercase tracking-wider text-purple-300">
                            {selectedNode.category}
                          </span>
                          <span
                            className={`rounded-full border px-2 py-0.5 text-[0.62rem] font-extrabold ${diff.cls}`}
                          >
                            {selectedNode.difficulty}
                          </span>
                        </div>
                        <h3 className="mt-0.5 text-[1rem] font-extrabold text-white">
                          {selectedNode.title}
                        </h3>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedNode(null)}
                      className="cursor-pointer text-white/50 hover:text-white"
                    >
                      ✕
                    </button>
                  </div>

                  <p className="text-[0.8rem] leading-relaxed text-white/75">
                    {selectedNode.description}
                  </p>

                  {/* Add Quest to Schedule */}
                  <div className="space-y-2">
                    <button
                      type="button"
                      onClick={() => setIsSchedulePickerOpen((v) => !v)}
                      className="flex w-full cursor-pointer items-center justify-between rounded-2xl border border-purple-400/35 bg-purple-500/12 px-3.5 py-2 text-[0.76rem] font-extrabold text-purple-200 transition-colors hover:bg-purple-500/20"
                    >
                      <span>📅 Додати завдання у свій розклад</span>
                      <span className="text-[0.65rem]">{isSchedulePickerOpen ? '▲' : '▼'}</span>
                    </button>

                    {isSchedulePickerOpen && (
                      <div className="space-y-2.5 rounded-2xl border border-white/10 bg-black/45 p-3">
                        <div className="grid grid-cols-2 gap-2">
                          <div className="space-y-1">
                            <span className="block text-[0.64rem] font-bold text-white/55">
                              Дата
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                setActiveSubPicker((p) => (p === 'date' ? null : 'date'))
                              }
                              className={`flex w-full cursor-pointer items-center justify-between rounded-xl border px-2.5 py-2 font-mono text-[0.76rem] font-bold transition-colors ${
                                activeSubPicker === 'date'
                                  ? 'border-purple-400/75 bg-purple-600/20 text-white shadow-[0_0_12px_rgba(168,85,247,0.35)]'
                                  : 'border-white/12 bg-black/55 text-white hover:border-purple-400/45'
                              }`}
                            >
                              <span>
                                {scheduleDate.split('-').reverse().join('.')}
                              </span>
                              <span className="text-purple-300">📅</span>
                            </button>
                          </div>

                          <div className="space-y-1">
                            <span className="block text-[0.64rem] font-bold text-white/55">
                              Час початку
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                setActiveSubPicker((p) => (p === 'time' ? null : 'time'))
                              }
                              className={`flex w-full cursor-pointer items-center justify-between rounded-xl border px-2.5 py-2 font-mono text-[0.76rem] font-bold transition-colors ${
                                activeSubPicker === 'time'
                                  ? 'border-purple-400/75 bg-purple-600/20 text-white shadow-[0_0_12px_rgba(168,85,247,0.35)]'
                                  : 'border-white/12 bg-black/55 text-white hover:border-purple-400/45'
                              }`}
                            >
                              <span>{scheduleTime}</span>
                              <span className="text-purple-300">🕒</span>
                            </button>
                          </div>
                        </div>

                        {/* Custom Purple Liquid Glass Calendar Picker */}
                        {activeSubPicker === 'date' &&
                          (() => {
                            const y = calMonthDate.getFullYear();
                            const m = calMonthDate.getMonth();
                            const monthsUk = [
                              'Січень',
                              'Лютий',
                              'Березень',
                              'Квітень',
                              'Травень',
                              'Червень',
                              'Липень',
                              'Серпень',
                              'Вересень',
                              'Жовтень',
                              'Листопад',
                              'Грудень'
                            ];
                            const firstOffset = (new Date(y, m, 1).getDay() + 6) % 7;
                            const totalDays = new Date(y, m + 1, 0).getDate();
                            const cells: Array<number | null> = [
                              ...Array(firstOffset).fill(null),
                              ...Array.from({ length: totalDays }, (_, i) => i + 1)
                            ];
                            return (
                              <div className="rounded-2xl border border-purple-400/40 bg-[#120726]/95 p-3 shadow-[0_12px_32px_rgba(0,0,0,0.6)] backdrop-blur-xl">
                                <div className="mb-2 flex items-center justify-between">
                                  <button
                                    type="button"
                                    onClick={() => setCalMonthDate(new Date(y, m - 1, 1))}
                                    className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-white/[0.05] text-xs text-white/80 hover:border-purple-400/50"
                                  >
                                    ‹
                                  </button>
                                  <span className="text-[0.76rem] font-extrabold text-white">
                                    {monthsUk[m]} {y}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => setCalMonthDate(new Date(y, m + 1, 1))}
                                    className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-white/[0.05] text-xs text-white/80 hover:border-purple-400/50"
                                  >
                                    ›
                                  </button>
                                </div>
                                <div className="grid grid-cols-7 gap-1 text-center">
                                  {['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Нд'].map((wd) => (
                                    <span
                                      key={wd}
                                      className="pb-1 text-[0.6rem] font-bold text-white/45"
                                    >
                                      {wd}
                                    </span>
                                  ))}
                                  {cells.map((day, i) => {
                                    if (!day) return <span key={`e-${i}`} />;
                                    const iso = `${y}-${String(m + 1).padStart(2, '0')}-${String(
                                      day
                                    ).padStart(2, '0')}`;
                                    const isSel = iso === scheduleDate;
                                    return (
                                      <button
                                        key={iso}
                                        type="button"
                                        onClick={() => {
                                          setScheduleDate(iso);
                                          setActiveSubPicker(null);
                                        }}
                                        className={`mx-auto flex h-7 w-7 cursor-pointer items-center justify-center rounded-full font-mono text-[0.7rem] font-bold transition-all ${
                                          isSel
                                            ? 'bg-gradient-to-b from-[#9d6bff] to-[#6d28d9] text-white shadow-[0_0_14px_rgba(139,92,246,0.75)]'
                                            : 'text-white/75 hover:bg-purple-500/25 hover:text-white'
                                        }`}
                                      >
                                        {day}
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            );
                          })()}

                        {/* Custom Purple Liquid Glass 2-Column Time Picker */}
                        {activeSubPicker === 'time' &&
                          (() => {
                            const [curH, curM] = scheduleTime.split(':');
                            const hours = Array.from({ length: 24 }, (_, i) =>
                              String(i).padStart(2, '0')
                            );
                            const mins = Array.from({ length: 12 }, (_, i) =>
                              String(i * 5).padStart(2, '0')
                            );
                            return (
                              <div className="grid grid-cols-2 gap-2 rounded-2xl border border-purple-400/40 bg-[#120726]/95 p-2.5 shadow-[0_12px_32px_rgba(0,0,0,0.6)] backdrop-blur-xl">
                                <div>
                                  <p className="mb-1 text-center text-[0.6rem] font-extrabold uppercase tracking-wider text-purple-300/80">
                                    Години
                                  </p>
                                  <div className="max-h-36 space-y-1 overflow-y-auto pr-1 [scrollbar-width:none]">
                                    {hours.map((h) => {
                                      const active = h === curH;
                                      return (
                                        <button
                                          key={h}
                                          type="button"
                                          onClick={() => setScheduleTime(`${h}:${curM}`)}
                                          className={`w-full cursor-pointer rounded-xl py-1.5 font-mono text-[0.76rem] font-bold transition-all ${
                                            active
                                              ? 'bg-gradient-to-r from-[#8b5cf6] to-[#6d28d9] text-white shadow-[0_0_12px_rgba(139,92,246,0.55)]'
                                              : 'text-white/65 hover:bg-white/[0.06] hover:text-white'
                                          }`}
                                        >
                                          {h}
                                        </button>
                                      );
                                    })}
                                  </div>
                                </div>
                                <div>
                                  <p className="mb-1 text-center text-[0.6rem] font-extrabold uppercase tracking-wider text-purple-300/80">
                                    Хвилини
                                  </p>
                                  <div className="max-h-36 space-y-1 overflow-y-auto pr-1 [scrollbar-width:none]">
                                    {mins.map((m) => {
                                      const active = m === curM;
                                      return (
                                        <button
                                          key={m}
                                          type="button"
                                          onClick={() => {
                                            setScheduleTime(`${curH}:${m}`);
                                            setActiveSubPicker(null);
                                          }}
                                          className={`w-full cursor-pointer rounded-xl py-1.5 font-mono text-[0.76rem] font-bold transition-all ${
                                            active
                                              ? 'bg-gradient-to-r from-[#8b5cf6] to-[#6d28d9] text-white shadow-[0_0_12px_rgba(139,92,246,0.55)]'
                                              : 'text-white/65 hover:bg-white/[0.06] hover:text-white'
                                          }`}
                                        >
                                          {m}
                                        </button>
                                      );
                                    })}
                                  </div>
                                </div>
                              </div>
                            );
                          })()}

                        {(() => {
                          const now = new Date();
                          const todayIso = `${now.getFullYear()}-${String(
                            now.getMonth() + 1
                          ).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
                          const [sh, sm] = scheduleTime.split(':').map(Number);
                          const chosenMin = (sh || 0) * 60 + (sm || 0);
                          const nowMin = now.getHours() * 60 + now.getMinutes();
                          const isPastDate = scheduleDate < todayIso;
                          const isPastTimeToday = scheduleDate === todayIso && chosenMin < nowMin;
                          const isInvalidTime = isPastDate || isPastTimeToday;
                          const nowLabel = `${String(now.getHours()).padStart(2, '0')}:${String(
                            now.getMinutes()
                          ).padStart(2, '0')}`;

                          const tomorrow = new Date(now);
                          tomorrow.setDate(now.getDate() + 1);
                          const tomorrowIso = `${tomorrow.getFullYear()}-${String(
                            tomorrow.getMonth() + 1
                          ).padStart(2, '0')}-${String(tomorrow.getDate()).padStart(2, '0')}`;

                          return (
                            <>
                              {isInvalidTime && (
                                <div className="space-y-2 rounded-xl border border-amber-400/45 bg-amber-500/12 p-2.5 text-[0.72rem] leading-snug text-amber-200">
                                  <p>
                                    ⚠️ Якщо плануєте виконати завдання сьогодні, час не може бути
                                    меншим за поточний ({nowLabel}). Ви можете змінити час або
                                    поставити завдання на завтра.
                                  </p>
                                  <button
                                    type="button"
                                    onClick={() => setScheduleDate(tomorrowIso)}
                                    className="cursor-pointer rounded-full border border-purple-300/50 bg-purple-600/35 px-3 py-1 text-[0.68rem] font-extrabold text-white hover:bg-purple-600/55"
                                  >
                                    📅 Поставити на завтра
                                  </button>
                                </div>
                              )}

                              <button
                                type="button"
                                disabled={isInvalidTime}
                                onClick={() => {
                                  if (isInvalidTime) return;
                                  onAddToSchedule?.({
                                    dateKey: scheduleDate,
                                    title: `${selectedNode.icon} ${selectedNode.title}`,
                                    startTime: scheduleTime,
                                    durationMin: 60,
                                    questNodeId: selectedNode.id
                                  });
                                  setActiveSubPicker(null);
                                  setIsSchedulePickerOpen(false);
                                  showToast(
                                    `📅 Додано в розклад на ${scheduleDate} о ${scheduleTime}`
                                  );
                                }}
                                className="w-full cursor-pointer rounded-xl border border-purple-300/55 bg-purple-600/40 py-2 text-[0.74rem] font-extrabold text-white hover:bg-purple-600/55 disabled:cursor-not-allowed disabled:opacity-40"
                              >
                                Запланувати в розкладі
                              </button>
                            </>
                          );
                        })()}
                      </div>
                    )}
                  </div>

                  {status === 'locked' ? (
                    <div className="rounded-2xl border border-white/12 bg-black/40 p-3.5 text-center text-[0.78rem] font-bold text-white/55">
                      🔒 Заблоковано. Спочатку виконай попередній квест у цій гілці.
                    </div>
                  ) : status === 'completed' ? (
                    <div className="rounded-2xl border border-amber-400/45 bg-amber-500/15 p-3.5 text-center text-[0.8rem] font-extrabold text-amber-200">
                      ✅ Місію виконано! Шлях відкрито далі.
                    </div>
                  ) : (
                    <div className="space-y-2.5 rounded-2xl border border-white/12 bg-black/40 p-3.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[0.7rem] font-extrabold uppercase tracking-wider text-amber-300">
                          Перевірка (3 обов’язкові дії)
                        </span>
                        <span className="font-mono text-[0.7rem] font-bold text-white/65">
                          {checksDone}/3
                        </span>
                      </div>

                      {selectedNode.verificationSteps.map((step, idx) => {
                        const checked = v.checks[idx as 0 | 1 | 2];
                        return (
                          <button
                            key={step}
                            type="button"
                            onClick={() =>
                              toggleVerificationStep(selectedNode.id, idx as 0 | 1 | 2)
                            }
                            className={`flex w-full cursor-pointer items-center gap-2.5 rounded-xl border px-3 py-2 text-left text-[0.76rem] transition-all ${
                              checked
                                ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-100'
                                : 'border-white/10 bg-white/[0.03] text-white/75 hover:border-purple-400/40'
                            }`}
                          >
                            <span
                              className={`flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded border text-[0.65rem] font-black ${
                                checked
                                  ? 'border-emerald-300 bg-emerald-500 text-white'
                                  : 'border-white/30 bg-black/30 text-transparent'
                              }`}
                            >
                              ✓
                            </span>
                            <span>{step}</span>
                          </button>
                        );
                      })}

                      <input
                        type="text"
                        value={v.proofNote}
                        onChange={(e) =>
                          setVerifications((prev) => ({
                            ...prev,
                            [selectedNode.id]: { ...v, proofNote: e.target.value }
                          }))
                        }
                        placeholder="Коротке підтвердження / враження (мін. 5 симв.)..."
                        className="w-full rounded-xl border border-white/12 bg-black/50 px-3 py-2 text-[0.76rem] text-white placeholder:text-white/35 focus:border-amber-400/60 focus:outline-none"
                      />

                      {/* Rich Media Proofs: 4-5 Photos, Video, Audio, Screenshot */}
                      <div className="space-y-2">
                        <p className="text-[0.64rem] font-bold uppercase tracking-wider text-white/55">
                          Докази (на вибір або все разом):
                        </p>
                        <div className="grid grid-cols-2 gap-1.5">
                          <label className="flex cursor-pointer items-center justify-center gap-1 rounded-xl border border-white/12 bg-white/[0.04] px-2 py-1.5 text-[0.68rem] font-bold text-white/80 hover:border-purple-400/50">
                            <span>📷 Фото ({v.photos?.length ?? 0}/5)</span>
                            <input
                              type="file"
                              accept="image/*"
                              multiple
                              className="hidden"
                              onChange={(e) => {
                                const files = Array.from(e.target.files ?? []).slice(
                                  0,
                                  5 - (v.photos?.length ?? 0)
                                );
                                const urls = files.map((f) => URL.createObjectURL(f));
                                if (urls.length > 0) {
                                  setVerifications((prev) => ({
                                    ...prev,
                                    [selectedNode.id]: {
                                      ...v,
                                      photos: [...(v.photos ?? []), ...urls].slice(0, 5)
                                    }
                                  }));
                                }
                                e.target.value = '';
                              }}
                            />
                          </label>

                          <label className="flex cursor-pointer items-center justify-center gap-1 rounded-xl border border-white/12 bg-white/[0.04] px-2 py-1.5 text-[0.68rem] font-bold text-white/80 hover:border-purple-400/50">
                            <span>🎬 {v.videoUrl ? 'Відео ✓' : 'Відеоролик'}</span>
                            <input
                              type="file"
                              accept="video/*"
                              className="hidden"
                              onChange={(e) => {
                                const f = e.target.files?.[0];
                                if (f) {
                                  setVerifications((prev) => ({
                                    ...prev,
                                    [selectedNode.id]: {
                                      ...v,
                                      videoUrl: URL.createObjectURL(f)
                                    }
                                  }));
                                }
                                e.target.value = '';
                              }}
                            />
                          </label>

                          <label className="flex cursor-pointer items-center justify-center gap-1 rounded-xl border border-white/12 bg-white/[0.04] px-2 py-1.5 text-[0.68rem] font-bold text-white/80 hover:border-purple-400/50">
                            <span>🎙️ {v.audioUrl ? 'Аудіо ✓' : 'Аудіозвіт'}</span>
                            <input
                              type="file"
                              accept="audio/*"
                              className="hidden"
                              onChange={(e) => {
                                const f = e.target.files?.[0];
                                if (f) {
                                  setVerifications((prev) => ({
                                    ...prev,
                                    [selectedNode.id]: {
                                      ...v,
                                      audioUrl: URL.createObjectURL(f)
                                    }
                                  }));
                                }
                                e.target.value = '';
                              }}
                            />
                          </label>

                          <label className="flex cursor-pointer items-center justify-center gap-1 rounded-xl border border-white/12 bg-white/[0.04] px-2 py-1.5 text-[0.68rem] font-bold text-white/80 hover:border-purple-400/50">
                            <span>🖼️ {v.screenshotUrl ? 'Скріншот ✓' : 'Скріншот'}</span>
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => {
                                const f = e.target.files?.[0];
                                if (f) {
                                  setVerifications((prev) => ({
                                    ...prev,
                                    [selectedNode.id]: {
                                      ...v,
                                      screenshotUrl: URL.createObjectURL(f)
                                    }
                                  }));
                                }
                                e.target.value = '';
                              }}
                            />
                          </label>
                        </div>

                        {/* Previews */}
                        {v.photos && v.photos.length > 0 && (
                          <div className="grid grid-cols-5 gap-1.5">
                            {v.photos.map((src, pIdx) => (
                              <div key={src} className="relative h-12 overflow-hidden rounded-lg border border-white/15">
                                <img src={src} alt="Фото" className="h-full w-full object-cover" />
                                <button
                                  type="button"
                                  onClick={() =>
                                    setVerifications((prev) => ({
                                      ...prev,
                                      [selectedNode.id]: {
                                        ...v,
                                        photos: (v.photos ?? []).filter((_, i) => i !== pIdx)
                                      }
                                    }))
                                  }
                                  className="absolute right-0.5 top-0.5 flex h-4 w-4 cursor-pointer items-center justify-center rounded-full bg-black/75 text-[9px] text-white"
                                >
                                  ✕
                                </button>
                              </div>
                            ))}
                          </div>
                        )}

                        {v.videoUrl && (
                          <video
                            src={v.videoUrl}
                            controls
                            className="max-h-28 w-full rounded-xl border border-white/15 bg-black"
                          />
                        )}

                        <VoiceRecorderWidget
                          audioUrl={v.audioUrl ?? null}
                          onChangeAudio={(url) =>
                            setVerifications((prev) => ({
                              ...prev,
                              [selectedNode.id]: { ...v, audioUrl: url ?? undefined }
                            }))
                          }
                          label="Записати аудіозвіт (пауза / переслухати)"
                        />

                        {v.screenshotUrl && (
                          <div className="relative overflow-hidden rounded-xl border border-white/15">
                            <img
                              src={v.screenshotUrl}
                              alt="Скріншот"
                              className="max-h-24 w-full object-cover"
                            />
                          </div>
                        )}
                      </div>

                      <button
                        type="button"
                        disabled={!canConfirm}
                        onClick={() => handleCompleteMission(selectedNode)}
                        className="tc-btn-primary w-full py-2.5 text-[0.8rem] disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        Виконати місію (+{diff.xp} XP)
                      </button>
                    </div>
                  )}
                </motion.div>
              );
            })()}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Editor Modal: + Додати вузол */}
      <AnimatePresence>
        {isEditorOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[95] mx-auto flex max-w-[430px] items-center justify-center bg-black/75 p-4 backdrop-blur-md"
          >
            <form
              onSubmit={handleAddNode}
              className="tc-card w-full space-y-3 border-purple-400/40 bg-[#100622] p-5"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-[0.98rem] font-extrabold text-white">+ Додати вузол на мапу</h3>
                <button
                  type="button"
                  onClick={() => setIsEditorOpen(false)}
                  className="cursor-pointer text-white/50 hover:text-white"
                >
                  ✕
                </button>
              </div>

              <div className="grid grid-cols-12 gap-2">
                <input
                  type="text"
                  maxLength={4}
                  value={newIcon}
                  onChange={(e) => setNewIcon(e.target.value)}
                  className="col-span-3 rounded-xl border border-white/12 bg-black/45 py-2 text-center text-lg text-white focus:outline-none"
                />
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Назва квесту..."
                  className="col-span-9 rounded-xl border border-white/12 bg-black/45 px-3 py-2 text-[0.8rem] text-white placeholder:text-white/35 focus:outline-none"
                />
              </div>

              <textarea
                rows={2}
                required
                value={newDescription}
                onChange={(e) => setNewDescription(e.target.value)}
                placeholder="Опис критерію виконання..."
                className="w-full resize-none rounded-xl border border-white/12 bg-black/45 p-2.5 text-[0.78rem] text-white placeholder:text-white/35 focus:outline-none"
              />

              <div className="grid grid-cols-2 gap-2">
                {/* Custom Parent Node Dropdown */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() =>
                      setOpenDropdown((d) => (d === 'parent' ? null : 'parent'))
                    }
                    className="flex w-full cursor-pointer items-center justify-between gap-1 rounded-xl border border-purple-400/35 bg-[#170a2e] px-2.5 py-2 text-left text-[0.74rem] font-bold text-white transition-colors hover:border-purple-300/60"
                  >
                    <span className="truncate">
                      Від: {nodes.find((n) => n.id === newParentId)?.title ?? 'Початок шляху'}
                    </span>
                    <span className="text-[0.6rem] text-purple-300">▼</span>
                  </button>
                  {openDropdown === 'parent' && (
                    <div className="absolute left-0 right-0 top-10 z-50 max-h-48 overflow-y-auto rounded-2xl border border-purple-400/45 bg-[#110624]/98 p-1 shadow-[0_14px_36px_rgba(0,0,0,0.75)] backdrop-blur-xl">
                      {nodes.map((n) => {
                        const active = newParentId === n.id;
                        return (
                          <button
                            key={n.id}
                            type="button"
                            onClick={() => {
                              setNewParentId(n.id);
                              setOpenDropdown(null);
                            }}
                            className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-2.5 py-2 text-left text-[0.72rem] transition-colors ${
                              active
                                ? 'bg-purple-600/35 font-extrabold text-white'
                                : 'text-white/75 hover:bg-white/[0.06] hover:text-white'
                            }`}
                          >
                            <span className="truncate">
                              {n.icon} {n.title}
                            </span>
                            {active && <span className="text-purple-300">✓</span>}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Custom Category Dropdown */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() =>
                      setOpenDropdown((d) => (d === 'category' ? null : 'category'))
                    }
                    className="flex w-full cursor-pointer items-center justify-between gap-1 rounded-xl border border-purple-400/35 bg-[#170a2e] px-2.5 py-2 text-left text-[0.74rem] font-bold text-white transition-colors hover:border-purple-300/60"
                  >
                    <span className="truncate">{newCategory}</span>
                    <span className="text-[0.6rem] text-purple-300">▼</span>
                  </button>
                  {openDropdown === 'category' && (
                    <div className="absolute left-0 right-0 top-10 z-50 overflow-hidden rounded-2xl border border-purple-400/45 bg-[#110624]/98 p-1 shadow-[0_14px_36px_rgba(0,0,0,0.75)] backdrop-blur-xl">
                      {branches
                        .filter((b) => b !== 'Усі')
                        .map((b) => {
                          const active = newCategory === b;
                          return (
                            <button
                              key={b}
                              type="button"
                              onClick={() => {
                                setNewCategory(b);
                                setOpenDropdown(null);
                              }}
                              className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-2.5 py-2 text-left text-[0.72rem] transition-colors ${
                                active
                                  ? 'bg-purple-600/35 font-extrabold text-white'
                                  : 'text-white/75 hover:bg-white/[0.06] hover:text-white'
                              }`}
                            >
                              <span>{b}</span>
                              {active && <span className="text-purple-300">✓</span>}
                            </button>
                          );
                        })}
                    </div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {/* Custom Node Type Dropdown */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setOpenDropdown((d) => (d === 'type' ? null : 'type'))}
                    className="flex w-full cursor-pointer items-center justify-between gap-1 rounded-xl border border-purple-400/35 bg-[#170a2e] px-2.5 py-2 text-left text-[0.74rem] font-bold text-white transition-colors hover:border-purple-300/60"
                  >
                    <span className="truncate">
                      {newType === 'normal'
                        ? 'Коло (Базовий)'
                        : newType === 'milestone'
                          ? 'Ромб (Етап)'
                          : 'Щит (Бос)'}
                    </span>
                    <span className="text-[0.6rem] text-purple-300">▼</span>
                  </button>
                  {openDropdown === 'type' && (
                    <div className="absolute left-0 right-0 top-10 z-50 overflow-hidden rounded-2xl border border-purple-400/45 bg-[#110624]/98 p-1 shadow-[0_14px_36px_rgba(0,0,0,0.75)] backdrop-blur-xl">
                      {(
                        [
                          { id: 'normal', label: '⚪ Коло (Базовий)' },
                          { id: 'milestone', label: '🔷 Ромб (Етап)' },
                          { id: 'boss', label: '🛡️ Щит (Бос)' }
                        ] as const
                      ).map((opt) => {
                        const active = newType === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => {
                              setNewType(opt.id);
                              setOpenDropdown(null);
                            }}
                            className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-2.5 py-2 text-left text-[0.72rem] transition-colors ${
                              active
                                ? 'bg-purple-600/35 font-extrabold text-white'
                                : 'text-white/75 hover:bg-white/[0.06] hover:text-white'
                            }`}
                          >
                            <span>{opt.label}</span>
                            {active && <span className="text-purple-300">✓</span>}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Custom Difficulty Dropdown */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() =>
                      setOpenDropdown((d) => (d === 'difficulty' ? null : 'difficulty'))
                    }
                    className="flex w-full cursor-pointer items-center justify-between gap-1 rounded-xl border border-purple-400/35 bg-[#170a2e] px-2.5 py-2 text-left text-[0.74rem] font-bold text-white transition-colors hover:border-purple-300/60"
                  >
                    <span
                      className={
                        newDifficulty === 'Hardcore'
                          ? 'text-rose-300'
                          : newDifficulty === 'Intermediate'
                            ? 'text-amber-300'
                            : 'text-emerald-300'
                      }
                    >
                      {newDifficulty}
                    </span>
                    <span className="text-[0.6rem] text-purple-300">▼</span>
                  </button>
                  {openDropdown === 'difficulty' && (
                    <div className="absolute left-0 right-0 top-10 z-50 overflow-hidden rounded-2xl border border-purple-400/45 bg-[#110624]/98 p-1 shadow-[0_14px_36px_rgba(0,0,0,0.75)] backdrop-blur-xl">
                      {(
                        [
                          { id: 'Beginner', label: 'Beginner', cls: 'text-emerald-300' },
                          { id: 'Intermediate', label: 'Intermediate', cls: 'text-amber-300' },
                          { id: 'Hardcore', label: 'Hardcore', cls: 'text-rose-300' }
                        ] as const
                      ).map((opt) => {
                        const active = newDifficulty === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => {
                              setNewDifficulty(opt.id);
                              setOpenDropdown(null);
                            }}
                            className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-2.5 py-2 text-left text-[0.72rem] font-bold transition-colors ${
                              active ? 'bg-purple-600/35' : 'hover:bg-white/[0.06]'
                            } ${opt.cls}`}
                          >
                            <span>{opt.label}</span>
                            {active && <span className="text-purple-300">✓</span>}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <label className="text-[0.68rem] text-white/55">
                  Координата X
                  <input
                    type="number"
                    value={newX}
                    onChange={(e) => setNewX(Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-white/12 bg-black/45 px-2.5 py-1.5 font-mono text-[0.78rem] text-white"
                  />
                </label>
                <label className="text-[0.68rem] text-white/55">
                  Координата Y
                  <input
                    type="number"
                    value={newY}
                    onChange={(e) => setNewY(Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-white/12 bg-black/45 px-2.5 py-1.5 font-mono text-[0.78rem] text-white"
                  />
                </label>
              </div>

              <button type="submit" className="tc-btn-primary w-full py-2.5 text-[0.8rem]">
                Додати на мапу
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
