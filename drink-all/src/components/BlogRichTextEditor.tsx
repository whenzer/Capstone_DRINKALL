import React from 'react';
import { useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { TextStyle } from '@tiptap/extension-text-style';
import { Color } from '@tiptap/extension-color';
import { Image } from '@tiptap/extension-image';
import { RichTextEditor } from '@mantine/tiptap';
import { Popover, Button, SimpleGrid } from '@mantine/core';
import { Extension } from '@tiptap/core';

// Simple ErrorBoundary to prevent editor runtime errors from crashing the app
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: Error | null }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    // Log error; in a real app you might report this to an error service
    console.error('RichTextEditor error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: 12, borderRadius: 8, background: '#fff6f6', color: '#6b0219' }}>
          <strong>Editor failed to load.</strong>
          <div style={{ marginTop: 8 }}>You can continue using the fallback editor below.</div>
          {this.props.children}
        </div>
      );
    }
    return this.props.children;
  }
}

// Custom Color Picker component that renders within modal boundaries
const CustomColorPicker: React.FC<{ editor: any }> = ({ editor }) => {
  const colors = [
    '#25262b',
    '#868e96',
    '#fa5252',
    '#e64980',
    '#be4bdb',
    '#7950f2',
    '#4c6ef5',
    '#228be6',
    '#15aabf',
    '#12b886',
    '#40c057',
    '#82c91e',
    '#fab005',
    '#fd7e14',
  ];

  return (
    <Popover width={200} position="bottom" shadow="md" withinPortal={false}>
      <Popover.Target>
        <Button
          variant="subtle"
          size="xs"
          style={{
            border: '1px solid #ccc',
            borderRadius: 4,
            background: 'white',
            color: '#333',
            padding: '4px 8px',
            fontSize: '14px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '4px'
          }}
        >
          🎨 Color
        </Button>
      </Popover.Target>
      <Popover.Dropdown>
        <SimpleGrid cols={7} spacing={4}>
          {colors.map((color) => (
            <button
              key={color}
              type="button"
              onClick={() => editor?.chain().focus().setColor(color).run()}
              style={{
                width: 24,
                height: 24,
                borderRadius: 4,
                backgroundColor: color,
                border: '2px solid #fff',
                boxShadow: '0 0 0 1px #ccc',
                cursor: 'pointer',
              }}
              title={`Set color to ${color}`}
            />
          ))}
        </SimpleGrid>
      </Popover.Dropdown>
    </Popover>
  );
};

// Font size extension: stores font-size on textStyle mark
const FontSize = Extension.create({
  name: 'fontSize',

  addOptions() {
    return { types: ['textStyle'] };
  },

  addGlobalAttributes() {
    return [
      {
        types: this.options.types,
        attributes: {
          fontSize: {
            default: null,
            parseHTML: (el: HTMLElement) => el.style.fontSize || null,
            renderHTML: (attrs: Record<string, any>) => {
              if (!attrs.fontSize) return {};
              return { style: `font-size: ${attrs.fontSize}` };
            },
          },
        },
      },
    ];
  },

  addCommands() {
    return {
      setFontSize:
        (size: string) =>
        ({ chain }: { chain: any }) =>
          chain().setMark('textStyle', { fontSize: size }).run(),
      unsetFontSize:
        () =>
        ({ chain }: { chain: any }) =>
          chain().setMark('textStyle', { fontSize: null }).run(),
    };
  },
});

// Font family extension: stores font-family on textStyle mark
const FontFamily = Extension.create({
  name: 'fontFamily',

  addOptions() {
    return { types: ['textStyle'] };
  },

  addGlobalAttributes() {
    return [
      {
        types: this.options.types,
        attributes: {
          fontFamily: {
            default: null,
            parseHTML: (el: HTMLElement) => el.style.fontFamily || null,
            renderHTML: (attrs: Record<string, any>) => {
              if (!attrs.fontFamily) return {};
              return { style: `font-family: ${attrs.fontFamily}` };
            },
          },
        },
      },
    ];
  },

  addCommands() {
    return {
      setFontFamily:
        (family: string) =>
        ({ chain }: { chain: any }) =>
          chain().setMark('textStyle', { fontFamily: family }).run(),
      unsetFontFamily:
        () =>
        ({ chain }: { chain: any }) =>
          chain().setMark('textStyle', { fontFamily: null }).run(),
    };
  },
});

interface BlogRichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  minHeight?: number;
  className?: string;
}

const BlogRichTextEditor: React.FC<BlogRichTextEditorProps> = ({
  value,
  onChange,
  placeholder = 'Type here...',
  minHeight = 200,
  className = '',
}) => {
  // File input ref for image uploads
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  // Initialize the editor with requested extensions
  const editor = useEditor({
    extensions: [StarterKit, TextStyle, Color, FontSize, FontFamily, Image],
    content: value || `<p>${placeholder}</p>`,
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
    editorProps: {
      attributes: {
        style: `min-height: ${minHeight}px;`,
      },
    },
  });

  // Handle image file selection
  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && editor) {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        editor.chain().focus().setImage({ src: result }).run();
      };
      reader.readAsDataURL(file);
    }
    // Reset the input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Font size and font family options
  const fontSizes = ['12px', '14px', '16px', '20px', '24px', '32px'];
  const fontFamilies = [
    { label: 'Arial', value: 'Arial, sans-serif' },
    { label: 'Times New Roman', value: 'Times New Roman, serif' },
    { label: 'Courier New', value: 'Courier New, monospace' },
    { label: 'Roboto', value: 'Roboto, sans-serif' },
  ];

  return (
    <div className={`blog-rich-text-editor ${className}`}>
      <ErrorBoundary>
        {editor ? (
          <div style={{ position: 'relative', zIndex: 1100 }}>
            <RichTextEditor editor={editor}>
              <RichTextEditor.Toolbar>
                {/* Basic text formatting */}
              <RichTextEditor.ControlsGroup>
                <RichTextEditor.Bold />
                <RichTextEditor.Italic />
                <RichTextEditor.Underline />
              </RichTextEditor.ControlsGroup>

              {/* Headings */}
              <RichTextEditor.ControlsGroup>
                <RichTextEditor.H1 />
                <RichTextEditor.H2 />
                <RichTextEditor.H3 />
                <RichTextEditor.H4 />
              </RichTextEditor.ControlsGroup>

              {/* Lists */}
              <RichTextEditor.ControlsGroup>
                <RichTextEditor.BulletList />
                <RichTextEditor.OrderedList />
              </RichTextEditor.ControlsGroup>

              {/* Links */}
              <RichTextEditor.ControlsGroup>
                <RichTextEditor.Link />
              </RichTextEditor.ControlsGroup>

              {/* Image */}
              <RichTextEditor.ControlsGroup>
                <div style={{ display: 'flex', gap: '4px' }}>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    style={{
                      padding: '4px 8px',
                      border: '1px solid #ccc',
                      borderRadius: 4,
                      background: 'white',
                      cursor: 'pointer',
                      fontSize: '14px'
                    }}
                    title="Upload Image"
                  >
                    📁 Upload
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const url = window.prompt('Enter image URL:');
                      if (url) {
                        editor?.chain().focus().setImage({ src: url }).run();
                      }
                    }}
                    style={{
                      padding: '4px 8px',
                      border: '1px solid #ccc',
                      borderRadius: 4,
                      background: 'white',
                      cursor: 'pointer',
                      fontSize: '14px'
                    }}
                    title="Insert Image by URL"
                  >
                    🌐 URL
                  </button>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  style={{ display: 'none' }}
                />
              </RichTextEditor.ControlsGroup>

              {/* Color picker (Custom - renders within modal) */}
              <RichTextEditor.ControlsGroup>
                <CustomColorPicker editor={editor} />
              </RichTextEditor.ControlsGroup>

              {/* Font size selector */}
              <RichTextEditor.ControlsGroup>
                <select
                  defaultValue=""
                  onChange={(e) => {
                    const val = e.target.value;
                    if (!val) return;
                    editor?.chain().focus().setFontSize(val).run();
                    e.currentTarget.value = '';
                  }}
                  aria-label="Font size"
                  style={{ padding: '4px 8px', borderRadius: 6 }}
                >
                  <option value="">Font size</option>
                  {fontSizes.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </RichTextEditor.ControlsGroup>

              {/* Font family selector */}
              <RichTextEditor.ControlsGroup>
                <select
                  defaultValue=""
                  onChange={(e) => {
                    const val = e.target.value;
                    if (!val) return;
                    editor?.chain().focus().setFontFamily(val).run();
                    e.currentTarget.value = '';
                  }}
                  aria-label="Font family"
                  style={{ padding: '4px 8px', borderRadius: 6 }}
                >
                  <option value="">Font family</option>
                  {fontFamilies.map((f) => (
                    <option key={f.value} value={f.value}>
                      {f.label}
                    </option>
                  ))}
                </select>
              </RichTextEditor.ControlsGroup>

              {/* Clear formatting */}
              <RichTextEditor.ControlsGroup>
                <RichTextEditor.ClearFormatting />
              </RichTextEditor.ControlsGroup>
            </RichTextEditor.Toolbar>

            <RichTextEditor.Content
              style={{ padding: 16, minHeight: `${Math.max(100, minHeight)}px` }}
            />
          </RichTextEditor>
          </div>
        ) : (
          <div>
            <textarea
              aria-label="Fallback editor"
              placeholder={placeholder}
              defaultValue={value}
              onChange={(e) => onChange(e.target.value)}
              style={{ width: '100%', minHeight: minHeight, padding: 12 }}
            />
            <div style={{ marginTop: 8, color: '#666', fontSize: 13 }}>
              Rich editor loading... using fallback textarea
            </div>
          </div>
        )}
      </ErrorBoundary>
    </div>
  );
};

export default BlogRichTextEditor;