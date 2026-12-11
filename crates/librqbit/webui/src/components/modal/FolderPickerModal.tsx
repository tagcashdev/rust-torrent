import React, { useContext, useEffect, useState } from "react";
import { FaArrowUp, FaFolder } from "react-icons/fa";
import { ErrorDetails, FsBrowseResponse } from "../../api-types";
import { APIContext } from "../../context";
import { useT } from "../../i18n";
import { Button } from "../buttons/Button";
import { Spinner } from "../Spinner";
import { Modal } from "./Modal";
import { ModalBody } from "./ModalBody";
import { ModalFooter } from "./ModalFooter";

export const FolderPickerModal: React.FC<{
  show: boolean;
  initialPath?: string;
  onSelect: (path: string) => void;
  onClose: () => void;
}> = ({ show, initialPath, onSelect, onClose }) => {
  const API = useContext(APIContext);
  const t = useT();

  const [data, setData] = useState<FsBrowseResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = (targetPath?: string) => {
    setLoading(true);
    setError(null);
    API.browseFs(targetPath)
      .then(setData)
      .catch((err: ErrorDetails) => {
        if (targetPath) {
          // Fallback to drives/root if initialPath doesn't exist
          API.browseFs("")
            .then(setData)
            .catch((e2: ErrorDetails) => setError(String(e2?.text ?? "Error")));
        } else {
          setError(String(err?.text ?? "Error"));
        }
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (show) {
      load(initialPath?.trim() || "");
    }
  }, [show, initialPath]);

  if (!show) return null;

  return (
    <Modal isOpen={show} onClose={onClose} title={t("fs.browseTitle")}>
      <ModalBody>
        <div className="flex items-center gap-2 mb-3">
          {data?.parent !== null && data?.parent !== undefined && (
            <button
              type="button"
              onClick={() => load(data.parent ?? "")}
              className="p-1.5 rounded border border-divider bg-surface-raised hover:bg-surface cursor-pointer"
              title=".."
            >
              <FaArrowUp className="w-3.5 h-3.5" />
            </button>
          )}
          <div className="flex-1 px-2.5 py-1.5 text-sm bg-surface-sunken border border-divider rounded truncate font-mono">
            {data?.current || t("fs.drives")}
          </div>
        </div>

        {error && <div className="text-sm text-error mb-2">{error}</div>}

        <div className="border border-divider rounded max-h-64 overflow-y-auto divide-y divide-divider">
          {loading ? (
            <div className="flex justify-center py-6">
              <Spinner />
            </div>
          ) : !data || data.entries.length === 0 ? (
            <div className="py-6 text-center text-sm text-tertiary">
              {t("fs.empty")}
            </div>
          ) : (
            data.entries.map((entry) => (
              <button
                key={entry.path}
                type="button"
                onClick={() => load(entry.path)}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-left hover:bg-surface-raised transition-colors cursor-pointer"
              >
                <FaFolder className="w-4 h-4 text-amber-500 shrink-0" />
                <span className="truncate">{entry.name}</span>
              </button>
            ))
          )}
        </div>
      </ModalBody>
      <ModalFooter>
        <Button variant="cancel" onClick={onClose}>
          {t("upload.cancel")}
        </Button>
        <Button
          variant="primary"
          disabled={!data?.current}
          onClick={() => {
            if (data?.current) {
              onSelect(data.current);
              onClose();
            }
          }}
        >
          {t("fs.selectCurrent")}
        </Button>
      </ModalFooter>
    </Modal>
  );
};

