"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type Graph from "graphology";
import type { Plan } from "@/lib/billing";
import { EMPTY_SETTINGS, type WorkspaceSettings } from "@/lib/billing";
import { apiUrl } from "@/lib/apiUrl";
import { diffSettings } from "@/lib/settingsPatch";

/**
 * 숨김, 핀, 자동 동기화의 지금 값을 `settings` 하나에 들고 있다. LayoutManager 는 노드를 넣을 때 이 값을 읽는다.
 * 재동기화는 그래프를 비우고 다시 그리므로, 조작할 때마다 바로 고쳐 둬야 핀과 숨김이 살아남는다.
 * Pro 는 서버 값으로 시작해 바뀔 때마다 저장하고, Free 는 서버를 안 쓴다(새로고침하면 초기화).
 */
export function useWorkspaceSettings(plan: Plan) {
  // state 로 두면 핀 하나에 LayoutManager 가 다시 돌아 시뮬레이션이 통째로 재가열된다
  const settings = useRef<WorkspaceSettings>(EMPTY_SETTINGS);
  /** 서버에 마지막으로 반영된 이 탭의 상태 — 여기서 바뀐 것만 보낸다(다른 탭과 기기가 저장한 것을 안 지우게) */
  const synced = useRef<WorkspaceSettings>(EMPTY_SETTINGS);
  /** 노드를 넣어도 되는지 — Pro 는 서버 응답이 온 뒤 */
  const [ready, setReady] = useState(plan !== "pro");
  const [autoSync, setAutoSyncState] = useState(false);
  // 서버 값을 읽었을 때만 저장한다 — 못 읽은 채 저장하면 기존 핀과 숨김을 빈 값으로 덮어쓴다
  const canSave = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // 저장은 한 줄로 세운다 — 겹쳐 보내면 늦게 도착한 옛 저장이 새 값을 덮어쓴다
  const sending = useRef<Promise<unknown>>(Promise.resolve());

  useEffect(() => {
    if (plan !== "pro") return;
    let alive = true;
    const read = () =>
      fetch(apiUrl("/api/settings"), { signal: AbortSignal.timeout(8000) }).then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      });
    read()
      .catch(read) // 잠깐 끊긴 것일 수 있어 한 번 더 — 끝내 못 읽으면 이번 접속에서는 저장하지 않는다
      .then((s: WorkspaceSettings) => {
        if (!alive) return;
        settings.current = s;
        synced.current = s;
        canSave.current = true;
        setAutoSyncState(s.autoSync);
      })
      .catch((e) => console.error("settings load failed", e)) // 그래프는 그대로 그린다
      .finally(() => alive && setReady(true));
    return () => {
      alive = false;
    };
  }, [plan]);

  const save = useCallback(() => {
    if (!canSave.current) return;
    const put = async () => {
      const now = settings.current;
      const patch = diffSettings(synced.current, now);
      if (!patch) return;
      const body = JSON.stringify(patch);
      const r = await fetch(apiUrl("/api/settings"), {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body,
        keepalive: body.length < 60000, // 탭을 닫아도 끝까지 보낸다. 64KB 를 넘으면 브라우저가 거절한다
        signal: AbortSignal.timeout(8000),
      });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      synced.current = now;
    };
    sending.current = sending.current
      .then(put)
      .catch(put)
      .catch((e) => console.error("settings save failed", e));
  }, []);

  // 묶어 둔 저장이 남은 채 탭을 닫거나 다른 화면으로 가면 바로 보낸다
  useEffect(() => {
    const flush = () => {
      if (!timer.current) return;
      clearTimeout(timer.current);
      timer.current = null;
      save();
    };
    const onHide = () => {
      if (document.visibilityState === "hidden") flush();
    };
    document.addEventListener("visibilitychange", onHide);
    return () => {
      document.removeEventListener("visibilitychange", onHide);
      flush();
    };
  }, [save]);

  // 그래프 현재 상태 → settings → 서버. 그래프는 부른 즉시 읽고(늦게 읽으면 재동기화가 비운 그래프를 읽는다)
  // 서버 저장만 800ms 로 묶음. 다시 받는 중이라 그래프에 아직 없는 노드의 핀과 숨김은 그대로 둔다
  const persist = useCallback(
    (graph: Graph) => {
      const hidden = new Set(settings.current.hidden);
      const pinned = { ...settings.current.pinned };
      graph.forEachNode((id, a) => {
        // 필터가 잠깐 가린 노드는 사용자가 숨긴 게 아니다 — 저장하면 필터를 꺼도 영영 숨는다
        if (a.hidden && !a.filteredOut) hidden.add(id);
        else hidden.delete(id);
        if (a.pinned) pinned[id] = { x: a.x as number, y: a.y as number };
        else delete pinned[id];
      });
      settings.current = { ...settings.current, hidden: [...hidden], pinned };
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => {
        timer.current = null;
        save();
      }, 800);
    },
    [save],
  );

  const setAutoSync = useCallback(
    (on: boolean) => {
      if (plan !== "pro" || !ready) return;
      setAutoSyncState(on);
      settings.current = { ...settings.current, autoSync: on };
      save();
    },
    [plan, ready, save],
  );

  return { ready, settings, persist, autoSync, setAutoSync };
}
