import type { WorkspaceSettings } from "./billing";

/**
 * 숨김, 핀, 자동 동기화에서 **이 탭이 바꾼 것만** 담는다.
 * 전체를 통째로 저장하면 늦게 저장한 탭이 다른 탭이나 기기에서 추가한 핀과 숨김을 지운다.
 */
export interface SettingsPatch {
  hide: string[];
  show: string[];
  pin: WorkspaceSettings["pinned"];
  unpin: string[];
  autoSync?: boolean;
}

/** from(서버에 마지막으로 보낸 상태) → to(지금 상태). 바뀐 게 없으면 null */
export function diffSettings(from: WorkspaceSettings, to: WorkspaceSettings): SettingsPatch | null {
  const was = new Set(from.hidden);
  const now = new Set(to.hidden);
  const patch: SettingsPatch = {
    hide: to.hidden.filter((id) => !was.has(id)),
    show: from.hidden.filter((id) => !now.has(id)),
    pin: Object.fromEntries(
      Object.entries(to.pinned).filter(([id, p]) => from.pinned[id]?.x !== p.x || from.pinned[id]?.y !== p.y),
    ),
    unpin: Object.keys(from.pinned).filter((id) => !(id in to.pinned)),
  };
  if (from.autoSync !== to.autoSync) patch.autoSync = to.autoSync;
  const same =
    !patch.hide.length &&
    !patch.show.length &&
    !patch.unpin.length &&
    !Object.keys(patch.pin).length &&
    patch.autoSync === undefined;
  return same ? null : patch;
}

/** 서버에 있는 상태 위에 바뀐 것만 얹는다 */
export function applyPatch(s: WorkspaceSettings, p: SettingsPatch): WorkspaceSettings {
  const hidden = new Set(s.hidden);
  for (const id of p.show) hidden.delete(id);
  for (const id of p.hide) hidden.add(id);
  const pinned = new Map(Object.entries(s.pinned));
  for (const id of p.unpin) pinned.delete(id);
  for (const [id, at] of Object.entries(p.pin)) pinned.set(id, at);
  return { hidden: [...hidden], pinned: Object.fromEntries(pinned), autoSync: p.autoSync ?? s.autoSync };
}
