"use client";
// 앱 상태 스토어 — localStorage(즉시) + 서버(/api/state) 이중 저장.
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import type {
  AppStateBlob,
  Profile,
  SessionRecord,
  AssetRecord,
  Situation,
  Scores,
} from "@/lib/domain/types";
import { totalOf } from "@/lib/domain/situations";
import { fetchState, putState } from "./api";

const LS_KEY = "uncoach-web-v1";
const EMPTY: AppStateBlob = { profile: null, history: [], assets: [], customSits: [] };

interface Store {
  ready: boolean;
  profile: Profile | null;
  history: SessionRecord[];
  assets: AssetRecord[];
  customSits: Situation[];
  saveProfile: (p: Profile) => void;
  addSession: (sid: string, scores: Scores) => void;
  addAsset: (text: string, sid: string) => void;
  addCustomSit: (s: Situation) => void;
  removeCustomSit: (id: string) => void;
  reset: () => void;
}

const Ctx = createContext<Store | null>(null);

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [blob, setBlob] = useState<AppStateBlob>(EMPTY);
  const [ready, setReady] = useState(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // 최초 로드: localStorage → 서버 순으로 복원
  useEffect(() => {
    let alive = true;
    try {
      const local = localStorage.getItem(LS_KEY);
      if (local) setBlob({ ...EMPTY, ...JSON.parse(local) });
    } catch {}
    fetchState().then(({ state }) => {
      if (alive && state && state.profile) setBlob({ ...EMPTY, ...state });
    }).finally(() => alive && setReady(true));
    return () => {
      alive = false;
    };
  }, []);

  const persist = useCallback((next: AppStateBlob) => {
    setBlob(next);
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(next));
    } catch {}
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => putState(next), 400);
  }, []);

  const api: Store = {
    ready,
    profile: blob.profile,
    history: blob.history,
    assets: blob.assets,
    customSits: blob.customSits,
    saveProfile: (p) => persist({ ...blob, profile: p }),
    addSession: (sid, scores) => {
      const now = new Date();
      const rec: SessionRecord = { d: `${now.getMonth() + 1}.${now.getDate()}`, sid, scores };
      persist({ ...blob, history: [...blob.history, rec] });
    },
    addAsset: (text, sid) => {
      const now = new Date();
      const rec: AssetRecord = { id: "a" + Date.now(), text, sid, date: `${now.getMonth() + 1}.${now.getDate()}` };
      persist({ ...blob, assets: [...blob.assets, rec] });
    },
    addCustomSit: (s) => persist({ ...blob, customSits: [...blob.customSits, s] }),
    removeCustomSit: (id) => persist({ ...blob, customSits: blob.customSits.filter((c) => c.id !== id) }),
    reset: () => persist(EMPTY),
  };

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useApp(): Store {
  const v = useContext(Ctx);
  if (!v) throw new Error("useApp must be used within AppStateProvider");
  return v;
}

export { totalOf };
