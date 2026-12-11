import React, { useContext, useEffect, useState } from "react";
import { ErrorDetails, TmdbConfigResponse } from "../../api-types";
import { APIContext } from "../../context";
import { useT } from "../../i18n";
import { Button } from "../buttons/Button";
import { Spinner } from "../Spinner";

export const TmdbTab: React.FC = () => {
  const API = useContext(APIContext);
  const t = useT();

  const [config, setConfig] = useState<TmdbConfigResponse | null>(null);
  const [apiKey, setApiKey] = useState("");
  const [language, setLanguage] = useState("fr-FR");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    API.getTmdbConfig()
      .then((c) => {
        setConfig(c);
        setLanguage(c.language || "fr-FR");
      })
      .catch((e: ErrorDetails) => setError(String(e?.text ?? "Error")))
      .finally(() => setLoading(false));
  }, [API]);

  const handleSave = async () => {
    setSaving(true);
    setSavedMsg(false);
    setError(null);
    try {
      await API.setTmdbConfig(apiKey.trim(), language);
      const updated = await API.getTmdbConfig();
      setConfig(updated);
      setApiKey("");
      setSavedMsg(true);
    } catch (err) {
      setError(String((err as ErrorDetails)?.text ?? "Error"));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-6">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="space-y-4 text-sm">
      <p className="text-secondary">{t("tmdb.help")}</p>

      {config?.configured && (
        <div className="text-xs text-success font-medium">
          {t("tmdb.configured", { preview: config.api_key_preview })}
        </div>
      )}

      <div>
        <label className="block font-medium mb-1">{t("tmdb.apiKey")}</label>
        <input
          type="password"
          value={apiKey}
          onChange={(e) => setApiKey(e.target.value)}
          placeholder={t("tmdb.apiKeyPlaceholder")}
          className="w-full px-2.5 py-1.5 bg-surface border border-divider rounded focus:outline-none focus:border-primary"
        />
      </div>

      <div>
        <label className="block font-medium mb-1">{t("tmdb.language")}</label>
        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          className="w-full px-2.5 py-1.5 bg-surface border border-divider rounded focus:outline-none focus:border-primary"
        >
          <option value="fr-FR">Français (fr-FR)</option>
          <option value="en-US">English (en-US)</option>
        </select>
      </div>

      {error && <div className="text-error">{error}</div>}
      {savedMsg && <div className="text-success">{t("tmdb.saved")}</div>}

      <div className="flex justify-end">
        <Button
          variant="primary"
          disabled={saving || (!apiKey.trim() && !config?.configured)}
          onClick={handleSave}
        >
          {t("tmdb.save")}
        </Button>
      </div>
    </div>
  );
};

