"use client";
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import Link from '@tiptap/extension-link';
import CodeBlockLowlight from '@tiptap/extension-code-block-lowlight';
import { lowlight } from 'lowlight';
import { useCallback } from 'react';

/**
 * TipTap Rich Text Editor Component
 * Full-featured editor with markdown support, code highlighting, and image insertion
 */

export default function RichTextEditor({ content, onChange, placeholder = 'Start writing...' }) {
    const editor = useEditor({
        extensions: [
            StarterKit.configure({
                codeBlock: false, // We'll use CodeBlockLowlight instead
            }),
            Image.configure({
                HTMLAttributes: {
                    class: 'rounded-lg max-w-full h-auto',
                },
            }),
            Link.configure({
                openOnClick: false,
                HTMLAttributes: {
                    class: 'text-primary hover:underline',
                },
            }),
            CodeBlockLowlight.configure({
                lowlight,
            }),
        ],
        content,
        editorProps: {
            attributes: {
                class: 'prose prose-invert max-w-none focus:outline-none min-h-[400px] p-4',
            },
        },
        onUpdate: ({ editor }) => {
            onChange(editor.getHTML());
        },
    });

    const addImage = useCallback(() => {
        const url = window.prompt('Enter image URL:');
        if (url && editor) {
            editor.chain().focus().setImage({ src: url }).run();
        }
    }, [editor]);

    const setLink = useCallback(() => {
        const previousUrl = editor?.getAttributes('link').href;
        const url = window.prompt('Enter URL:', previousUrl);

        if (url === null) return;

        if (url === '') {
            editor?.chain().focus().extendMarkRange('link').unsetLink().run();
            return;
        }

        editor?.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
    }, [editor]);

    if (!editor) {
        return null;
    }

    return (
        <div className="border border-gray-700 rounded-lg overflow-hidden bg-gray-800/50">
            {/* Toolbar */}
            <div className="flex flex-wrap gap-1 p-2 border-b border-gray-700 bg-gray-900/50">
                <button
                    onClick={() => editor.chain().focus().toggleBold().run()}
                    className={`px-3 py-1 rounded text-sm ${editor.isActive('bold') ? 'bg-primary text-white' : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                        }`}
                    type="button"
                >
                    <strong>B</strong>
                </button>

                <button
                    onClick={() => editor.chain().focus().toggleItalic().run()}
                    className={`px-3 py-1 rounded text-sm ${editor.isActive('italic') ? 'bg-primary text-white' : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                        }`}
                    type="button"
                >
                    <em>I</em>
                </button>

                <button
                    onClick={() => editor.chain().focus().toggleStrike().run()}
                    className={`px-3 py-1 rounded text-sm ${editor.isActive('strike') ? 'bg-primary text-white' : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                        }`}
                    type="button"
                >
                    <s>S</s>
                </button>

                <div className="w-px h-6 bg-gray-700 mx-1"></div>

                <button
                    onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
                    className={`px-3 py-1 rounded text-sm ${editor.isActive('heading', { level: 1 }) ? 'bg-primary text-white' : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                        }`}
                    type="button"
                >
                    H1
                </button>

                <button
                    onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
                    className={`px-3 py-1 rounded text-sm ${editor.isActive('heading', { level: 2 }) ? 'bg-primary text-white' : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                        }`}
                    type="button"
                >
                    H2
                </button>

                <button
                    onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
                    className={`px-3 py-1 rounded text-sm ${editor.isActive('heading', { level: 3 }) ? 'bg-primary text-white' : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                        }`}
                    type="button"
                >
                    H3
                </button>

                <div className="w-px h-6 bg-gray-700 mx-1"></div>

                <button
                    onClick={() => editor.chain().focus().toggleBulletList().run()}
                    className={`px-3 py-1 rounded text-sm ${editor.isActive('bulletList') ? 'bg-primary text-white' : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                        }`}
                    type="button"
                >
                    • List
                </button>

                <button
                    onClick={() => editor.chain().focus().toggleOrderedList().run()}
                    className={`px-3 py-1 rounded text-sm ${editor.isActive('orderedList') ? 'bg-primary text-white' : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                        }`}
                    type="button"
                >
                    1. List
                </button>

                <button
                    onClick={() => editor.chain().focus().toggleCodeBlock().run()}
                    className={`px-3 py-1 rounded text-sm ${editor.isActive('codeBlock') ? 'bg-primary text-white' : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                        }`}
                    type="button"
                >
                    {'</>'}
                </button>

                <div className="w-px h-6 bg-gray-700 mx-1"></div>

                <button
                    onClick={setLink}
                    className={`px-3 py-1 rounded text-sm ${editor.isActive('link') ? 'bg-primary text-white' : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                        }`}
                    type="button"
                >
                    🔗 Link
                </button>

                <button
                    onClick={addImage}
                    className="px-3 py-1 rounded text-sm bg-gray-800 text-gray-300 hover:bg-gray-700"
                    type="button"
                >
                    🖼️ Image
                </button>

                <div className="w-px h-6 bg-gray-700 mx-1"></div>

                <button
                    onClick={() => editor.chain().focus().undo().run()}
                    disabled={!editor.can().undo()}
                    className="px-3 py-1 rounded text-sm bg-gray-800 text-gray-300 hover:bg-gray-700 disabled:opacity-50"
                    type="button"
                >
                    ↶ Undo
                </button>

                <button
                    onClick={() => editor.chain().focus().redo().run()}
                    disabled={!editor.can().redo()}
                    className="px-3 py-1 rounded text-sm bg-gray-800 text-gray-300 hover:bg-gray-700 disabled:opacity-50"
                    type="button"
                >
                    ↷ Redo
                </button>
            </div>

            {/* Editor Content */}
            <EditorContent editor={editor} />
        </div>
    );
}
