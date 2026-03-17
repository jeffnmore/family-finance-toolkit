import type { ConfirmState } from "../types";
import { panelStyle, primaryButtonStyle, secondaryButtonStyle } from "./shared";

type Props = {
  confirmState: ConfirmState;
  onCancel: () => void;
};

export function ConfirmDialog({ confirmState, onCancel }: Props) {
  if (!confirmState) return null;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(15, 23, 42, 0.45)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
        zIndex: 1000,
      }}
    >
      <div style={{ ...panelStyle, width: "100%", maxWidth: 460 }}>
        <div style={{ fontSize: 20, fontWeight: 800, marginBottom: 8 }}>{confirmState.title}</div>
        <div style={{ fontSize: 14, color: "#475569", lineHeight: 1.5, marginBottom: 18 }}>
          {confirmState.message}
        </div>
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
          <button type="button" onClick={onCancel} style={secondaryButtonStyle}>
            Cancel
          </button>
          <button
            type="button"
            onClick={confirmState.onConfirm}
            style={{ ...primaryButtonStyle, background: "#dc2626", borderColor: "#dc2626" }}
          >
            {confirmState.confirmLabel || "Delete"}
          </button>
        </div>
      </div>
    </div>
  );
}
