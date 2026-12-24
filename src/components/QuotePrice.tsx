"use client";

import { useField } from "@payloadcms/ui";
import type { NumberFieldClientComponent } from "payload";
import { useState } from "react";
import { formatQuote, parseQuote } from "../lib/quote-price";

const invalid = "Enter a positive dollar amount with up to two decimal places.";
const validate = (value: unknown) => value === 0 ? invalid : true;

export const QuotePrice: NumberFieldClientComponent = ({ path, readOnly, field }) => {
  const { value, setValue, showError, errorMessage, disabled } = useField<number | null>({ path, validate });
  const [draft, setDraft] = useState<string | null>(null);
  const id = "field-" + path.replaceAll(".", "__");
  const error = value === 0 ? invalid : showError ? errorMessage : null;
  return (
    <div className="field-type text">
      <label className="field-label" htmlFor={id}>{String(field.label)}</label>
      <div className="field-type__wrap">
        <input
          id={id} type="text" inputMode="decimal" autoComplete="off"
          readOnly={readOnly || disabled}
          aria-invalid={!!error} aria-describedby={id + "-help"}
          value={draft ?? formatQuote(value)}
          onFocus={event => {
            if (draft === null) event.target.select();
          }}
          onChange={event => {
            const text = event.target.value;
            setDraft(text);
            setValue(parseQuote(text));
          }}
          onBlur={() => {
            if (value !== 0) setDraft(null);
          }}
        />
      </div>
      <div id={id + "-help"} className="field-description">
        {error ? <span role="alert" style={{ color: "var(--theme-error-600)" }}>{error}</span> : String(field.admin?.description)}
      </div>
    </div>
  );
};

export function QuoteCell({ cellData }: { cellData?: number }) {
  return <span>{formatQuote(cellData)}</span>;
}
