/** DOM helpers for plain-text-only contenteditable with character offsets. */

export type Offsets = { start: number; end: number } | null;

function isInside(root: HTMLElement, node: Node | null): boolean {
  return Boolean(node && (node === root || root.contains(node)));
}

export function getSelectionOffsets(root: HTMLElement): Offsets {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0) return null;
  const range = sel.getRangeAt(0);
  if (!isInside(root, range.startContainer) || !isInside(root, range.endContainer)) return null;

  const startRange = document.createRange();
  startRange.selectNodeContents(root);
  startRange.setEnd(range.startContainer, range.startOffset);
  const start = startRange.toString().length;

  const endRange = document.createRange();
  endRange.selectNodeContents(root);
  endRange.setEnd(range.endContainer, range.endOffset);
  const end = endRange.toString().length;

  return start === end ? null : { start, end };
}

export function getSelectionRect(root: HTMLElement): DOMRect | null {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0) return null;
  const rect = sel.getRangeAt(0).getBoundingClientRect();
  if (!rect.width && !rect.height) return null;
  return rect;
}

function locate(root: HTMLElement, target: number): { node: Text; offset: number } {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let cursor = 0;
  let node = walker.nextNode() as Text | null;
  while (node) {
    const len = node.data.length;
    if (target <= cursor + len) {
      return { node, offset: Math.max(0, target - cursor) };
    }
    cursor += len;
    node = walker.nextNode() as Text | null;
  }
  return { node: document.createTextNode(""), offset: 0 };
}

export function setSelectionOffsets(root: HTMLElement, start: number, end: number): void {
  const a = locate(root, start);
  const b = locate(root, end);
  if (!a.node.parentNode) root.appendChild(a.node);
  if (!b.node.parentNode) root.appendChild(b.node);
  const range = document.createRange();
  range.setStart(a.node, a.offset);
  range.setEnd(b.node, b.offset);
  const sel = window.getSelection();
  sel?.removeAllRanges();
  sel?.addRange(range);
}

export function insertPlainText(root: HTMLElement, text: string): void {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0) return;
  const range = sel.getRangeAt(0);
  if (!isInside(root, range.startContainer)) return;
  range.deleteContents();
  const node = document.createTextNode(text);
  range.insertNode(node);
  range.setStartAfter(node);
  range.collapse(true);
  sel.removeAllRanges();
  sel.addRange(range);
}
