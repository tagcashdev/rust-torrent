import React, { useContext, useEffect, useState } from "react";
import { FaFolder, FaMagic, FaUndo } from "react-icons/fa";
import {
  ErrorDetails,
  TmdbInfo,
  TorrentDetails,
  TorrentListItem,
} from "../../api-types";
import { APIContext } from "../../context";
import { useT } from "../../i18n";
import { ErrorWithLabel } from "../../rqbit-web";
import { useTorrentStore } from "../../stores/torrentStore";
import { Button } from "../buttons/Button";
import { ErrorComponent } from "../ErrorComponent";
import { Spinner } from "../Spinner";
import { Modal } from "./Modal";
import { ModalBody } from "./ModalBody";
import { ModalFooter } from "./ModalFooter";

const VIDEO_EXTS = new Set([
  "mkv",
  "mp4",
  "avi",
  "mov",
  "wmv",
  "m4v",
  "webm",
  "ts",
  "m2ts",
]);

function sanitizeWinName(name: string): string {
  return name
    .replace(/:/g, " -")
    .replace(/[\\/*?"<>|]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function buildTmdbSuggestions(
  tmdb: TmdbInfo | null,
  originalFileName: string,
  totalNonPaddingFiles: number,
): { fileOnly: string; withFolder: string } | null {
  if (!tmdb?.found || !tmdb.title) return null;

  const dotIdx = originalFileName.lastIndexOf(".");
  const ext = dotIdx > 0 ? originalFileName.slice(dotIdx + 1).toLowerCase() : "";
  if (totalNonPaddingFiles > 1 && !VIDEO_EXTS.has(ext)) {
    return null;
  }

  const extSuffix = ext ? `.${ext}` : "";
  const cleanTitle = sanitizeWinName(tmdb.title);
  if (!cleanTitle) return null;

  const epMatch = originalFileName.match(/S(\d{1,2})E(\d{1,2})/i);
  const isTv = tmdb.media_type === "tv" || epMatch !== null;

  if (isTv && epMatch) {
    const season = epMatch[1].padStart(2, "0");
    const episode = epMatch[2].padStart(2, "0");
    const base = `${cleanTitle} - S${season}E${episode}${extSuffix}`;
    return {
      fileOnly: base,
      withFolder: `${cleanTitle}/Season ${season}/${base}`,
    };
  }

  const titleWithYear = tmdb.year ? `${cleanTitle} (${tmdb.year})` : cleanTitle;
  const base = `${titleWithYear}${extSuffix}`;
  return {
    fileOnly: base,
    withFolder: `${titleWithYear}/${base}`,
  };
}

export const RenameFilesModal: React.FC<{
  show: boolean;
  onHide: () => void;
  torrent: Pick<TorrentListItem, "id" | "name"> | null;
}> = ({ show, onHide, torrent }) => {
  const API = useContext(APIContext);
  const refreshTorrents = useTorrentStore((s) => s.refreshTorrents);
  const t = useT();

  const [activeId, setActiveId] = useState<number>(torrent?.id ?? 0);
  const [details, setDetails] = useState<TorrentDetails | null>(null);
  const [renames, setRenames] = useState<Record<string, string>>({});
  const [tmdb, setTmdb] = useState<TmdbInfo | null>(null);
  const [drafts, setDrafts] = useState<Record<number, string>>({});
  const [loading, setLoading] = useState(false);
  const [savingIdx, setSavingIdx] = useState<number | null>(null);
  const [error, setError] = useState<ErrorWithLabel | null>(null);

  const load = async (id: number) => {
    setLoading(true);
    setError(null);
    try {
      const [d, r, tm] = await Promise.all([
        API.getTorrentDetails(id),
        API.getTorrentRenames(id),
        API.getTorrentTmdb(id).catch(() => null),
      ]);
      setDetails(d);
      setRenames(r);
      setTmdb(tm);
      const nextDrafts: Record<number, string> = {};
      d.files.forEach((f, idx) => {
        nextDrafts[idx] = r[String(idx)] ?? f.name;
      });
      setDrafts(nextDrafts);
    } catch (err) {
      setError({ text: t("modal.renameTitle"), details: err as ErrorDetails });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (show && torrent) {
      setActiveId(torrent.id);
      load(torrent.id);
    }
  }, [show, torrent]);

  if (!show || !torrent) return null;

  const nonPaddingCount =
    details?.files.filter((f) => !f.attributes?.padding).length ?? 0;

  const applyRename = async (fileIdx: number, newName: string) => {
    const trimmed = newName.trim();
    if (!trimmed) return;
    setSavingIdx(fileIdx);
    setError(null);
    try {
      const res = await API.renameTorrentFile(activeId, fileIdx, trimmed);
      const nextId = res?.id ?? activeId;
      setActiveId(nextId);
      refreshTorrents();
      await load(nextId);
    } catch (err) {
      setError({ text: t("modal.renameTitle"), details: err as ErrorDetails });
    } finally {
      setSavingIdx(null);
    }
  };

  return (
    <Modal isOpen={show} onClose={onHide} title={t("modal.renameTitle")}>
      <ModalBody>
        <p
          className="text-sm text-secondary mb-3 truncate"
          title={torrent.name ?? undefined}
        >
          {torrent.name || `Torrent #${torrent.id}`}
        </p>

        {loading ? (
          <div className="flex justify-center py-6">
            <Spinner />
          </div>
        ) : (
          <div className="max-h-72 overflow-y-auto space-y-3 pr-1">
            {details?.files.map((file, idx) => {
              if (file.attributes?.padding) return null;
              const currentRenamed = renames[String(idx)];
              const draft = drafts[idx] ?? file.name;
              const isSaving = savingIdx === idx;
              const unchanged =
                draft.trim() === (currentRenamed ?? file.name);
              const suggestions = buildTmdbSuggestions(
                tmdb,
                file.name,
                nonPaddingCount,
              );

              return (
                <div
                  key={idx}
                  className="p-2.5 rounded border border-divider bg-surface-sunken space-y-1.5"
                >
                  <div className="text-xs text-tertiary truncate" title={file.name}>
                    {t("modal.renameOriginal")}: {file.name}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={draft}
                      onChange={(e) =>
                        setDrafts((prev) => ({ ...prev, [idx]: e.target.value }))
                      }
                      disabled={savingIdx !== null}
                      className="flex-1 min-w-0 px-2 py-1 text-sm bg-surface border border-divider rounded focus:outline-none focus:border-primary"
                    />
                    {currentRenamed && (
                      <button
                        type="button"
                        onClick={() => applyRename(idx, file.name)}
                        disabled={savingIdx !== null}
                        className="p-1.5 text-secondary hover:text-primary border border-divider rounded bg-surface cursor-pointer"
                        title={t("modal.renameReset")}
                      >
                        <FaUndo className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <Button
                      size="sm"
                      variant="primary"
                      disabled={savingIdx !== null || unchanged || !draft.trim()}
                      onClick={() => applyRename(idx, draft)}
                    >
                      {isSaving ? "..." : t("modal.renameSubmit")}
                    </Button>
                  </div>
                  {suggestions && (
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      <button
                        type="button"
                        disabled={savingIdx !== null}
                        onClick={() =>
                          setDrafts((prev) => ({
                            ...prev,
                            [idx]: suggestions.fileOnly,
                          }))
                        }
                        className="inline-flex items-center gap-1 px-2 py-0.5 text-xs rounded border border-divider bg-surface hover:bg-surface-raised text-secondary hover:text-primary cursor-pointer truncate max-w-full"
                        title={suggestions.fileOnly}
                      >
                        <FaMagic className="w-3 h-3 text-primary shrink-0" />
                        <span className="truncate">{t("modal.renameTmdbFile")}: {suggestions.fileOnly}</span>
                      </button>
                      <button
                        type="button"
                        disabled={savingIdx !== null}
                        onClick={() =>
                          setDrafts((prev) => ({
                            ...prev,
                            [idx]: suggestions.withFolder,
                          }))
                        }
                        className="inline-flex items-center gap-1 px-2 py-0.5 text-xs rounded border border-divider bg-surface hover:bg-surface-raised text-secondary hover:text-primary cursor-pointer truncate max-w-full"
                        title={suggestions.withFolder}
                      >
                        <FaFolder className="w-3 h-3 text-amber-500 shrink-0" />
                        <span className="truncate">{t("modal.renameTmdbFolder")}: {suggestions.withFolder}</span>
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {error && <ErrorComponent error={error} />}
      </ModalBody>
      <ModalFooter>
        <Button variant="cancel" onClick={onHide}>
          {t("modal.close")}
        </Button>
      </ModalFooter>
    </Modal>
  );
};
