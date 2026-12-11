import React, { useContext, useEffect, useState } from "react";
import { FaEdit, FaFolderOpen, FaTrash } from "react-icons/fa";
import { Category, ErrorDetails } from "../../api-types";
import { APIContext } from "../../context";
import { useT } from "../../i18n";
import { useTorrentStore } from "../../stores/torrentStore";
import { Button } from "../buttons/Button";
import { FolderPickerModal } from "../modal/FolderPickerModal";
import { Spinner } from "../Spinner";

export const CategoriesTab: React.FC = () => {
  const API = useContext(APIContext);
  const refreshTorrents = useTorrentStore((s) => s.refreshTorrents);
  const t = useT();

  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingName, setEditingName] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [outputFolder, setOutputFolder] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);

  useEffect(() => {
    setLoading(true);
    API.getCategories()
      .then(setCategories)
      .catch((e: ErrorDetails) => setError(String(e?.text ?? "Error")))
      .finally(() => setLoading(false));
  }, [API]);

  const startEdit = (cat: Category) => {
    setEditingName(cat.name);
    setName(cat.name);
    setOutputFolder(cat.output_folder);
    setError(null);
  };

  const cancelEdit = () => {
    setEditingName(null);
    setName("");
    setOutputFolder("");
    setError(null);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !outputFolder.trim()) return;
    setSaving(true);
    setError(null);
    try {
      const updated = await API.upsertCategory({
        old_name: editingName ?? undefined,
        name: name.trim(),
        output_folder: outputFolder.trim(),
      });
      setCategories(updated);
      refreshTorrents();
      cancelEdit();
    } catch (err) {
      setError(String((err as ErrorDetails)?.text ?? "Error"));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (catName: string) => {
    setError(null);
    try {
      const updated = await API.deleteCategory(catName);
      setCategories(updated);
      if (editingName === catName) {
        cancelEdit();
      }
    } catch (err) {
      setError(String((err as ErrorDetails)?.text ?? "Error"));
    }
  };

  return (
    <div className="space-y-4">
      <form onSubmit={handleSave} className="space-y-2">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t("category.name")}
            className="px-2.5 py-1.5 text-sm bg-surface border border-divider rounded focus:outline-none focus:border-primary"
          />
          <div className="flex gap-1.5">
            <input
              type="text"
              value={outputFolder}
              onChange={(e) => setOutputFolder(e.target.value)}
              placeholder={t("category.folder")}
              className="flex-1 min-w-0 px-2.5 py-1.5 text-sm bg-surface border border-divider rounded focus:outline-none focus:border-primary"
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
        </div>
        <div className="flex items-center justify-end gap-2">
          {saving && (
            <span className="flex items-center gap-1.5 text-xs text-secondary mr-auto">
              <Spinner />
              {t("category.moving")}
            </span>
          )}
          {editingName !== null && (
            <Button variant="cancel" onClick={cancelEdit} disabled={saving}>
              {t("upload.cancel")}
            </Button>
          )}
          <Button
            onClick={() => handleSave({ preventDefault: () => {} } as React.FormEvent)}
            variant="primary"
            disabled={saving || !name.trim() || !outputFolder.trim()}
          >
            {editingName !== null ? t("category.save") : t("category.add")}
          </Button>
        </div>
      </form>

      {error && <div className="text-sm text-error">{error}</div>}

      {loading ? (
        <div className="flex justify-center py-4">
          <Spinner />
        </div>
      ) : categories.length === 0 ? (
        <p className="text-sm text-tertiary">{t("category.empty")}</p>
      ) : (
        <div className="divide-y divide-divider border border-divider rounded">
          {categories.map((cat) => {
            const isEditing = editingName === cat.name;
            return (
              <div
                key={cat.name}
                onClick={() => startEdit(cat)}
                className={`flex items-center justify-between gap-2 px-3 py-2 text-sm cursor-pointer transition-colors ${
                  isEditing ? "bg-primary/10" : "hover:bg-surface-raised"
                }`}
              >
                <div className="min-w-0">
                  <div className="font-medium truncate">{cat.name}</div>
                  <div className="text-xs text-secondary truncate">
                    {cat.output_folder}
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      startEdit(cat);
                    }}
                    className="p-1.5 text-tertiary hover:text-primary cursor-pointer"
                    title={t("category.edit")}
                  >
                    <FaEdit className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(cat.name);
                    }}
                    className="p-1.5 text-tertiary hover:text-error cursor-pointer"
                    title={t("action.delete")}
                  >
                    <FaTrash className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <FolderPickerModal
        show={pickerOpen}
        initialPath={outputFolder}
        onSelect={(p) => setOutputFolder(p)}
        onClose={() => setPickerOpen(false)}
      />
    </div>
  );
};
