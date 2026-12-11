import { BsGrid, BsListUl } from "react-icons/bs";
import { useUIStore } from "../stores/uiStore";
import { useIsLargeScreen } from "../hooks/useIsLargeScreen";
import { IconButton } from "./buttons/IconButton";
import { useT } from "../i18n";

export const ViewModeToggle: React.FC = () => {
  const viewMode = useUIStore((state) => state.viewMode);
  const toggleViewMode = useUIStore((state) => state.toggleViewMode);
  const isLargeScreen = useIsLargeScreen();
  const t = useT();

  if (!isLargeScreen) {
    return null;
  }

  const tooltipText =
    viewMode === "compact"
      ? t("settings.switchToCardView")
      : t("settings.switchToCompactView");

  return (
    <IconButton onClick={toggleViewMode} title={tooltipText}>
      {viewMode === "compact" ? <BsGrid /> : <BsListUl />}
    </IconButton>
  );
};
