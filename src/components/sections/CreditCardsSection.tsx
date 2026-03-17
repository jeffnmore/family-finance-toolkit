import { money } from "../../calculations";
import type { CardDetail, ExpenseCategory, StatusField } from "../../types";
import {
  compactHeaderStyle,
  dangerButtonStyle,
  inputStyle,
  primaryButtonStyle,
  secondaryButtonStyle,
  sectionStyle,
  smallMutedTextStyle,
} from "../shared";

type Props = {
  cards: CardDetail[];
  categories: ExpenseCategory[];
  onAddCard: () => void;
  onRemoveCard: (cardId: number) => void;
  onUpdateCard: (cardId: number, field: "name" | "paymentAmount", value: string) => void;
  onAddCharge: (cardId: number) => void;
  onUpdateCharge: (
    cardId: number,
    chargeId: number,
    field: "date" | "description" | "amount" | "category",
    value: string
  ) => void;
  onUpdateChargeStatus: (cardId: number, chargeId: number, field: StatusField, checked: boolean) => void;
  onToggleAddBack: (cardId: number, chargeId: number, checked: boolean) => void;
  onRemoveCharge: (cardId: number, chargeId: number) => void;
};

export function CreditCardsSection({
  cards,
  categories,
  onAddCard,
  onRemoveCard,
  onUpdateCard,
  onAddCharge,
  onUpdateCharge,
  onUpdateChargeStatus,
  onToggleAddBack,
  onRemoveCharge,
}: Props) {
  return (
    <section style={sectionStyle("#d97706")}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap", marginBottom: 10 }}>
        <h3 style={{ margin: 0, fontSize: 18 }}>Credit Cards</h3>
        <button type="button" onClick={onAddCard} style={primaryButtonStyle}>+ Add Card</button>
      </div>

      <div style={{ display: "grid", gap: 14 }}>
        {cards.map((card, index) => (
          <div key={card.id} style={{ border: "1px solid #e2e8f0", borderRadius: 16, padding: 14, background: "#fffbeb" }}>
            <div style={{ display: "grid", gridTemplateColumns: "minmax(220px,1fr) minmax(180px,220px) auto auto", gap: 10, alignItems: "end", marginBottom: 10 }}>
              <div>
                <div style={{ ...compactHeaderStyle, marginBottom: 6 }}>Card Name</div>
                <input type="text" value={card.name} onChange={(e) => onUpdateCard(card.id, "name", e.target.value)} style={inputStyle} placeholder={`Card ${index + 1}`} />
              </div>
              <div>
                <div style={{ ...compactHeaderStyle, marginBottom: 6 }}>Payment Made</div>
                <input type="number" step="0.01" value={card.paymentAmount} onChange={(e) => onUpdateCard(card.id, "paymentAmount", e.target.value)} style={inputStyle} placeholder="0.00" />
              </div>
              <div style={{ alignSelf: "stretch", display: "flex", alignItems: "end" }}>
                <button type="button" onClick={() => onAddCharge(card.id)} style={secondaryButtonStyle}>+ Add Charge</button>
              </div>
              <div style={{ alignSelf: "stretch", display: "flex", alignItems: "end" }}>
                <button type="button" onClick={() => onRemoveCard(card.id)} disabled={cards.length <= 1} style={{ ...dangerButtonStyle, opacity: cards.length <= 1 ? 0.45 : 1, cursor: cards.length <= 1 ? "not-allowed" : "pointer" }}>Delete Card</button>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 10, marginBottom: 12 }}>
              <div><div style={smallMutedTextStyle}>Charges Posted</div><div style={{ fontWeight: 800, fontSize: 18 }}>{money(card.totalCharges)}</div></div>
              <div><div style={smallMutedTextStyle}>Payments</div><div style={{ fontWeight: 800, fontSize: 18 }}>{money(card.paymentAmountNumber)}</div></div>
              <div><div style={smallMutedTextStyle}>Add Back to Allowance</div><div style={{ fontWeight: 800, fontSize: 18 }}>{money(card.addBackAmount)}</div></div>
              <div><div style={smallMutedTextStyle}>Remaining Balance</div><div style={{ fontWeight: 800, fontSize: 18 }}>{money(card.remainingBalance)}</div></div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "120px 1.35fr 150px 110px 90px 90px 120px 84px", gap: 8, marginBottom: 8, ...compactHeaderStyle }}>
              <div>Date</div>
              <div>Description</div>
              <div>Category</div>
              <div>Amount</div>
              <div>Pending</div>
              <div>Posted</div>
              <div>Add Back</div>
              <div></div>
            </div>
            <div style={{ display: "grid", gap: 8 }}>
              {card.charges.map((charge) => (
                <div key={charge.id} style={{ display: "grid", gridTemplateColumns: "120px 1.35fr 150px 110px 90px 90px 120px 84px", gap: 8, alignItems: "end" }}>
                  <input type="date" value={charge.date} onChange={(e) => onUpdateCharge(card.id, charge.id, "date", e.target.value)} style={inputStyle} />
                  <input type="text" value={charge.description} onChange={(e) => onUpdateCharge(card.id, charge.id, "description", e.target.value)} style={inputStyle} placeholder="Description" />
                  <select value={charge.category} onChange={(e) => onUpdateCharge(card.id, charge.id, "category", e.target.value)} style={inputStyle}>
                    {categories.map((category) => <option key={category} value={category}>{category}</option>)}
                  </select>
                  <input type="number" step="0.01" value={charge.amount} onChange={(e) => onUpdateCharge(card.id, charge.id, "amount", e.target.value)} style={inputStyle} placeholder="0.00" />
                  <label style={{ fontSize: 12, color: "#475569", display: "flex", alignItems: "center", gap: 6, minHeight: 40 }}>
                    <input type="checkbox" checked={charge.pending} onChange={(e) => onUpdateChargeStatus(card.id, charge.id, "pending", e.target.checked)} />
                    Pending
                  </label>
                  <label style={{ fontSize: 12, color: "#475569", display: "flex", alignItems: "center", gap: 6, minHeight: 40 }}>
                    <input type="checkbox" checked={charge.posted} onChange={(e) => onUpdateChargeStatus(card.id, charge.id, "posted", e.target.checked)} />
                    Posted
                  </label>
                  <label style={{ fontSize: 12, color: "#475569", display: "flex", alignItems: "center", gap: 6, minHeight: 40 }}>
                    <input type="checkbox" checked={charge.addBackToAllowance} onChange={(e) => onToggleAddBack(card.id, charge.id, e.target.checked)} />
                    Allowance
                  </label>
                  <button type="button" onClick={() => onRemoveCharge(card.id, charge.id)} disabled={card.charges.length <= 1} style={{ ...dangerButtonStyle, opacity: card.charges.length <= 1 ? 0.45 : 1, cursor: card.charges.length <= 1 ? "not-allowed" : "pointer" }}>X</button>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
