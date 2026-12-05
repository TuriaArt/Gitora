import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  Download,
  FilePlus2,
  FileX2,
  FilePenLine,
  GitBranch,
  GitCommitHorizontal,
  Github,
  Play,
  RotateCcw,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { CommitFileChange } from '../../types';
import { getDiffLineKind } from '../../lib/commitDetails';
import { MoreMenu } from '../common/MoreMenu';
import { MarkdownInline, MarkdownRenderer } from '../common/MarkdownRenderer';

const FILE_STATUS: Record<string, { label: string; symbol: string; className: string }> = {
  added: { label: 'Добавлен', symbol: '+', className: 'text-[var(--diff-add-ink)] bg-[var(--diff-add-bg)]' },
  modified: { label: 'Изменён', symbol: '~', className: 'text-[var(--diff-modified-ink)] bg-[var(--diff-modified-bg)]' },
  deleted: { label: 'Удалён', symbol: '−', className: 'text-[var(--diff-del-ink)] bg-[var(--diff-del-bg)]' },
  renamed: { label: 'Переименован', symbol: '→', className: 'text-[var(--diff-renamed-ink)] bg-[var(--diff-renamed-bg)]' },
};

function statusForFile(file: CommitFileChange) {
  return FILE_STATUS[file.status] || FILE_STATUS.modified;
}

function DiffViewer({ file }: { file: CommitFileChange }) {
  const lines = file.patch?.split('\n') || [];

  if (!file.patch) {
    return (
      <p className="px-3 py-3 text-xs text-[var(--muted)] bg-[var(--surface-soft)]" data-diff-empty>
        Diff недоступен для этого файла — GitHub не возвращает содержимое для бинарных или слишком больших изменений.
      </p>
    );
  }

  return (
    <div className="border-t border-[var(--line)] bg-[var(--surface-soft)]" aria-label={`Diff файла ${file.filename}`}>
      <div className="flex items-center justify-between gap-2 px-3 py-2 border-b border-[var(--line)] text-xs font-medium text-[var(--diff-meta-ink)]">
        <span>До</span>
        <span className="font-mono truncate">unified diff</span>
        <span>После</span>
      </div>
      <pre className="overflow-x-auto p-3.5 text-[13px] leading-[1.65] font-mono whitespace-pre-wrap break-words text-[var(--diff-context-ink)]">
        {lines.map((line, index) => {
          const lineKind = getDiffLineKind(line);
          const isAddition = lineKind === 'addition';
          const isDeletion = lineKind === 'deletion';
          const className = isAddition ? 'diff-add-line' : isDeletion ? 'diff-del-line' : 'diff-context-line';
          return <span key={`${index}-${line}`} className={`block -mx-3 px-3 ${className}`}><span aria-hidden="true" className="inline-block w-4 select-none opacity-75">{isAddition ? '+' : isDeletion ? '−' : ' '}</span>{line}</span>;
        })}
      </pre>
    </div>
  );
}

function ChangedFile({ file, index }: { file: CommitFileChange; index: number }) {
  const status = statusForFile(file);
  const Icon = file.status === 'added' ? FilePlus2 : file.status === 'deleted' ? FileX2 : FilePenLine;
  return (
    <details open={index === 0} className="group border-b border-[var(--line)] last:border-b-0" data-changed-file>
      <summary className="list-none cursor-pointer px-3 py-2.5 flex items-center gap-2 min-h-[46px] hover:bg-[var(--surface-soft)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--sage)]">
        <span className={`w-5 h-5 rounded-md grid place-items-center text-xs font-black flex-none ${status.className}`} title={status.label}>
          <Icon size={13} aria-hidden="true" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-xs font-semibold truncate" title={file.filename}>{file.filename}</span>
          {file.previousFilename && <span className="block text-xs text-[var(--muted)] truncate">из {file.previousFilename}</span>}
        </span>
        <span className="flex-none text-xs font-mono tabular-nums whitespace-nowrap">
          <b className="text-[var(--diff-add-ink)]">+{file.additions}</b>{' '}<b className="text-[var(--diff-del-ink)]">−{file.deletions}</b>
        </span>
        <ChevronRight size={14} className="flex-none text-[var(--muted)] transition-transform group-open:rotate-90" aria-hidden="true" />
      </summary>
      <div className="px-3 pb-2 text-xs text-[var(--muted)] flex items-center gap-2">
        <span className={`rounded px-1.5 py-0.5 ${status.className}`}>{status.symbol} {status.label}</span>
        <span className="font-mono truncate" title={file.filename}>{file.filename}</span>
      </div>
      <DiffViewer file={file} />
    </details>
  );
}

export const DetailPanel: React.FC = () => {
  const {
    selectedCommit,
    setSelectedCommit,
    notify,
    project,
    commits,
    openExternal,
    downloadArchive,
    loadCommitDetail,
    commitStatsLoading,
    commitWebUrl,
    providerLabel,
    setLaunchTarget,
  } = useApp();
  const [copiedHash, setCopiedHash] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const copiedTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    const close = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSelectedCommit(null);
    };
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [setSelectedCommit]);

  useEffect(() => {
    if (!selectedCommit || (selectedCommit.statsStatus !== 'idle' && selectedCommit.statsStatus !== undefined)) return;
    void loadCommitDetail(selectedCommit.id);
  }, [selectedCommit?.id, selectedCommit?.statsStatus, loadCommitDetail]);

  useEffect(() => () => window.clearTimeout(copiedTimer.current), []);

  const parents = useMemo(() => selectedCommit?.parents.map(sha => ({
    sha,
    commit: commits.find(item => item.id === sha),
  })) || [], [commits, selectedCommit?.parents]);

  if (!selectedCommit) return null;

  const fullMessage = selectedCommit.text || selectedCommit.label;
  const messageLines = fullMessage.split(/\r?\n/);
  const shortMessage = messageLines[0] || fullMessage;
  const messageBody = messageLines.slice(1).join('\n').replace(/^\n/, '');
  const displayTitle = shortMessage.replace(/^ {0,3}#{1,6}[ \t]+/, '');
  const files = selectedCommit.filesChanged || [];
  const totalChanges = selectedCommit.plus + selectedCommit.minus;

  const copyHash = async () => {
    try {
      if (window.electronAPI?.app.copyText) {
        const result = await window.electronAPI.app.copyText(selectedCommit.id);
        if (!result.success) throw new Error(result.error || 'copy unavailable');
      } else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(selectedCommit.id);
      } else {
        const input = document.createElement('textarea');
        input.value = selectedCommit.id;
        input.setAttribute('readonly', 'true');
        input.style.position = 'fixed';
        input.style.opacity = '0';
        document.body.appendChild(input);
        input.select();
        const copied = document.execCommand('copy');
        input.remove();
        if (!copied) throw new Error('copy unavailable');
      }
      setCopiedHash(true);
      window.clearTimeout(copiedTimer.current);
      copiedTimer.current = window.setTimeout(() => setCopiedHash(false), 2200);
      notify('Полный SHA скопирован');
    } catch {
      notify('Не удалось скопировать SHA');
    }
  };

  const retryStats = () => {
    void loadCommitDetail(selectedCommit.id);
  };

  return (
    <aside
      className="w-full flex-none border-b border-[var(--line)] bg-[var(--surface)]"
      aria-label="Детали коммита"
      data-detail-panel
    >
      <div className="px-4 sm:px-5 py-2.5 flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0 flex-1 flex flex-wrap items-center gap-x-4 gap-y-1.5">
          <div className="min-w-0 flex items-center gap-2.5">
            <span className="w-7 h-7 rounded-lg bg-[var(--surface-strong)] grid place-items-center text-[var(--ink)] flex-none">
              <GitCommitHorizontal size={15} />
            </span>
            <h2 className="text-sm sm:text-[15px] font-semibold tracking-tight text-[var(--ink)] truncate max-w-[min(520px,100%)]">
              <MarkdownInline content={displayTitle} />
            </h2>
            {selectedCommit.merge && (
              <span className="rounded-full bg-[var(--surface-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--muted)] flex-none">
                MERGE
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-[13px] text-[var(--muted)]">
            <span className="font-medium text-[var(--ink)] truncate max-w-[160px]">{selectedCommit.author}</span>
            <span>{selectedCommit.time}</span>
            <span className="inline-flex items-center gap-1 font-medium text-[var(--ink)]">
              <GitBranch size={13} className="text-[var(--muted)]" />
              <span className="truncate max-w-[140px]">{selectedCommit.branch}</span>
            </span>
            <button
              type="button"
              className="inline-flex items-center gap-1 font-mono text-xs text-[var(--ink)] hover:underline"
              onClick={() => void copyHash()}
              data-copy-sha
              title="Скопировать полный SHA"
            >
              <code>{selectedCommit.hash}</code>
              {copiedHash ? <Check size={12} className="text-[#5D7659]" /> : <Copy size={12} />}
            </button>
            <span className="inline-flex items-center gap-2 tabular-nums">
              <span>{selectedCommit.statsStatus === 'loading' ? '…' : `${selectedCommit.files || 0} файлов`}</span>
              <span className="font-semibold text-[#5D7659]">+{selectedCommit.plus || 0}</span>
              <span className="font-semibold text-[#A16C62]">−{selectedCommit.minus || 0}</span>
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 flex-none">
          <button
            type="button"
            className="h-9 px-3 rounded-lg border border-[var(--line)] bg-[var(--surface-soft)] text-xs font-semibold text-[var(--ink)] flex items-center gap-1.5 hover:bg-[var(--surface-strong)]"
            aria-expanded={expanded}
            onClick={() => setExpanded(prev => !prev)}
            data-detail-toggle
          >
            <ChevronDown size={15} className={`transition-transform ${expanded ? 'rotate-180' : ''}`} />
            <span>{expanded ? 'Свернуть' : 'Развернуть'}</span>
          </button>
          {project && (
            <MoreMenu
              label="Действия выбранного коммита"
              triggerTestId="data-commit-more-trigger"
              menuTestId="data-commit-more-menu"
              items={[
                { id: 'copy-sha', label: 'Копировать SHA', icon: Copy, onSelect: () => void copyHash() },
                { id: 'download', label: 'Скачать эту версию', icon: Download, onSelect: () => { const [owner, repo] = project.repo.split('/'); void downloadArchive(owner, repo, selectedCommit.id); } },
                { id: 'run-session', label: 'Запустить эту версию', icon: Play, onSelect: () => { const parts = project.repo.split('/').map(part => part.trim()); if (parts.length !== 2 || !parts[0] || !parts[1]) return; const [owner, repo] = parts; setLaunchTarget({ owner, repo, sha: selectedCommit.id }); } },
                { id: 'github', label: `Открыть на ${providerLabel}`, icon: Github, onSelect: () => void openExternal(commitWebUrl(project.repo, selectedCommit.id)), external: true },
              ]}
            />
          )}
          <button className="grid h-9 w-9 place-items-center rounded-lg hover:bg-[var(--surface-soft)]" aria-label="Закрыть детали" title="Закрыть детали (Esc)" onClick={() => setSelectedCommit(null)}>
            <X size={18} />
          </button>
        </div>
      </div>

      {expanded && (
        <div className="border-t border-[var(--line)] px-4 sm:px-5 py-4 space-y-4">
          <div data-detail-section="message">
            <h3 className="text-base sm:text-lg font-semibold tracking-tight leading-snug break-words">
              <MarkdownInline content={displayTitle} />
            </h3>
            {messageBody.trim() && (
              <MarkdownRenderer content={messageBody} className="mt-2 text-sm leading-relaxed text-[var(--muted)]" />
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3" data-detail-section="identity">
            <div className="rounded-xl bg-[var(--surface-soft)] p-3 flex items-center gap-3 min-w-0">
              <span className="w-8 h-8 rounded-full bg-[var(--surface-strong)] text-xs font-extrabold grid place-items-center flex-none">
                {selectedCommit.author[0]?.toUpperCase() || '?'}
              </span>
              <div className="min-w-0">
                <small className="block text-[11px] font-bold tracking-wider text-[var(--muted)]">АВТОР</small>
                <b className="block text-sm truncate">{selectedCommit.author}</b>
              </div>
            </div>
            <div className="rounded-xl bg-[var(--surface-soft)] p-3 min-w-0">
              <small className="block text-[11px] font-bold tracking-wider text-[var(--muted)] mb-1">ДАТА</small>
              <b className="block text-sm">{selectedCommit.time}</b>
            </div>
            <div className="rounded-xl bg-[var(--surface-soft)] p-3 min-w-0">
              <small className="block text-[11px] font-bold tracking-wider text-[var(--muted)] mb-1">ВЕТКА</small>
              <b className="text-sm flex items-center gap-1.5"><GitBranch size={14} className="flex-none" /><span className="truncate">{selectedCommit.branch}</span></b>
            </div>
            <div className="rounded-xl bg-[var(--surface-soft)] p-3 min-w-0">
              <div className="flex items-center justify-between gap-2 mb-1">
                <small className="text-[11px] font-bold tracking-wider text-[var(--muted)]">SHA</small>
                {copiedHash && <span className="text-xs text-[#5D7659]" aria-live="polite">Скопировано</span>}
              </div>
              <button type="button" className="w-full text-left font-mono text-xs break-all leading-relaxed hover:underline" onClick={() => void copyHash()}>
                {selectedCommit.id}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3" data-detail-section="stats">
            <div className="rounded-xl bg-[var(--surface-soft)] p-3">
              <div className="grid grid-cols-3 gap-2">
                <div><small className="text-[11px] font-bold tracking-wider text-[var(--muted)] block mb-1">ФАЙЛЫ</small><b className="text-sm tabular-nums">{selectedCommit.statsStatus === 'loading' ? '…' : selectedCommit.files || '—'}</b></div>
                <div><small className="text-[11px] font-bold tracking-wider text-[var(--muted)] block mb-1">ДОБАВЛЕНО</small><b className="text-sm tabular-nums text-[#5D7659]">+{selectedCommit.plus || 0}</b></div>
                <div><small className="text-[11px] font-bold tracking-wider text-[var(--muted)] block mb-1">УДАЛЕНО</small><b className="text-sm tabular-nums text-[#A16C62]">−{selectedCommit.minus || 0}</b></div>
              </div>
              <p className="mt-2 text-xs text-[var(--muted)]">Общий объём изменений: <b className="tabular-nums text-[var(--ink)]">{totalChanges}</b> строк</p>
              {commitStatsLoading && selectedCommit.statsStatus === 'loading' && <p className="mt-2 text-xs text-[var(--muted)]" aria-live="polite">Загружаю файлы и diff…</p>}
              {selectedCommit.statsStatus === 'error' && (
                <div className="mt-2 p-2 rounded-lg bg-[var(--danger-soft)] text-xs text-[#A16C62] flex items-center gap-2" role="status">
                  <span className="flex-1">Не удалось загрузить файлы и статистику.</span>
                  <button type="button" className="min-h-[30px] px-2 rounded-md border border-current flex items-center gap-1" onClick={retryStats}><RotateCcw size={12} /> Повторить</button>
                </div>
              )}
            </div>

            {parents.length > 0 && (
              <div className="rounded-xl bg-[var(--surface-soft)] p-3 space-y-2" data-detail-section="parents">
                <small className="block text-[11px] font-bold tracking-wider text-[var(--muted)]">РОДИТЕЛЬСКИЙ COMMIT ({parents.length})</small>
                <div className="space-y-1.5">
                  {parents.map(parent => (
                    <button
                      type="button"
                      key={parent.sha}
                      className="w-full min-h-[38px] px-2.5 rounded-lg border border-[var(--line)] bg-[var(--surface)] text-left flex items-center gap-2 hover:bg-[var(--surface-strong)] disabled:opacity-50 disabled:cursor-not-allowed"
                      onClick={() => parent.commit && setSelectedCommit(parent.commit)}
                      disabled={!parent.commit}
                      title={parent.commit ? 'Открыть родительский commit' : 'Родитель не загружен в текущей истории'}
                      data-parent-sha={parent.sha}
                    >
                      <GitBranch size={13} className="text-[var(--muted)] flex-none" />
                      <span className="min-w-0 flex-1"><b className="block text-xs truncate">{parent.commit?.label || 'Родитель вне загруженной истории'}</b><code className="block text-xs text-[var(--muted)] font-mono truncate">{parent.sha}</code></span>
                      {parent.commit && <ChevronRight size={14} className="flex-none text-[var(--muted)]" />}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div data-detail-section="files">
            <div className="mb-2 flex items-center justify-between text-xs font-extrabold tracking-wider text-[var(--muted)]">
              <span>ИЗМЕНЁННЫЕ ФАЙЛЫ</span>
              {files.length > 0 && <span className="font-normal tracking-normal tabular-nums">{files.length}</span>}
            </div>
            <div className="border border-[var(--line)] rounded-xl overflow-hidden">
              {selectedCommit.statsStatus === 'loading' ? <p className="px-3.5 py-3 text-sm text-[var(--muted)]">Готовлю список файлов…</p>
                : files.length > 0 ? files.map((file, index) => <ChangedFile key={`${file.filename}-${index}`} file={file} index={index} />)
                  : <p className="px-3.5 py-3 text-sm text-[var(--muted)]">Файлы не изменялись или список недоступен.</p>}
            </div>
          </div>
        </div>
      )}
    </aside>
  );
};
