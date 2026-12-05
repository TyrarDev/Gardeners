"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useLiveLanguage } from "@/stores/useLanguageStore";

interface CompiledPattern {
  regex: RegExp;
  tokenNames: string[];
  template: string;
}

interface CompiledPack {
  exact: Record<string, string>;
  patterns: CompiledPattern[];
}

const SKIP_TAGS = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "CODE", "PRE", "SVG", "TEXTAREA"]);

const textNodeRegistry = new WeakMap<Text, { rawVi: string; lastRendered: string }>();
const attrRegistry = new WeakMap<
  Element,
  { placeholder?: { rawVi: string; lastRendered: string }; title?: { rawVi: string; lastRendered: string } }
>();

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function compileDictionary(translations: Record<string, string>): CompiledPack {
  const exact: Record<string, string> = {};
  const patterns: CompiledPattern[] = [];

  for (const [rawKey, rawVal] of Object.entries(translations)) {
    const key = rawKey.trim();
    const val = typeof rawVal === "string" ? rawVal.trim() : "";
    if (!key || !val) continue;

    if (key.includes("{n}") || key.includes("{price}")) {
      const tokenNames: string[] = [];
      const parts = key.split(/(\{n\}|\{price\})/g);
      const regexBody = parts
        .map((part) => {
          if (part === "{n}") {
            tokenNames.push("{n}");
            return "(\\d[\\d.,]*)";
          }
          if (part === "{price}") {
            tokenNames.push("{price}");
            return "(.+?)";
          }
          return escapeRegex(part);
        })
        .join("");

      try {
        patterns.push({
          regex: new RegExp(`^${regexBody}$`, "i"),
          tokenNames,
          template: val,
        });
      } catch {
        exact[key] = val;
      }
    } else {
      exact[key] = val;
    }
  }

  return { exact, patterns };
}

function translateString(raw: string, compiled: CompiledPack): string {
  const trimmed = raw.replace(/\s+/g, " ").trim();
  if (!trimmed) return raw;

  const leading = raw.match(/^\s*/)?.[0] ?? "";
  const trailing = raw.match(/\s*$/)?.[0] ?? "";

  if (compiled.exact[trimmed]) {
    return `${leading}${compiled.exact[trimmed]}${trailing}`;
  }

  for (const p of compiled.patterns) {
    const m = trimmed.match(p.regex);
    if (m) {
      let out = p.template;
      p.tokenNames.forEach((tok, idx) => {
        out = out.replace(tok, m[idx + 1] ?? "");
      });
      return `${leading}${out}${trailing}`;
    }
  }

  return raw;
}

function shouldSkipElement(el: Element | null): boolean {
  if (!el) return true;
  if (SKIP_TAGS.has(el.tagName)) return true;
  if (el.closest("[data-no-i18n]")) return true;
  return false;
}

function restoreVietnameseDOM(root: Node) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let node: Node | null;
  while ((node = walker.nextNode())) {
    const textNode = node as Text;
    const rec = textNodeRegistry.get(textNode);
    if (rec && textNode.nodeValue === rec.lastRendered) {
      textNode.nodeValue = rec.rawVi;
      rec.lastRendered = rec.rawVi;
    }
  }

  if (root instanceof Element || root instanceof Document) {
    const els = root.querySelectorAll("[placeholder], [title]");
    els.forEach((el) => {
      const rec = attrRegistry.get(el);
      if (!rec) return;
      if (rec.placeholder && el.getAttribute("placeholder") === rec.placeholder.lastRendered) {
        el.setAttribute("placeholder", rec.placeholder.rawVi);
        rec.placeholder.lastRendered = rec.placeholder.rawVi;
      }
      if (rec.title && el.getAttribute("title") === rec.title.lastRendered) {
        el.setAttribute("title", rec.title.rawVi);
        rec.title.lastRendered = rec.title.rawVi;
      }
    });
  }
}

function applyTranslationDOM(root: Node, compiled: CompiledPack) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let node: Node | null;
  while ((node = walker.nextNode())) {
    const textNode = node as Text;
    if (shouldSkipElement(textNode.parentElement)) continue;

    const currentVal = textNode.nodeValue ?? "";
    if (!currentVal.trim()) continue;

    const existing = textNodeRegistry.get(textNode);
    let rawVi = currentVal;

    if (existing) {
      // Nếu React vừa render nội dung Tiếng Việt mới khác với bản đã dịch trước đó, cập nhật lại gốc Tiếng Việt
      if (currentVal !== existing.lastRendered) {
        existing.rawVi = currentVal;
      }
      rawVi = existing.rawVi;
    }

    const translated = translateString(rawVi, compiled);
    if (translated !== rawVi || existing) {
      textNodeRegistry.set(textNode, { rawVi, lastRendered: translated });
      if (textNode.nodeValue !== translated) {
        textNode.nodeValue = translated;
      }
    }
  }

  if (root instanceof Element || root instanceof Document) {
    const els = root.querySelectorAll("[placeholder], [title]");
    els.forEach((el) => {
      if (shouldSkipElement(el)) return;
      let rec = attrRegistry.get(el);

      const curPh = el.getAttribute("placeholder");
      if (curPh && curPh.trim()) {
        const rawViPh =
          rec?.placeholder && curPh === rec.placeholder.lastRendered
            ? rec.placeholder.rawVi
            : curPh;
        const nextPh = translateString(rawViPh, compiled);
        if (nextPh !== rawViPh || rec?.placeholder) {
          rec = rec ?? {};
          rec.placeholder = { rawVi: rawViPh, lastRendered: nextPh };
          attrRegistry.set(el, rec);
          if (curPh !== nextPh) el.setAttribute("placeholder", nextPh);
        }
      }

      const curTitle = el.getAttribute("title");
      if (curTitle && curTitle.trim()) {
        const rawViTitle =
          rec?.title && curTitle === rec.title.lastRendered
            ? rec.title.rawVi
            : curTitle;
        const nextTitle = translateString(rawViTitle, compiled);
        if (nextTitle !== rawViTitle || rec?.title) {
          rec = rec ?? {};
          rec.title = { rawVi: rawViTitle, lastRendered: nextTitle };
          attrRegistry.set(el, rec);
          if (curTitle !== nextTitle) el.setAttribute("title", nextTitle);
        }
      }
    });
  }
}

/**
 * Bộ áp dụng ngôn ngữ trực tiếp cho toàn bộ Website (Zero-F5):
 * - Không can thiệp vào khu vực quản trị `/admin` để Admin luôn thao tác chuẩn xác.
 * - Lưu gốc Tiếng Việt qua `WeakMap` nên đổi qua lại giữa Tiếng Việt và các ngôn ngữ mới tức thì 0ms.
 */
export default function LanguageApplier() {
  const pathname = usePathname();
  const { language, languagePacks, hydrateLanguage } = useLiveLanguage();

  useEffect(() => {
    hydrateLanguage();
  }, [hydrateLanguage]);

  useEffect(() => {
    if (typeof document === "undefined") return;

    const isAdminRoute = pathname === "/admin" || pathname?.startsWith("/admin/");
    const activePack =
      !isAdminRoute && language !== "vi"
        ? languagePacks.find((p) => p.code === language && p.enabled)
        : undefined;

    document.documentElement.lang = activePack ? activePack.code : "vi";

    if (!activePack) {
      restoreVietnameseDOM(document.body);
      return;
    }

    const compiled = compileDictionary(activePack.translations);
    let isMutatingSelf = false;
    let rafId: number | null = null;

    const runPass = () => {
      if (isMutatingSelf) return;
      isMutatingSelf = true;
      try {
        applyTranslationDOM(document.body, compiled);
      } finally {
        isMutatingSelf = false;
      }
    };

    runPass();

    const observer = new MutationObserver(() => {
      if (isMutatingSelf) return;
      if (rafId !== null) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        rafId = null;
        runPass();
      });
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
    });

    return () => {
      observer.disconnect();
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [pathname, language, languagePacks]);

  return null;
}
