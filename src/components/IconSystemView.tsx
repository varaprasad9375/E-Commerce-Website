import { Check, Code2, Copy, Download, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useStore } from '../context/StoreContext.tsx';
import {
  buildLuxoraSvgMarkup,
  LUXORA_ICON_COLORS,
  LUXORA_ICON_DEFS,
  LUXORA_ICON_GROUPS,
  LuxoraIcon,
  type LuxoraIconDef,
  type LuxoraIconGroup,
} from './icons/LuxoraIcons.tsx';

type PreviewVariant = 'gold' | 'black' | 'ivory';

function toPascalComponent(id: string): string {
  return (
    id
      .split('-')
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join('') + 'Icon'
  );
}

export function IconSystemView() {
  const { pushToast, navigate } = useStore();
  const [query, setQuery] = useState('');
  const [activeGroup, setActiveGroup] = useState<LuxoraIconGroup | 'All'>('All');
  const [variant, setVariant] = useState<PreviewVariant>('gold');
  const [strokeWidth, setStrokeWidth] = useState<number>(1.35);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredIcons = useMemo(() => {
    const q = query.trim().toLowerCase();
    return LUXORA_ICON_DEFS.filter((def) => {
      if (activeGroup !== 'All' && def.group !== activeGroup) return false;
      if (!q) return true;
      return (
        def.label.toLowerCase().includes(q) ||
        def.filename.toLowerCase().includes(q) ||
        def.usage.toLowerCase().includes(q) ||
        def.group.toLowerCase().includes(q)
      );
    });
  }, [activeGroup, query]);

  const activeHex = LUXORA_ICON_COLORS[variant];
  const isDarkPreview = variant === 'ivory';

  const handleCopySvg = async (def: LuxoraIconDef) => {
    const markup = buildLuxoraSvgMarkup(def.id, {
      color: activeHex,
      size: 24,
      strokeWidth,
    });
    try {
      await navigator.clipboard.writeText(markup);
      setCopiedId(`${def.id}-svg`);
      pushToast(`Copied ${def.filename} SVG markup.`, 'success');
      window.setTimeout(() => setCopiedId(null), 1600);
    } catch {
      pushToast('Clipboard unavailable — use Download SVG instead.', 'error');
    }
  };

  const handleCopyJsx = async (def: LuxoraIconDef) => {
    const compName = toPascalComponent(def.id);
    const jsx = `<${compName} variant="${variant}" size={24} strokeWidth={${strokeWidth}} />`;
    try {
      await navigator.clipboard.writeText(jsx);
      setCopiedId(`${def.id}-jsx`);
      pushToast(`Copied ${compName} JSX snippet.`, 'success');
      window.setTimeout(() => setCopiedId(null), 1600);
    } catch {
      pushToast('Clipboard unavailable.', 'error');
    }
  };

  const handleDownloadSvg = (def: LuxoraIconDef) => {
    const markup = buildLuxoraSvgMarkup(def.id, {
      color: activeHex,
      size: 24,
      strokeWidth,
    });
    const blob = new Blob([markup + '\n'], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = variant === 'gold' ? def.filename : `${variant}-${def.filename}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    pushToast(`Downloaded ${a.download}.`, 'success');
  };

  return (
    <div className="max-w-[1320px] mx-auto px-5 md:px-10 py-12 md:py-16 animate-enter">
      {/* Header */}
      <div className="pb-8 border-b border-[#E2D8C8] flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <p className="text-xs text-[#6B6258] mb-2">
            Design System · 50 Scalable Vector Icons · Champagne Gold #C6A15B &amp; Obsidian #191613
          </p>
          <h1 className="font-serif text-[38px] md:text-[48px] leading-[1.08] text-[#191613]">
            LUXORA Icon System
          </h1>
          <p className="mt-3 text-[15px] text-[#4A433B] max-w-2xl">
            Minimalist line icons drafted on a uniform 24×24 grid with rounded caps and transparent
            backgrounds. Every icon is exported as both a standalone SVG file in{' '}
            <span className="font-mono text-[13px] text-[#191613]">/public/icons/</span> and a
            reusable typed React component.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate('home')}
          className="px-5 py-2.5 border border-[#E2D8C8] bg-[#FFFFFF] hover:border-[#191613] text-[13px] text-[#191613] self-start lg:self-auto whitespace-nowrap shrink-0 cursor-pointer"
        >
          Back to Storefront
        </button>
      </div>

      {/* Controls Toolbar */}
      <div className="py-6 border-b border-[#E2D8C8] space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Search */}
          <div className="relative w-full lg:max-w-sm">
            <Search className="w-4 h-4 text-[#6B6258] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search icons (e.g. rings, upi, gold)..."
              className="w-full pl-10 pr-4 py-2.5 border border-[#E2D8C8] bg-[#FFFFFF] text-[14px] focus:outline-none focus:border-[#191613]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-4">
            {/* Color variation toggle */}
            <div className="inline-flex items-center p-1 bg-[#F1ECE2]" role="group" aria-label="Color variation">
              {(
                [
                  { id: 'gold', label: 'Champagne Gold', swatch: '#C6A15B' },
                  { id: 'black', label: 'Obsidian Black', swatch: '#191613' },
                  { id: 'ivory', label: 'Ivory on Dark', swatch: '#FAF8F4' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setVariant(opt.id)}
                  className={`px-3 py-1.5 text-xs flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    variant === opt.id
                      ? 'bg-[#FFFFFF] text-[#191613] font-medium'
                      : 'text-[#6B6258] hover:text-[#191613]'
                  }`}
                >
                  <span
                    className="w-2.5 h-2.5 border border-[#191613]/20"
                    style={{ backgroundColor: opt.swatch }}
                    aria-hidden="true"
                  />
                  <span>{opt.label}</span>
                </button>
              ))}
            </div>

            {/* Stroke weight toggle */}
            <div className="inline-flex items-center p-1 bg-[#F1ECE2]" role="group" aria-label="Stroke weight">
              {[1.1, 1.35, 1.6].map((w) => (
                <button
                  key={w}
                  type="button"
                  onClick={() => setStrokeWidth(w)}
                  className={`px-3 py-1.5 text-xs font-mono tabular-nums whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    strokeWidth === w
                      ? 'bg-[#FFFFFF] text-[#191613] font-medium'
                      : 'text-[#6B6258] hover:text-[#191613]'
                  }`}
                >
                  {w}px
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          {(['All', ...LUXORA_ICON_GROUPS] as const).map((grp) => (
            <button
              key={grp}
              type="button"
              onClick={() => setActiveGroup(grp)}
              className={`px-3.5 py-1.5 text-xs border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeGroup === grp
                  ? 'border-[#191613] bg-[#191613] text-[#FAF8F4]'
                  : 'border-[#E2D8C8] bg-[#FFFFFF] text-[#4A433B] hover:border-[#191613]'
              }`}
            >
              {grp}
            </button>
          ))}
          <span className="ml-auto text-xs font-mono tabular-nums text-[#6B6258]">
            {filteredIcons.length} / {LUXORA_ICON_DEFS.length} icons
          </span>
        </div>
      </div>

      {/* Icon Grid */}
      {filteredIcons.length === 0 ? (
        <div className="py-20 text-center border border-[#E2D8C8] bg-[#FFFFFF] mt-8">
          <p className="font-serif text-[26px] text-[#191613]">No icons match “{query}”</p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setActiveGroup('All');
            }}
            className="mt-4 px-5 py-2.5 bg-[#191613] text-[#FAF8F4] text-[13px] cursor-pointer"
          >
            Show All 50 Icons
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 border-t border-l border-[#E2D8C8]">
          {filteredIcons.map((def) => {
            const svgCopied = copiedId === `${def.id}-svg`;
            const jsxCopied = copiedId === `${def.id}-jsx`;
            return (
              <article
                key={def.id}
                className={`border-r border-b border-[#E2D8C8] p-5 flex flex-col justify-between transition-colors ${
                  isDarkPreview ? 'bg-[#191613] text-[#FAF8F4]' : 'bg-[#FFFFFF] text-[#191613]'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <span
                      className={`text-[11px] font-mono tabular-nums ${
                        isDarkPreview ? 'text-[#B3A898]' : 'text-[#6B6258]'
                      }`}
                    >
                      {String(def.index).padStart(2, '0')}
                    </span>
                    <span
                      className={`text-[11px] truncate ${
                        isDarkPreview ? 'text-[#C6A15B]' : 'text-[#6B6258]'
                      }`}
                    >
                      {def.group}
                    </span>
                  </div>

                  <div className="py-7 flex items-center justify-center gap-6">
                    <LuxoraIcon
                      name={def.id}
                      variant={variant}
                      size={36}
                      strokeWidth={strokeWidth}
                      title={def.label}
                    />
                    <LuxoraIcon
                      name={def.id}
                      variant={variant}
                      size={20}
                      strokeWidth={strokeWidth}
                    />
                  </div>

                  <h2
                    className={`font-serif text-[21px] leading-snug ${
                      isDarkPreview ? 'text-[#FAF8F4]' : 'text-[#191613]'
                    }`}
                  >
                    {def.label}
                  </h2>
                  <p
                    className={`mt-0.5 text-[11px] font-mono ${
                      isDarkPreview ? 'text-[#C9C0B3]' : 'text-[#6B6258]'
                    }`}
                  >
                    /icons/{variant === 'black' ? 'black/' : ''}
                    {def.filename}
                  </p>
                  <p
                    className={`mt-2 text-[12px] leading-relaxed ${
                      isDarkPreview ? 'text-[#B3A898]' : 'text-[#4A433B]'
                    }`}
                  >
                    {def.usage}
                  </p>
                </div>

                <div
                  className={`mt-5 pt-3 border-t flex items-center justify-between gap-2 text-[12px] ${
                    isDarkPreview ? 'border-[#2E2923]' : 'border-[#E2D8C8]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => void handleCopySvg(def)}
                    className={`inline-flex items-center gap-1 hover:text-[#C6A15B] transition-colors cursor-pointer ${
                      isDarkPreview ? 'text-[#E6DDD0]' : 'text-[#4A433B]'
                    }`}
                  >
                    {svgCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>SVG</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleCopyJsx(def)}
                    className={`inline-flex items-center gap-1 hover:text-[#C6A15B] transition-colors cursor-pointer ${
                      isDarkPreview ? 'text-[#E6DDD0]' : 'text-[#4A433B]'
                    }`}
                  >
                    {jsxCopied ? <Check className="w-3.5 h-3.5" /> : <Code2 className="w-3.5 h-3.5" />}
                    <span>JSX</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownloadSvg(def)}
                    className={`inline-flex items-center gap-1 hover:text-[#C6A15B] transition-colors cursor-pointer ${
                      isDarkPreview ? 'text-[#E6DDD0]' : 'text-[#4A433B]'
                    }`}
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Developer & Asset Usage Reference */}
      <section className="mt-14 pt-10 border-t border-[#E2D8C8] grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div>
          <h2 className="font-serif text-[26px] text-[#191613]">React Icon Library</h2>
          <p className="mt-2 text-[14px] text-[#4A433B]">
            Import any icon directly as a named React component or via the dynamic{' '}
            <code className="font-mono text-xs bg-[#F1ECE2] px-1">LuxoraIcon</code> wrapper with{' '}
            <code className="font-mono text-xs bg-[#F1ECE2] px-1">gold</code>,{' '}
            <code className="font-mono text-xs bg-[#F1ECE2] px-1">black</code>,{' '}
            <code className="font-mono text-xs bg-[#F1ECE2] px-1">ivory</code>, or{' '}
            <code className="font-mono text-xs bg-[#F1ECE2] px-1">current</code> stroke variants.
          </p>
          <pre className="mt-4 p-4 bg-[#191613] text-[#EAE3D7] text-[12px] font-mono overflow-x-auto leading-relaxed">
{`import { LuxoraIcon, RingsIcon, DiamondIcon } from './components/icons/LuxoraIcons';

<RingsIcon variant="gold" size={24} strokeWidth={1.35} />
<DiamondIcon variant="black" size={20} />
<LuxoraIcon name="store-pickup" variant="current" size={22} />`}
          </pre>
        </div>

        <div>
          <h2 className="font-serif text-[26px] text-[#191613]">Standalone SVG Files</h2>
          <p className="mt-2 text-[14px] text-[#4A433B]">
            All 50 vector files are exported with transparent backgrounds in both champagne-gold (
            <span className="font-mono text-xs">#C6A15B</span>) and obsidian-black (
            <span className="font-mono text-xs">#191613</span>) for HTML, email, print, or design
            tools.
          </p>
          <pre className="mt-4 p-4 bg-[#191613] text-[#EAE3D7] text-[12px] font-mono overflow-x-auto leading-relaxed">
{`<!-- Champagne Gold (#C6A15B) -->
<img src="/icons/rings.svg" alt="Rings" width="24" height="24" />
<img src="/icons/necklaces.svg" alt="Necklaces" width="24" height="24" />

<!-- Obsidian Black (#191613) -->
<img src="/icons/black/diamond.svg" alt="Diamond" width="24" height="24" />
<img src="/icons/black/upi.svg" alt="UPI" width="24" height="24" />`}
          </pre>
        </div>
      </section>
    </div>
  );
}
