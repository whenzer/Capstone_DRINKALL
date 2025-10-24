import React from 'react';
import { useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { TextStyle } from '@tiptap/extension-text-style';
import { Color } from '@tiptap/extension-color';
import { Image } from '@tiptap/extension-image';
import { TextAlign } from '@tiptap/extension-text-align';
import { RichTextEditor } from '@mantine/tiptap';
import { Popover, Button, SimpleGrid, ColorPicker, TextInput, Group, Tabs } from '@mantine/core';
import { Extension } from '@tiptap/core';
import Placeholder from '@tiptap/extension-placeholder';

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

// Enhanced Color Picker component with color wheel, hex, RGB, etc.
const CustomColorPicker: React.FC<{ editor: any }> = ({ editor }) => {
  const [color, setColor] = React.useState('#000000');

  const presetColors = [
    '#25262b', '#868e96', '#fa5252', '#e64980', '#be4bdb', '#7950f2',
    '#4c6ef5', '#228be6', '#15aabf', '#12b886', '#40c057', '#82c91e',
    '#fab005', '#fd7e14', '#ffffff', '#f8f9fa', '#e9ecef', '#dee2e6'
  ];

  const applyColor = (newColor: string) => {
    setColor(newColor);
    editor?.chain().setColor(newColor).run();
  };

  const hexToRgb = (hex: string) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16)
    } : null;
  };

  const rgbToHex = (r: number, g: number, b: number) => {
    return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  };

  const rgb = hexToRgb(color);

  return (
    // Open picker above the toolbar so it won’t cover the content
    <Popover width={320} position="top" shadow="md" withinPortal={false} zIndex={1200}>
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
          <div
            style={{
              width: 16,
              height: 16,
              borderRadius: 2,
              backgroundColor: color,
              border: '1px solid #ccc'
            }}
          />
          Font Color
        </Button>
      </Popover.Target>
      <Popover.Dropdown>
        <div style={{ padding: '10px', display: 'flex', flexDirection: 'column', gap: 10, maxHeight: 260, overflowY: 'auto' }}>
          <Tabs defaultValue="picker">
            <Tabs.List>
              <Tabs.Tab value="picker">Picker</Tabs.Tab>
              <Tabs.Tab value="presets">Presets</Tabs.Tab>
              <Tabs.Tab value="inputs">Inputs</Tabs.Tab>
            </Tabs.List>

            <Tabs.Panel value="picker" pt="md">
              <ColorPicker
                value={color}
                onChange={applyColor}
                size="lg"
                withPicker={true}
                swatches={presetColors}
              />
            </Tabs.Panel>

            {/* Presets */}
            <Tabs.Panel value="presets" pt="md">
              <SimpleGrid cols={6} spacing={8}
                style={{ marginTop: 8 }}
              >
                {presetColors.map((c) => (
                  <button
                    key={c}
                    onClick={() => applyColor(c)}
                    style={{
                      width: 24,
                      height: 24,
                      borderRadius: 4,
                      border: '1px solid #ccc',
                      background: c,
                      cursor: 'pointer'
                    }}
                    aria-label={`Choose ${c}`}
                  />
                ))}
              </SimpleGrid>
            </Tabs.Panel>

            {/* Inputs */}
            <Tabs.Panel value="inputs" pt="md">
              <Group grow>
                <TextInput
                  label="HEX"
                  value={color}
                  onChange={(e) => applyColor(e.target.value)}
                />
                <TextInput
                  label="RGB"
                  value={rgb ? `${rgb.r}, ${rgb.g}, ${rgb.b}` : ''}
                  onChange={(e) => {
                    const p = e.target.value.split(',').map(v => parseInt(v.trim(), 10));
                    if (p.length === 3 && p.every(n => !isNaN(n))) {
                      applyColor(rgbToHex(p[0], p[1], p[2]));
                    }
                  }}
                />
              </Group>
            </Tabs.Panel>
          </Tabs>
        </div>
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

// Custom Image extension with sizing support
const ResizableImage = Image.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      width: {
        default: null,
        parseHTML: element => element.getAttribute('width'),
        renderHTML: attributes => {
          if (!attributes.width) return {};
          return { width: attributes.width };
        },
      },
      height: {
        default: null,
        parseHTML: element => element.getAttribute('height'),
        renderHTML: attributes => {
          if (!attributes.height) return {};
          return { height: attributes.height };
        },
      },
    };
  },

  addCommands() {
    return {
      ...this.parent?.(),
      setImageSize: (width: string | number, height?: string | number) => ({ commands }: { commands: any }) => {
        return commands.updateAttributes('image', { width, height });
      },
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
  // Font size input state
  const [fontSizeValue, setFontSizeValue] = React.useState('');

  // Initialize the editor with requested extensions
  const editor = useEditor({
    extensions: [
      StarterKit,
      TextStyle,
      Color,
      FontSize,
      FontFamily,
      TextAlign.configure({
        types: ['heading', 'paragraph'],
        alignments: ['left', 'center', 'right', 'justify'],
      }),
      // Ensure inserted images carry a class we can style for centering and responsiveness
      ResizableImage.configure({
        HTMLAttributes: { class: 'rte-image' }
      }),
      Placeholder.configure({ placeholder })
    ],
    content: value || '',
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
    editorProps: {
      attributes: {
        style: `min-height: ${minHeight}px;`,
      },
    },
  });

  // Ensure image uploads insert with the configured class and reset input afterwards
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
    try { if (fileInputRef.current) fileInputRef.current.value = ''; } catch {}
  };

  // Font family options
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
                        // Insert image by URL; class is provided by Image.configure above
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

              {/* Font Color picker (Custom - renders within modal) */}
              <RichTextEditor.ControlsGroup>
                <CustomColorPicker editor={editor} />
              </RichTextEditor.ControlsGroup>

              {/* Font size input */}
              <RichTextEditor.ControlsGroup>
                <input
                  type="number"
                  placeholder="Font size (px)"
                  min="8"
                  max="72"
                  step="1"
                  value={fontSizeValue}
                  onChange={(e) => setFontSizeValue(e.target.value)}
                  onBlur={() => {
                    const val = fontSizeValue;
                    if (val && parseInt(val) > 0) {
                      editor?.chain().setFontSize(`${val}px`).run();
                      // Keep the value visible
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.currentTarget.blur();
                    }
                  }}
                  aria-label="Font size"
                  style={{
                    padding: '4px 8px',
                    border: '1px solid #ccc',
                    borderRadius: 6,
                    width: '100px',
                    fontSize: '14px',
                    background: 'white'
                  }}
                />
              </RichTextEditor.ControlsGroup>

              {/* Font family selector */}
              <RichTextEditor.ControlsGroup>
                <select
                  defaultValue=""
                  onChange={(e) => {
                    const val = e.target.value;
                    if (!val) return;
                    editor?.chain().setFontFamily(val).run();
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

              {/* Text Alignment */}
              <RichTextEditor.ControlsGroup>
                <button
                  type="button"
                  onClick={() => editor?.chain().setTextAlign('left').run()}
                  className={editor?.isActive({ textAlign: 'left' }) ? 'is-active' : ''}
                  style={{
                    padding: '4px 8px',
                    border: '1px solid #ccc',
                    borderRadius: 4,
                    background: editor?.isActive({ textAlign: 'left' }) ? '#e3f2fd' : 'white',
                    cursor: 'pointer',
                    fontSize: '14px'
                  }}
                  title="Align Left"
                >
                  ⬅️ Left
                </button>
                <button
                  type="button"
                  onClick={() => editor?.chain().setTextAlign('center').run()}
                  className={editor?.isActive({ textAlign: 'center' }) ? 'is-active' : ''}
                  style={{
                    padding: '4px 8px',
                    border: '1px solid #ccc',
                    borderRadius: 4,
                    background: editor?.isActive({ textAlign: 'center' }) ? '#e3f2fd' : 'white',
                    cursor: 'pointer',
                    fontSize: '14px'
                  }}
                  title="Align Center"
                >
                  ⬌ Center
                </button>
                <button
                  type="button"
                  onClick={() => editor?.chain().setTextAlign('right').run()}
                  className={editor?.isActive({ textAlign: 'right' }) ? 'is-active' : ''}
                  style={{
                    padding: '4px 8px',
                    border: '1px solid #ccc',
                    borderRadius: 4,
                    background: editor?.isActive({ textAlign: 'right' }) ? '#e3f2fd' : 'white',
                    cursor: 'pointer',
                    fontSize: '14px'
                  }}
                  title="Align Right"
                >
                  ➡️ Right
                </button>
                <button
                  type="button"
                  onClick={() => editor?.chain().setTextAlign('justify').run()}
                  className={editor?.isActive({ textAlign: 'justify' }) ? 'is-active' : ''}
                  style={{
                    padding: '4px 8px',
                    border: '1px solid #ccc',
                    borderRadius: 4,
                    background: editor?.isActive({ textAlign: 'justify' }) ? '#e3f2fd' : 'white',
                    cursor: 'pointer',
                    fontSize: '14px'
                  }}
                  title="Justify"
                >
                  ⬌ Justify
                </button>
              </RichTextEditor.ControlsGroup>

              {/* Image Size Controls */}
              <RichTextEditor.ControlsGroup>
                <Popover width={280} position="top" shadow="md" withinPortal={false} zIndex={1200}>
                  <Popover.Target>
                    <button
                      type="button"
                      style={{
                        padding: '4px 8px',
                        border: '1px solid #ccc',
                        borderRadius: 4,
                        background: 'white',
                        cursor: 'pointer',
                        fontSize: '14px'
                      }}
                      title="Adjust Image Size"
                    >
                      📏 Size
                    </button>
                  </Popover.Target>
                  <Popover.Dropdown>
                    <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: 12 }}>
                      <div>
                        <label style={{ display: 'block', marginBottom: 8, fontSize: '14px', fontWeight: 500 }}>
                          Image Width (px)
                        </label>
                        <input
                          type="number"
                          placeholder="Auto"
                          min="50"
                          max="800"
                          onChange={(e) => {
                            const width = e.target.value ? `${e.target.value}px` : null;
                            if (editor?.isActive('image')) {
                              editor.chain().updateAttributes('image', { width }).run();
                            }
                          }}
                          style={{
                            width: '100%',
                            padding: '6px 8px',
                            border: '1px solid #ccc',
                            borderRadius: 4,
                            fontSize: '14px'
                          }}
                        />
                      </div>
                      <div>
                        <label style={{ display: 'block', marginBottom: 8, fontSize: '14px', fontWeight: 500 }}>
                          Image Height (px)
                        </label>
                        <input
                          type="number"
                          placeholder="Auto"
                          min="50"
                          max="600"
                          onChange={(e) => {
                            const height = e.target.value ? `${e.target.value}px` : null;
                            if (editor?.isActive('image')) {
                              editor.chain().updateAttributes('image', { height }).run();
                            }
                          }}
                          style={{
                            width: '100%',
                            padding: '6px 8px',
                            border: '1px solid #ccc',
                            borderRadius: 4,
                            fontSize: '14px'
                          }}
                        />
                      </div>
                      <div style={{ fontSize: '12px', color: '#666', marginTop: 8 }}>
                        Select an image first, then adjust its size
                      </div>
                    </div>
                  </Popover.Dropdown>
                </Popover>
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