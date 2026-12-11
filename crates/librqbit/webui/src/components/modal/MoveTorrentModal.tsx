import React, { useContext, useEffect, useState } from "react";
import { FaFolderOpen } from "react-icons/fa";
import { Category, ErrorDetails, TorrentListItem } from "../../api-types";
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
import { FolderPickerModal } from "./FolderPickerModal";

export const MoveTorrentModal: React.FC<{
  show: boolean;
  onHide: () => void;
  torrents: Pick<TorrentListItem, "id" | "name">[];
}> = ({ show, onHide, torrents }) => {
  const API = useContext(APIContext);
  const refreshTorrents = useTorrentStore((s) => s.refreshTorrents);
  const t = useT();

  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [outputFolder, setOutputFolder] = useState("");
  const [moving, setMoving] = useState(false);
  const [error, setError] = useState<ErrorWithLabel | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);

  useEffect(() => {
    if (!show || torrents.length === 0) return;
    setError(null);
    setSelectedCategory("");
    setOutputFolder("");
    API.getCategories()
      .then(setCategories)
      .catch(() => { });
    if (torrents.length === 1) {
      API.getTorrentDetails(torrents[0].id)
        .then((d) => {
          if (d.output_folder) setOutputFolder(d.output_folder);
        })
        .catch(() => { });
    }
  }, [show, torrents, API]);

  if (!show || torrents.length === 0) return null;

  const handleCategoryChange = (catName: string) => {
    setSelectedCategory(catName);
    const found = categories.find((c) => c.name === catName);
    if (found) {
      setOutputFolder(found.output_folder);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!outputFolder.trim()) return;
    setMoving(true);
    setError(null);
    try {
      for (const item of torrents) {
        await API.moveTorrent(item.id, outputFolder.trim());
      }
      refreshTorrents();
      onHide();
    } catch (err) {
      setError({
        text: t("modal.moveTitle"),
        details: err as ErrorDetails,
      });
    } finally {
      setMoving(false);
    }
  };

  const title =
    torrents.length > 1
      ? t("modal.moveTitleMulti", { count: torrents.length })
      : t("modal.moveTitle");

  return (
    <Modal isOpen={show} onClose={onHide} title={title}>
      <form onSubmit={handleSubmit}>
        <ModalBody>
          {torrents.length === 1 ? (
            <p
              className="text-sm text-secondary mb-3 truncate"
              title={torrents[0].name ?? undefined}
            >
              {torrents[0].name || `Torrent #${torrents[0].id}`}
            </p>
          ) : (
            <div className="mb-3 max-h-24 overflow-y-auto rounded bg-surface-sunken p-2 text-xs text-secondary space-y-0.5">
              {torrents.map((item) => (
                <div key={item.id} className="truncate">
                  {item.name || `Torrent #${item.id}`}
                </div>
              ))}
            </div>
          )}

          {categories.length > 0 && (
            <div className="mb-3">
              <label className="block text-sm font-medium mb-1">
                {t("category.label")}
              </label>
              <select
                value={selectedCategory}
                onChange={(e) => handleCategoryChange(e.target.value)}
                className="w-full px-2.5 py-1.5 text-sm bg-surface border border-divider rounded focus:outline-none focus:border-primary"
              >
                <option value="">{t("category.none")}</option>
                {categories.map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.name} ({c.output_folder})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium mb-1">
              {t("modal.outputFolder")}
            </label>
            <div className="flex gap-1.5">
              <input
                type="text"
                value={outputFolder}
                onChange={(e) => {
                  setSelectedCategory("");
                  setOutputFolder(e.target.value);
                }}
                className="flex-1 min-w-0 px-2.5 py-1.5 text-sm bg-surface border border-divider rounded focus:outline-none focus:border-primary"
                required
              />
              <button
                type="button"
                onClick={() => setPickerOpen(true)}
                className="px-2.5 py-1.5 text-sm bg-surface border border-divider rounded hover:bg-surface-raised cursor-pointer"
                title={t("fs.browse")}
              >
                <FaFolderOpen className="w-4 h-4 text-secondary" />
              </button>
            </div>
            <FolderPickerModal
              show={pickerOpen}
              initialPath={outputFolder}
              onSelect={(p) => {
                setSelectedCategory("");
                setOutputFolder(p);
              }}
              onClose={() => setPickerOpen(false)}
            />
          </div>

          {moving && (
            <div className="mt-3 flex items-center gap-2 text-sm text-secondary">
              <Spinner />
              <span>{t("modal.moveMoving")}</span>
            </div>
          )}
          {error && <ErrorComponent error={error} />}
        </ModalBody>
        <ModalFooter>
          <Button variant="cancel" onClick={onHide} disabled={moving}>
            {t("upload.cancel")}
          </Button>
          <Button
            onClick={() => handleSubmit({ preventDefault: () => { } } as React.FormEvent)}
            variant="primary"
            disabled={moving || !outputFolder.trim()}
          >
            {t("modal.moveSubmit")}
          </Button>
        </ModalFooter>
      </form>
    </Modal>
  );
};
