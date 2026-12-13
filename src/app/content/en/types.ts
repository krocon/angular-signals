/**
 * English overlay for one catalog entry. Only the human-readable text is translated;
 * ids, names, types, signatures, imports and structure come from the German base entry.
 * Missing optional fields fall back to the German base.
 */
export interface EntryEn {
  summary: string;
  purpose: string[];
  /** Labels of `signatures`, by index (only where the base entry has a label). */
  signatureLabels?: (string | undefined)[];
  /** Parameter descriptions by parameter `name`. */
  params: Record<string, string>;
  returns: string;
  /** Descriptions of `inputs`, by input `name`. */
  inputs: Record<string, string>;
  /** Descriptions of `outputs`, by output `name`. */
  outputs: Record<string, string>;
  whenUseful: string[];
  onChange: string;
  pitfalls: string[];
  /** Same order and length as the base `comparison`; `code` only if the base code contains German text. */
  comparison?: { title: string; text: string; code?: string }[];
  notes?: string[];
  /** Search tags, same length as the base; translate German tags, keep technical ones. */
  tags?: string[];
  /** English version of `compatibility.statement`. */
  compatStatement?: string;
  /** Only if the base sample contains German comments or UI text. */
  code?: { ts?: string; html?: string };
  /** Labels of entry-specific links, by url (only German labels). */
  linkLabels?: Record<string, string>;
}

export type EnMap = Record<string, EntryEn>;
