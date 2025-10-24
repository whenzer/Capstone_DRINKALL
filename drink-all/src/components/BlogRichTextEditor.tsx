import React from 'react';
import { useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { TextStyle } from '@tiptap/extension-text-style';
import { Color } from '@tiptap/extension-color';
import { Image } from '@tiptap/extension-image';
import { RichTextEditor } from '@mantine/tiptap';
import { Popover, Button, SimpleGrid, ColorPicker, TextInput, Group, Tabs } from '@mantine/core';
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
    <Popover width={320} position="bottom" shadow="md" withinPortal={false} zIndex={1200}>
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
        <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: 16 }}>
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
                swatchesPerRow={6}
              />
            </Tabs.Panel>

            <Tabs.Panel value="presets" pt="md">
              <SimpleGrid cols={6} spacing={4}>
                {presetColors.map((presetColor) => (
                  <button
                    key={presetColor}
                    type="button"
                    onClick={() => applyColor(presetColor)}
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: 4,
                      backgroundColor: presetColor,
                      border: color === presetColor ? '2px solid #3b82f6' : '2px solid #fff',
                      boxShadow: '0 0 0 1px #ccc',
                      cursor: 'pointer',
                    }}
                    title={presetColor}
                  />
                ))}
              </SimpleGrid>
            </Tabs.Panel>

            <Tabs.Panel value="inputs" pt="md">
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <TextInput
                  label="Hex"
                  placeholder="#000000"
                  value={color}
                  onChange={(e) => {
                    const value = e.target.value;
                    if (/^#[0-9A-Fa-f]{0,6}$/.test(value)) {
                      setColor(value);
                      if (value.length === 7) {
                        applyColor(value);
                      }
                    }
                  }}
                  size="sm"
                />

                {rgb && (
                  <Group grow>
                    <TextInput
                      label="R"
                      type="number"
                      min="0"
                      max="255"
                      value={rgb.r}
                      onChange={(e) => {
                        const r = parseInt(e.target.value) || 0;
                        const newColor = rgbToHex(r, rgb.g, rgb.b);
                        applyColor(newColor);
                      }}
                      size="sm"
                    />
                    <TextInput
                      label="G"
                      type="number"
                      min="0"
                      max="255"
                      value={rgb.g}
                      onChange={(e) => {
                        const g = parseInt(e.target.value) || 0;
                        const newColor = rgbToHex(rgb.r, g, rgb.b);
                        applyColor(newColor);
                      }}
                      size="sm"
                    />
                    <TextInput
                      label="B"
                      type="number"
                      min="0"
                      max="255"
                      value={rgb.b}
                      onChange={(e) => {
                        const b = parseInt(e.target.value) || 0;
                        const newColor = rgbToHex(rgb.r, rgb.g, b);
                        applyColor(newColor);
                      }}
                      size="sm"
                    />
                  </Group>
                )}

                <TextInput
                  label="HSL"
                  placeholder="hsl(0, 0%, 0%)"
                  value={rgb ? `hsl(${Math.round((Math.atan2(Math.sqrt(3) * (rgb.g - rgb.b), 2 * rgb.r - rgb.g - rgb.b) * 180) / Math.PI + 360) % 360}, ${Math.round((Math.max(rgb.r, rgb.g, rgb.b) - Math.min(rgb.r, rgb.g, rgb.b)) / Math.max(rgb.r, rgb.g, rgb.b) * 100)}%, ${Math.round((rgb.r + rgb.g + rgb.b) / 3 / 255 * 100)}%)` : ''}
                  onChange={(e) => {
                    // Basic HSL parsing - could be enhanced
                    const hslMatch = e.target.value.match(/hsl\((\d+),\s*(\d+)%,\s*(\d+)%\)/);
                    if (hslMatch) {
                      const h = parseInt(hslMatch[1]);
                      const s = parseInt(hslMatch[2]);
                      const l = parseInt(hslMatch[3]);
                      // Convert HSL to RGB (simplified)
                      const c = (1 - Math.abs(2 * l / 100 - 1)) * s / 100;
                      const x = c * (1 - Math.abs((h / 60) % 2 - 1));
                      const m = l / 100 - c / 2;
                      let r = 0, g = 0, b = 0;

                      if (0 <= h && h < 60) { r = c; g = x; b = 0; }
                      else if (60 <= h && h < 120) { r = x; g = c; b = 0; }
                      else if (120 <= h && h < 180) { r = 0; g = c; b = x; }
                      else if (180 <= h && h < 240) { r = 0; g = x; b = c; }
                      else if (240 <= h && h < 300) { r = x; g = 0; b = c; }
                      else if (300 <= h && h < 360) { r = c; g = 0; b = x; }

                      const newColor = rgbToHex(Math.round((r + m) * 255), Math.round((g + m) * 255), Math.round((b + m) * 255));
                      applyColor(newColor);
                    }
                  }}
                  size="sm"
                />
              </div>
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
                      setFontSizeValue(''); // Clear after applying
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