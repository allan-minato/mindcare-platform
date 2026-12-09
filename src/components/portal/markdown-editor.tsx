"use client";

import { useEffect, useRef } from "react";
import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Markdown } from "@tiptap/markdown";
import { Placeholder } from "@tiptap/extensions";

type MarkdownEditorProps = {
  /** Conteúdo em Markdown (é o que fica salvo no banco). */
  value: string;
  onChange: (markdown: string) => void;
  placeholder?: string;
  id?: string;
  ariaLabel?: string;
  /** Bloco (parágrafo, título, lista…) onde está o cursor, a partir de 0. */
  onActiveBlock?: (index: number | null) => void;
};

/**
 * O renderizador do site não usa escapes de Markdown: um "\[" apareceria com
 * a barra. Aqui as barras de escape saem e o texto fica como o site espera.
 */
function toSiteMarkdown(markdown: string): string {
  return markdown.replace(/\\([\\`*_{}[\]()#+\-.!>|~])/g, "$1");
}

/**
 * Editor visual (sem símbolos à vista) que lê e grava Markdown. Só oferece o
 * que o site sabe exibir: títulos, negrito, itálico, listas, citação e link.
 */
export function MarkdownEditor({
  value,
  onChange,
  placeholder = "Escreva aqui…",
  id,
  ariaLabel = "Texto do artigo",
  onActiveBlock,
}: MarkdownEditorProps) {
  // Último Markdown que o editor emitiu: evita reaplicar o próprio texto.
  const lastEmitted = useRef(value);
  // O editor guarda os callbacks da 1ª renderização: lê sempre o atual.
  const activeBlockRef = useRef(onActiveBlock);
  useEffect(() => {
    activeBlockRef.current = onActiveBlock;
  }, [onActiveBlock]);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        code: false,
        codeBlock: false,
        strike: false,
        underline: false,
        link: {
          openOnClick: false,
          autolink: true,
          defaultProtocol: "https",
        },
      }),
      Markdown,
      Placeholder.configure({ placeholder }),
    ],
    content: value,
    contentType: "markdown",
    editorProps: {
      attributes: {
        class: "mc-md-editor-content",
        "aria-label": ariaLabel,
        ...(id ? { id } : {}),
      },
    },
    onSelectionUpdate: ({ editor: current }) => {
      activeBlockRef.current?.(current.state.selection.$from.index(0));
    },
    onFocus: ({ editor: current }) => {
      activeBlockRef.current?.(current.state.selection.$from.index(0));
    },
    onUpdate: ({ editor: current }) => {
      const markdown = toSiteMarkdown(current.getMarkdown());
      lastEmitted.current = markdown;
      onChange(markdown);
    },
  });

  // Mudanças de fora (modelo inserido, Descartar): atualiza o editor.
  useEffect(() => {
    if (!editor || value === lastEmitted.current) {
      return;
    }
    lastEmitted.current = value;
    editor.commands.setContent(value, { contentType: "markdown", emitUpdate: false });
  }, [editor, value]);

  const active = useEditorState({
    editor,
    selector: ({ editor: current }) => ({
      h2: current?.isActive("heading", { level: 2 }) ?? false,
      h3: current?.isActive("heading", { level: 3 }) ?? false,
      bold: current?.isActive("bold") ?? false,
      italic: current?.isActive("italic") ?? false,
      bullet: current?.isActive("bulletList") ?? false,
      ordered: current?.isActive("orderedList") ?? false,
      quote: current?.isActive("blockquote") ?? false,
      link: current?.isActive("link") ?? false,
    }),
  });

  function setLink() {
    if (!editor) return;
    if (editor.isActive("link")) {
      editor.chain().focus().unsetLink().run();
      return;
    }
    const url = window.prompt("Endereço do link (ex.: https://…)", "https://");
    if (!url || url === "https://") return;
    editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
  }

  const tools: Array<{ key: string; label: string; title: string; on?: boolean; run: () => void }> = editor
    ? [
        { key: "h2", label: "Título", title: "Título de seção", on: active?.h2, run: () => editor.chain().focus().toggleHeading({ level: 2 }).run() },
        { key: "h3", label: "Subtítulo", title: "Subtítulo", on: active?.h3, run: () => editor.chain().focus().toggleHeading({ level: 3 }).run() },
        { key: "bold", label: "N", title: "Negrito", on: active?.bold, run: () => editor.chain().focus().toggleBold().run() },
        { key: "italic", label: "I", title: "Itálico", on: active?.italic, run: () => editor.chain().focus().toggleItalic().run() },
        { key: "list", label: "Lista", title: "Lista com marcadores", on: active?.bullet, run: () => editor.chain().focus().toggleBulletList().run() },
        { key: "ordered", label: "1. Lista", title: "Lista numerada", on: active?.ordered, run: () => editor.chain().focus().toggleOrderedList().run() },
        { key: "quote", label: "Citação", title: "Citação em destaque", on: active?.quote, run: () => editor.chain().focus().toggleBlockquote().run() },
        { key: "link", label: "Link", title: active?.link ? "Remover link" : "Inserir link", on: active?.link, run: setLink },
      ]
    : [];

  return (
    <div className="mc-md-editor">
      <div className="blog-toolbar" role="toolbar" aria-label="Formatação do texto">
        {tools.map((tool) => (
          <button
            key={tool.key}
            type="button"
            title={tool.title}
            aria-pressed={tool.on ?? false}
            className={`blog-tool blog-tool-${tool.key}`}
            onMouseDown={(event) => event.preventDefault()}
            onClick={tool.run}
          >
            {tool.label}
          </button>
        ))}
      </div>
      <EditorContent editor={editor} />
    </div>
  );
}
