"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  List,
  ListOrdered,
  Quote,
  Link as LinkIcon,
  Image as ImageIcon,
  Undo2,
  Redo2,
  RemoveFormatting,
  Type,
  Highlighter,
} from "lucide-react";

interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  minHeight?: number;
}

export function looksLikeHtml(text: string | undefined | null): boolean {
  if (!text) return false;
  return /<\/?(p|div|br|strong|b|em|i|u|s|h[1-6]|ul|ol|li|blockquote|a|img|span|font)\b[^>]*>/i.test(text);
}

export function sanitizeHtml(html: string): string {
  if (!html) return "";
  return html
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, "")
    .replace(/<(iframe|object|embed)[\s\S]*?>[\s\S]*?<\/\1>/gi, "")
    .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/javascript:/gi, "");
}

export const RICH_PROSE_CLS =
  "select-text text-sm text-zinc-800 dark:text-zinc-200 leading-relaxed " +
  "[&_h2]:text-lg [&_h2]:font-bold [&_h2]:mt-3 [&_h2]:mb-1.5 [&_h2]:text-zinc-900 dark:[&_h2]:text-zinc-50 " +
  "[&_h3]:text-base [&_h3]:font-bold [&_h3]:mt-2.5 [&_h3]:mb-1 [&_h3]:text-zinc-900 dark:[&_h3]:text-zinc-100 " +
  "[&_p]:my-1.5 " +
  "[&_ul]:list-disc [&_ul]:pl-5 [&_ul]:my-1.5 [&_ul]:space-y-0.5 " +
  "[&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:my-1.5 [&_ol]:space-y-0.5 " +
  "[&_blockquote]:border-l-4 [&_blockquote]:border-emerald-500 [&_blockquote]:pl-3 [&_blockquote]:py-0.5 [&_blockquote]:my-2 [&_blockquote]:italic [&_blockquote]:text-zinc-600 dark:[&_blockquote]:text-zinc-400 " +
  "[&_a]:text-emerald-600 dark:[&_a]:text-emerald-400 [&_a]:underline " +
  "[&_img]:max-w-full [&_img]:rounded-xl [&_img]:my-2";

const TEXT_COLORS = ["#18181b", "#059669", "#0284c7", "#d97706", "#dc2626", "#7c3aed"];
const HIGHLIGHT_COLORS = ["transparent", "#fef08a", "#bbf7d0", "#bae6fd", "#fecdd3"];

export default function RichTextEditor({
  value,
  onChange,
  placeholder = "Nhập nội dung chi tiết bài viết...",
  minHeight = 220,
}: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const [blockTag, setBlockTag] = useState("P");
  const [fontSize, setFontSize] = useState("3");
  const [showTextColors, setShowTextColors] = useState(false);
  const [showBgColors, setShowBgColors] = useState(false);

  // Đồng bộ giá trị từ props vào DOM khi mở modal hoặc chuyển bài viết
  useEffect(() => {
    const el = editorRef.current;
    if (!el) return;
    if (el.innerHTML !== (value || "")) {
      el.innerHTML = value || "";
    }
  }, [value]);

  const emitChange = () => {
    const el = editorRef.current;
    if (!el) return;
    const html = el.innerHTML;
    // Nếu chỉ còn thẻ rỗng thì trả về chuỗi rỗng
    const textOnly = el.textContent?.trim() ?? "";
    if (!textOnly && !/<img\b/i.test(html)) {
      onChange("");
    } else {
      onChange(sanitizeHtml(html));
    }
  };

  const exec = (cmd: string, arg?: string) => {
    editorRef.current?.focus();
    document.execCommand(cmd, false, arg);
    emitChange();
  };

  const handleInsertLink = () => {
    const url = window.prompt("Nhập đường dẫn liên kết (URL):", "https://");
    if (url && url.trim()) {
      exec("createLink", url.trim());
    }
  };

  const handleInsertImage = () => {
    const url = window.prompt("Nhập đường dẫn ảnh (Image URL):", "https://");
    if (url && url.trim()) {
      exec("insertImage", url.trim());
    }
  };

  const ToolBtn = ({
    onClick,
    title,
    children,
  }: {
    onClick: () => void;
    title: string;
    children: React.ReactNode;
  }) => (
    <button
      type="button"
      title={title}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className="p-1.5 rounded-lg text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200/70 dark:hover:bg-zinc-700/70 hover:text-zinc-900 dark:hover:text-white transition-colors cursor-pointer"
    >
      {children}
    </button>
  );

  return (
    <div className="rounded-2xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 overflow-visible shadow-2xs">
      {/* Thanh công cụ kiểu Microsoft Word */}
      <div className="flex flex-wrap items-center gap-1 px-2.5 py-2 border-b border-zinc-200 dark:border-zinc-700 bg-zinc-50/90 dark:bg-zinc-800/80 rounded-t-2xl">
        {/* Hoàn tác / Làm lại */}
        <ToolBtn title="Hoàn tác (Ctrl+Z)" onClick={() => exec("undo")}>
          <Undo2 className="w-3.5 h-3.5" />
        </ToolBtn>
        <ToolBtn title="Làm lại (Ctrl+Y)" onClick={() => exec("redo")}>
          <Redo2 className="w-3.5 h-3.5" />
        </ToolBtn>

        <div className="w-px h-4 bg-zinc-300 dark:bg-zinc-600 mx-1" />

        {/* Kiểu đoạn / Tiêu đề */}
        <select
          title="Kiểu văn bản"
          value={blockTag}
          onChange={(e) => {
            const val = e.target.value;
            setBlockTag(val);
            exec("formatBlock", val);
          }}
          className="px-2 py-1 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-[11px] font-semibold text-zinc-700 dark:text-zinc-200 focus:outline-hidden cursor-pointer"
        >
          <option value="P">Đoạn văn</option>
          <option value="H2">Tiêu đề lớn</option>
          <option value="H3">Tiêu đề nhỏ</option>
          <option value="BLOCKQUOTE">Trích dẫn</option>
        </select>

        {/* Cỡ chữ */}
        <select
          title="Cỡ chữ"
          value={fontSize}
          onChange={(e) => {
            const val = e.target.value;
            setFontSize(val);
            exec("fontSize", val);
          }}
          className="px-2 py-1 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-[11px] font-semibold text-zinc-700 dark:text-zinc-200 focus:outline-hidden cursor-pointer"
        >
          <option value="2">Nhỏ</option>
          <option value="3">Vừa</option>
          <option value="4">Lớn</option>
          <option value="5">Rất lớn</option>
        </select>

        <div className="w-px h-4 bg-zinc-300 dark:bg-zinc-600 mx-1" />

        {/* In đậm, In nghiêng, Gạch chân, Gạch ngang */}
        <ToolBtn title="In đậm (Ctrl+B)" onClick={() => exec("bold")}>
          <Bold className="w-3.5 h-3.5" />
        </ToolBtn>
        <ToolBtn title="In nghiêng (Ctrl+I)" onClick={() => exec("italic")}>
          <Italic className="w-3.5 h-3.5" />
        </ToolBtn>
        <ToolBtn title="Gạch chân (Ctrl+U)" onClick={() => exec("underline")}>
          <Underline className="w-3.5 h-3.5" />
        </ToolBtn>
        <ToolBtn title="Gạch ngang" onClick={() => exec("strikeThrough")}>
          <Strikethrough className="w-3.5 h-3.5" />
        </ToolBtn>

        {/* Màu chữ */}
        <div className="relative">
          <ToolBtn
            title="Màu chữ"
            onClick={() => {
              setShowTextColors((p) => !p);
              setShowBgColors(false);
            }}
          >
            <Type className="w-3.5 h-3.5" />
          </ToolBtn>
          {showTextColors && (
            <div className="absolute left-0 top-full mt-1 p-1.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 shadow-lg flex items-center gap-1 z-30">
              {TEXT_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    exec("foreColor", c);
                    setShowTextColors(false);
                  }}
                  className="w-5 h-5 rounded-full border border-zinc-200 dark:border-zinc-700 cursor-pointer hover:scale-110 transition-transform"
                  style={{ backgroundColor: c }}
                  title={c}
                />
              ))}
            </div>
          )}
        </div>

        {/* Tô màu nền chữ */}
        <div className="relative">
          <ToolBtn
            title="Tô màu nổi (Highlight)"
            onClick={() => {
              setShowBgColors((p) => !p);
              setShowTextColors(false);
            }}
          >
            <Highlighter className="w-3.5 h-3.5" />
          </ToolBtn>
          {showBgColors && (
            <div className="absolute left-0 top-full mt-1 p-1.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 shadow-lg flex items-center gap-1 z-30">
              {HIGHLIGHT_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    exec("hiliteColor", c);
                    setShowBgColors(false);
                  }}
                  className="w-5 h-5 rounded-full border border-zinc-300 dark:border-zinc-600 cursor-pointer hover:scale-110 transition-transform"
                  style={{ backgroundColor: c === "transparent" ? "#ffffff" : c }}
                  title={c === "transparent" ? "Không màu" : c}
                />
              ))}
            </div>
          )}
        </div>

        <div className="w-px h-4 bg-zinc-300 dark:bg-zinc-600 mx-1" />

        {/* Căn lề */}
        <ToolBtn title="Căn trái" onClick={() => exec("justifyLeft")}>
          <AlignLeft className="w-3.5 h-3.5" />
        </ToolBtn>
        <ToolBtn title="Căn giữa" onClick={() => exec("justifyCenter")}>
          <AlignCenter className="w-3.5 h-3.5" />
        </ToolBtn>
        <ToolBtn title="Căn phải" onClick={() => exec("justifyRight")}>
          <AlignRight className="w-3.5 h-3.5" />
        </ToolBtn>
        <ToolBtn title="Căn đều" onClick={() => exec("justifyFull")}>
          <AlignJustify className="w-3.5 h-3.5" />
        </ToolBtn>

        <div className="w-px h-4 bg-zinc-300 dark:bg-zinc-600 mx-1" />

        {/* Danh sách & Trích dẫn */}
        <ToolBtn title="Danh sách dấu chấm" onClick={() => exec("insertUnorderedList")}>
          <List className="w-3.5 h-3.5" />
        </ToolBtn>
        <ToolBtn title="Danh sách đánh số" onClick={() => exec("insertOrderedList")}>
          <ListOrdered className="w-3.5 h-3.5" />
        </ToolBtn>
        <ToolBtn title="Trích dẫn" onClick={() => exec("formatBlock", "BLOCKQUOTE")}>
          <Quote className="w-3.5 h-3.5" />
        </ToolBtn>

        <div className="w-px h-4 bg-zinc-300 dark:bg-zinc-600 mx-1" />

        {/* Chèn Link, Ảnh, Xóa định dạng */}
        <ToolBtn title="Chèn liên kết" onClick={handleInsertLink}>
          <LinkIcon className="w-3.5 h-3.5" />
        </ToolBtn>
        <ToolBtn title="Chèn hình ảnh (URL)" onClick={handleInsertImage}>
          <ImageIcon className="w-3.5 h-3.5" />
        </ToolBtn>
        <ToolBtn title="Xóa định dạng" onClick={() => exec("removeFormat")}>
          <RemoveFormatting className="w-3.5 h-3.5" />
        </ToolBtn>
      </div>

      {/* Vùng soạn thảo trực tiếp */}
      <div className="relative">
        {!value && (
          <div className="pointer-events-none absolute top-3 left-3.5 text-xs text-zinc-400">
            {placeholder}
          </div>
        )}
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          onInput={emitChange}
          onBlur={emitChange}
          style={{ minHeight }}
          className={`px-3.5 py-3 max-h-80 overflow-y-auto thin-scrollbar focus:outline-hidden rounded-b-2xl ${RICH_PROSE_CLS}`}
        />
      </div>
    </div>
  );
}

