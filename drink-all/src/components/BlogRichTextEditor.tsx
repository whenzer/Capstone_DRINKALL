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
  onImageUpload?: (file: File) => Promise<string>;
}

const BlogRichTextEditor: React.FC<BlogRichTextEditorProps> = ({
  value,
  onChange,
  placeholder = 'Type here...',
  minHeight = 200,
  className = '',
  onImageUpload,
}) => {
  // File input ref for image uploads
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  // Font size input state
  const [fontSizeValue, setFontSizeValue] = React.useState('');

  // Track if editor is empty to adjust height
  const [isEmpty, setIsEmpty] = React.useState(!value || value.trim() === '');

  // Update empty state when value prop changes
  React.useEffect(() => {
    const isEmptyNow = !value || value.trim() === '' || value === '<p></p>';
    setIsEmpty(isEmptyNow);
  }, [value]);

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
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
      // Update empty state based on content
      const html = editor.getHTML();
      const isEmptyNow = !html || html === '<p></p>' || html.trim() === '';
      setIsEmpty(isEmptyNow);
    },
    editorProps: {
      attributes: {
        style: `min-height: ${isEmpty ? Math.max(400, minHeight * 2) : minHeight}px;`,
      },
    },
  });

  // Ensure image uploads insert with the configured class and reset input afterwards
  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && editor) {
      try {
        // Show loading state or placeholder
        const placeholderSrc = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZGRkIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCwgc2Fucy1zZXJpZiIgZm9udC1zaXplPSIxNCIgZmlsbD0iIzk5OSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPkxvYWRpbmcuLi48L3RleHQ+PC9zdmc+';
        editor.chain().focus().setImage({ src: placeholderSrc }).run();
        
        let imageUrl = placeholderSrc;
        
        if (onImageUpload) {
          // Use the provided upload callback
          imageUrl = await onImageUpload(file);
        } else {
          // Fallback to base64 (original behavior)
          const reader = new FileReader();
          await new Promise<void>((resolve, reject) => {
            reader.onload = () => {
              imageUrl = reader.result as string;
              resolve();
            };
            reader.onerror = reject;
            reader.readAsDataURL(file);
          });
        }
        
        // Replace the placeholder with the actual image URL
        const currentHtml = editor.getHTML();
        const updatedHtml = currentHtml.replace(placeholderSrc, imageUrl);
        editor.commands.setContent(updatedHtml);
        
      } catch (error) {
        console.error('Image upload failed:', error);
        // Remove the placeholder on error
        const currentHtml = editor.getHTML();
        const updatedHtml = currentHtml.replace(/<img[^>]*src="data:image\/svg\+xml[^"]*"[^>]*>/g, '');
        editor.commands.setContent(updatedHtml);
      }
    }
    // Reset the input
    try { if (fileInputRef.current) fileInputRef.current.value = ''; } catch {}
  };

  // Font family options - expanded with exciting and aesthetic fonts
  const fontFamilies = [
    // Standard Web Fonts
    { label: 'Arial', value: 'Arial, sans-serif', category: 'standard' },
    { label: 'Times New Roman', value: 'Times New Roman, serif', category: 'standard' },
    { label: 'Georgia', value: 'Georgia, serif', category: 'standard' },
    { label: 'Verdana', value: 'Verdana, sans-serif', category: 'standard' },
    { label: 'Helvetica', value: 'Helvetica, sans-serif', category: 'standard' },
    { label: 'Courier New', value: 'Courier New, monospace', category: 'standard' },
    { label: 'Trebuchet MS', value: 'Trebuchet MS, sans-serif', category: 'standard' },
    { label: 'Comic Sans MS', value: 'Comic Sans MS, cursive', category: 'standard' },
    { label: 'Impact', value: 'Impact, sans-serif', category: 'standard' },
    { label: 'Lucida Console', value: 'Lucida Console, monospace', category: 'standard' },
    
    // Modern & Clean
    { label: 'Inter', value: 'Inter, sans-serif', category: 'modern' },
    { label: 'Roboto', value: 'Roboto, sans-serif', category: 'modern' },
    { label: 'Open Sans', value: 'Open Sans, sans-serif', category: 'modern' },
    { label: 'Lato', value: 'Lato, sans-serif', category: 'modern' },
    { label: 'Montserrat', value: 'Montserrat, sans-serif', category: 'modern' },
    { label: 'Poppins', value: 'Poppins, sans-serif', category: 'modern' },
    { label: 'Nunito', value: 'Nunito, sans-serif', category: 'modern' },
    { label: 'Raleway', value: 'Raleway, sans-serif', category: 'modern' },
    { label: 'Ubuntu', value: 'Ubuntu, sans-serif', category: 'modern' },
    { label: 'Source Sans Pro', value: 'Source Sans Pro, sans-serif', category: 'modern' },
    
    // Elegant & Serif
    { label: 'Playfair Display', value: 'Playfair Display, serif', category: 'elegant' },
    { label: 'Crimson Text', value: 'Crimson Text, serif', category: 'elegant' },
    { label: 'Libre Baskerville', value: 'Libre Baskerville, serif', category: 'elegant' },
    { label: 'Merriweather', value: 'Merriweather, serif', category: 'elegant' },
    { label: 'Lora', value: 'Lora, serif', category: 'elegant' },
    { label: 'Gentium Book Basic', value: 'Gentium Book Basic, serif', category: 'elegant' },
    { label: 'Cormorant Garamond', value: 'Cormorant Garamond, serif', category: 'elegant' },
    { label: 'EB Garamond', value: 'EB Garamond, serif', category: 'elegant' },
    { label: 'Vollkorn', value: 'Vollkorn, serif', category: 'elegant' },
    { label: 'Cinzel', value: 'Cinzel, serif', category: 'elegant' },
    
    // Display & Exciting
    { label: 'Bebas Neue', value: 'Bebas Neue, cursive', category: 'display' },
    { label: 'Oswald', value: 'Oswald, sans-serif', category: 'display' },
    { label: 'Anton', value: 'Anton, sans-serif', category: 'display' },
    { label: 'Righteous', value: 'Righteous, cursive', category: 'display' },
    { label: 'Bungee', value: 'Bungee, cursive', category: 'display' },
    { label: 'Orbitron', value: 'Orbitron, sans-serif', category: 'display' },
    { label: 'Black Ops One', value: 'Black Ops One, cursive', category: 'display' },
    { label: 'Chewy', value: 'Chewy, cursive', category: 'display' },
    { label: 'Fredoka One', value: 'Fredoka One, cursive', category: 'display' },
    { label: 'Comfortaa', value: 'Comfortaa, cursive', category: 'display' },
    
    // Aesthetic & Unique
    { label: 'Caveat', value: 'Caveat, cursive', category: 'aesthetic' },
    { label: 'Dancing Script', value: 'Dancing Script, cursive', category: 'aesthetic' },
    { label: 'Great Vibes', value: 'Great Vibes, cursive', category: 'aesthetic' },
    { label: 'Satisfy', value: 'Satisfy, cursive', category: 'aesthetic' },
    { label: 'Allura', value: 'Allura, cursive', category: 'aesthetic' },
    { label: 'Amatic SC', value: 'Amatic SC, cursive', category: 'aesthetic' },
    { label: 'Kaushan Script', value: 'Kaushan Script, cursive', category: 'aesthetic' },
    { label: 'Sacramento', value: 'Sacramento, cursive', category: 'aesthetic' },
    { label: 'Tangerine', value: 'Tangerine, cursive', category: 'aesthetic' },
    { label: 'Parisienne', value: 'Parisienne, cursive', category: 'aesthetic' },
    
    // Vintage & Retro
    { label: 'Old Standard TT', value: 'Old Standard TT, serif', category: 'vintage' },
    { label: 'Libre Caslon Text', value: 'Libre Caslon Text, serif', category: 'vintage' },
    { label: 'Crimson Pro', value: 'Crimson Pro, serif', category: 'vintage' },
    { label: 'Vollkorn SC', value: 'Vollkorn SC, serif', category: 'vintage' },
    { label: 'Gentium Plus', value: 'Gentium Plus, serif', category: 'vintage' },
    { label: 'Cormorant', value: 'Cormorant, serif', category: 'vintage' },
    { label: 'EB Garamond', value: 'EB Garamond, serif', category: 'vintage' },
    { label: 'Libre Baskerville', value: 'Libre Baskerville, serif', category: 'vintage' },
    { label: 'Merriweather Sans', value: 'Merriweather Sans, sans-serif', category: 'vintage' },
    { label: 'Cinzel Decorative', value: 'Cinzel Decorative, cursive', category: 'vintage' },
    
    // Tech & Futuristic
    { label: 'JetBrains Mono', value: 'JetBrains Mono, monospace', category: 'tech' },
    { label: 'Fira Code', value: 'Fira Code, monospace', category: 'tech' },
    { label: 'Source Code Pro', value: 'Source Code Pro, monospace', category: 'tech' },
    { label: 'Roboto Mono', value: 'Roboto Mono, monospace', category: 'tech' },
    { label: 'Space Mono', value: 'Space Mono, monospace', category: 'tech' },
    { label: 'IBM Plex Mono', value: 'IBM Plex Mono, monospace', category: 'tech' },
    { label: 'Courier Prime', value: 'Courier Prime, monospace', category: 'tech' },
    { label: 'Anonymous Pro', value: 'Anonymous Pro, monospace', category: 'tech' },
    { label: 'Inconsolata', value: 'Inconsolata, monospace', category: 'tech' },
    { label: 'PT Mono', value: 'PT Mono, monospace', category: 'tech' },
    
    // Rounded & Friendly
    { label: 'Quicksand', value: 'Quicksand, sans-serif', category: 'rounded' },
    { label: 'Nunito Sans', value: 'Nunito Sans, sans-serif', category: 'rounded' },
    { label: 'Muli', value: 'Muli, sans-serif', category: 'rounded' },
    { label: 'Rounded Mplus 1c', value: 'Rounded Mplus 1c, sans-serif', category: 'rounded' },
    { label: 'Viga', value: 'Viga, sans-serif', category: 'rounded' },
    { label: 'Baloo 2', value: 'Baloo 2, cursive', category: 'rounded' },
    { label: 'Comfortaa', value: 'Comfortaa, cursive', category: 'rounded' },
    { label: 'Fredoka One', value: 'Fredoka One, cursive', category: 'rounded' },
    { label: 'Righteous', value: 'Righteous, cursive', category: 'rounded' },
    { label: 'Bubblegum Sans', value: 'Bubblegum Sans, cursive', category: 'rounded' },
    
    // Bold & Impactful
    { label: 'Impact', value: 'Impact, sans-serif', category: 'bold' },
    { label: 'Anton', value: 'Anton, sans-serif', category: 'bold' },
    { label: 'Bebas Neue', value: 'Bebas Neue, cursive', category: 'bold' },
    { label: 'Oswald', value: 'Oswald, sans-serif', category: 'bold' },
    { label: 'Black Ops One', value: 'Black Ops One, cursive', category: 'bold' },
    { label: 'Bungee', value: 'Bungee, cursive', category: 'bold' },
    { label: 'Orbitron', value: 'Orbitron, sans-serif', category: 'bold' },
    { label: 'Righteous', value: 'Righteous, cursive', category: 'bold' },
    { label: 'Chewy', value: 'Chewy, cursive', category: 'bold' },
    { label: 'Fredoka One', value: 'Fredoka One, cursive', category: 'bold' },
  ];

  // Recently used fonts state with localStorage persistence
  const [recentlyUsedFonts, setRecentlyUsedFonts] = React.useState<string[]>(() => {
    try {
      const stored = localStorage.getItem('blog-editor-recent-fonts');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  // Save recently used fonts to localStorage whenever it changes
  React.useEffect(() => {
    try {
      localStorage.setItem('blog-editor-recent-fonts', JSON.stringify(recentlyUsedFonts));
    } catch (error) {
      console.warn('Failed to save recently used fonts to localStorage:', error);
    }
  }, [recentlyUsedFonts]);

  // Add font to recently used
  const addToRecentlyUsed = (fontValue: string) => {
    setRecentlyUsedFonts(prev => {
      const filtered = prev.filter(f => f !== fontValue);
      return [fontValue, ...filtered].slice(0, 5); // Keep only 5 most recent
    });
  };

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

              {/* Font family selector with recently used and categories */}
              <RichTextEditor.ControlsGroup>
                <Popover width={320} position="top" shadow="md" withinPortal={false} zIndex={1200}>
                  <Popover.Target>
                    <button
                      type="button"
                      style={{
                        padding: '4px 8px',
                        border: '1px solid #ccc',
                        borderRadius: 6,
                        background: 'white',
                        cursor: 'pointer',
                        fontSize: '14px',
                        minWidth: '120px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between'
                      }}
                      title="Font Family"
                    >
                      <span>Font Family</span>
                      <span style={{ fontSize: '12px', color: '#666' }}>▼</span>
                    </button>
                  </Popover.Target>
                  <Popover.Dropdown style={{ maxHeight: '400px', overflowY: 'auto' }}>
                    <div style={{ padding: '8px' }}>
                      {/* Recently Used */}
                      {recentlyUsedFonts.length > 0 && (
                        <div style={{ marginBottom: '16px' }}>
                          <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#666', marginBottom: '8px', textTransform: 'uppercase' }}>
                            Recently Used
                          </div>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                            {recentlyUsedFonts.map((fontValue) => {
                              const font = fontFamilies.find(f => f.value === fontValue);
                              return font ? (
                                <button
                                  key={`recent-${fontValue}`}
                                  onClick={() => {
                                    editor?.chain().setFontFamily(fontValue).run();
                                    addToRecentlyUsed(fontValue);
                                  }}
                                  style={{
                                    padding: '6px 8px',
                                    border: '1px solid #e0e0e0',
                                    borderRadius: 4,
                                    background: 'white',
                                    cursor: 'pointer',
                                    fontSize: '14px',
                                    fontFamily: fontValue,
                                    textAlign: 'left',
                                    transition: 'all 0.15s ease'
                                  }}
                                  onMouseEnter={(e) => {
                                    e.currentTarget.style.background = '#f5f5f5';
                                    e.currentTarget.style.borderColor = '#ccc';
                                  }}
                                  onMouseLeave={(e) => {
                                    e.currentTarget.style.background = 'white';
                                    e.currentTarget.style.borderColor = '#e0e0e0';
                                  }}
                                >
                                  {font.label}
                                </button>
                              ) : null;
                            })}
                          </div>
                        </div>
                      )}

                      {/* Font Categories */}
                      {[
                        { name: 'Modern & Clean', category: 'modern' },
                        { name: 'Elegant & Serif', category: 'elegant' },
                        { name: 'Display & Exciting', category: 'display' },
                        { name: 'Aesthetic & Unique', category: 'aesthetic' },
                        { name: 'Vintage & Retro', category: 'vintage' },
                        { name: 'Tech & Futuristic', category: 'tech' },
                        { name: 'Rounded & Friendly', category: 'rounded' },
                        { name: 'Bold & Impactful', category: 'bold' },
                        { name: 'Standard', category: 'standard' },
                      ].map(({ name, category }) => {
                        const categoryFonts = fontFamilies.filter(f => f.category === category);
                        if (categoryFonts.length === 0) return null;

                        return (
                          <div key={category} style={{ marginBottom: '16px' }}>
                            <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#666', marginBottom: '8px', textTransform: 'uppercase' }}>
                              {name}
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px' }}>
                              {categoryFonts.map((font) => (
                                <button
                                  key={font.value}
                                  onClick={() => {
                                    editor?.chain().setFontFamily(font.value).run();
                                    addToRecentlyUsed(font.value);
                                  }}
                                  style={{
                                    padding: '6px 8px',
                                    border: '1px solid #e0e0e0',
                                    borderRadius: 4,
                                    background: 'white',
                                    cursor: 'pointer',
                                    fontSize: '13px',
                                    fontFamily: font.value,
                                    textAlign: 'left',
                                    transition: 'all 0.15s ease',
                                    whiteSpace: 'nowrap',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis'
                                  }}
                                  onMouseEnter={(e) => {
                                    e.currentTarget.style.background = '#f5f5f5';
                                    e.currentTarget.style.borderColor = '#ccc';
                                  }}
                                  onMouseLeave={(e) => {
                                    e.currentTarget.style.background = 'white';
                                    e.currentTarget.style.borderColor = '#e0e0e0';
                                  }}
                                  title={font.label}
                                >
                                  {font.label}
                                </button>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </Popover.Dropdown>
                </Popover>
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
              style={{ padding: 16, minHeight: `${isEmpty ? Math.max(400, minHeight * 2) : Math.max(100, minHeight)}px` }}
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
              style={{ width: '100%', minHeight: isEmpty ? Math.max(400, minHeight * 2) : minHeight, padding: 12 }}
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