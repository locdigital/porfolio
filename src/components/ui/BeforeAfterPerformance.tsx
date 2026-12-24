import ResponsiveImage from "./ResponsiveImage";
import { ChevronLeft, ChevronRight, GripHorizontal } from "@/components/icons/f7";
import { getUiCopy } from "../../i18n/ui";
interface Props {
  badge?: string;
  heading?: string;
  description?: string;
  categoryLabel?: string;
  highlights?: PerformanceHighlight[];
  beforeImage?: ComparisonImage;
  afterImage?: ComparisonImage;
  beforePanel?: PerformancePanel;
  afterPanel?: PerformancePanel;
  beforeLabel?: string;
  afterLabel?: string;
  showLabels?: boolean;
  orientation?: "horizontal" | "vertical";
  initialPosition?: number;
  dividerWidth?: number;
  className?: string;
}
import { styleAttr } from "@/lib/jsx-helpers";
import "./BeforeAfterPerformance.styles.css";
import BeforeAfterPerformanceScript from "./BeforeAfterPerformance.script";

export interface PerformanceMetric {
  label: string;
  value: string;
}

export interface PerformancePanel {
  eyebrow?: string;
  title: string;
  description?: string;
  metrics?: PerformanceMetric[];
}

export interface PerformanceHighlight {
  id: string;
  title: string;
  description?: string;
  icon?: "check" | "sparkles" | "zap";
}

export interface ComparisonImage {
  src: string;
  alt: string;
}

export default function BeforeAfterPerformance(props: Props & { children?: React.ReactNode }) {





const baCopy = getUiCopy().beforeAfter;

const {
  badge = "",
  heading = "Before / after performance lift",
  description = "Drag the slider to compare before and after states.",
  categoryLabel,
  highlights = [],
  beforeImage,
  afterImage,
  beforePanel,
  afterPanel,
  beforeLabel = baCopy.before,
  afterLabel = baCopy.after,
  orientation = "horizontal",
  initialPosition = 50,
  dividerWidth = 2,
  className = "",
} = props;

const isHorizontal = orientation === "horizontal";
const visibleDividerWidth = Math.max(dividerWidth, 2);

const defaultPair = {
  category: "Analytics & Growth Dashboard",
  before: {
    src: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=2560&q=85",
    alt: "Baseline Analytics & Spend Dashboard",
  },
  after: {
    src: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=2560&q=85",
    alt: "Scaled Conversion Engine & ROAS Dashboard",
  },
};

const effectiveBefore = beforeImage ?? defaultPair.before;
const effectiveAfter = afterImage ?? defaultPair.after;
const effectiveCategoryLabel = categoryLabel ?? defaultPair.category;

  return (
    <><section className={`before-after-performance ${className}`} data-scope-ssqrgdpt="">
  <div className="bap-shell" data-scope-ssqrgdpt="">
    <div className="bap-copy" data-scope-ssqrgdpt="">
      {badge && <span className="bap-badge" data-scope-ssqrgdpt="">{badge}</span>}
      {heading && <h2 className="section-title bap-heading" data-scope-ssqrgdpt="">{heading}</h2>}
      {description && <p className="bap-description" data-scope-ssqrgdpt="">{description}</p>}

      {highlights.length > 0 && (
        <ul className="bap-highlights" data-scope-ssqrgdpt="">
          {highlights.map((highlight, __key: number) => (
            <li key={__key} className="bap-highlight" data-scope-ssqrgdpt="">
              <p className="bap-highlight-title" data-scope-ssqrgdpt="">{highlight.title}</p>
              {highlight.description && <p className="bap-highlight-desc" data-scope-ssqrgdpt="">{highlight.description}</p>}
            </li>
          ))}
        </ul>
      )}
    </div>

    <div className="bap-slider-wrap" data-scope-ssqrgdpt="">
      <div className="bap-slider-header" data-scope-ssqrgdpt="">
        <span className="bap-slider-tag" data-scope-ssqrgdpt="">{effectiveCategoryLabel}</span>
        <div className="bap-slider-legend" data-scope-ssqrgdpt="">
          <span className="bap-legend-item" data-scope-ssqrgdpt=""><span className="bap-legend-dot bap-legend-dot--before" data-scope-ssqrgdpt="" />{beforeLabel}</span>
          <span className="bap-legend-sep" data-scope-ssqrgdpt="">↔</span>
          <span className="bap-legend-item" data-scope-ssqrgdpt=""><span className="bap-legend-dot bap-legend-dot--after" data-scope-ssqrgdpt="" />{afterLabel}</span>
        </div>
      </div>

      <div className={`bap-slider ${!isHorizontal ? 'is-vertical' : ''}`} role="slider" aria-label={baCopy.sliderAria} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(initialPosition)} tabIndex={0} data-initial-pos={initialPosition} data-orientation={orientation} data-divider-width={visibleDividerWidth} style={styleAttr(`--bap-divider-position: ${initialPosition}%; --bap-divider-size: ${visibleDividerWidth}px;`)} data-scope-ssqrgdpt="">
        
        <div className="bap-layer bap-after-layer" data-scope-ssqrgdpt="">
          {effectiveAfter?.src ? (
            <ResponsiveImage src={effectiveAfter.src} alt={effectiveAfter.alt} width={960} height={600} widths={[480, 720, 960, 1280]} sizes="(max-width: 768px) 100vw, 640px" loading="lazy" decoding="async" data-scope-ssqrgdpt="" />
          ) : (
            <div className="bap-state" data-scope-ssqrgdpt="">
              <div data-scope-ssqrgdpt="">
                <p className="bap-state-eyebrow" data-scope-ssqrgdpt="">{afterPanel?.eyebrow ?? afterLabel}</p>
                <h3 className="bap-state-title" data-scope-ssqrgdpt="">{afterPanel?.title ?? `${afterLabel} state`}</h3>
                {afterPanel?.description && <p className="bap-state-desc" data-scope-ssqrgdpt="">{afterPanel.description}</p>}
              </div>
              {afterPanel?.metrics && afterPanel.metrics.length > 0 && (
                <div className="bap-metrics" data-scope-ssqrgdpt="">
                  {afterPanel.metrics.map((m, __key: number) => (
                    <div key={__key} className="bap-metric" data-scope-ssqrgdpt="">
                      <span data-scope-ssqrgdpt="">{m.value}</span>
                      <p data-scope-ssqrgdpt="">{m.label}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        
        <div className="bap-layer bap-before-layer" style={styleAttr(`clip-path: ${isHorizontal ? `inset(0 ${100 - initialPosition}% 0 0)` : `inset(0 0 ${100 - initialPosition}% 0)`};`)} data-scope-ssqrgdpt="">
          {effectiveBefore?.src ? (
            <ResponsiveImage src={effectiveBefore.src} alt={effectiveBefore.alt} width={960} height={600} widths={[480, 720, 960, 1280]} sizes="(max-width: 768px) 100vw, 640px" loading="lazy" decoding="async" data-scope-ssqrgdpt="" />
          ) : (
            <div className="bap-state" data-scope-ssqrgdpt="">
              <div data-scope-ssqrgdpt="">
                <p className="bap-state-eyebrow" data-scope-ssqrgdpt="">{beforePanel?.eyebrow ?? beforeLabel}</p>
                <h3 className="bap-state-title" data-scope-ssqrgdpt="">{beforePanel?.title ?? `${beforeLabel} state`}</h3>
                {beforePanel?.description && <p className="bap-state-desc" data-scope-ssqrgdpt="">{beforePanel.description}</p>}
              </div>
              {beforePanel?.metrics && beforePanel.metrics.length > 0 && (
                <div className="bap-metrics" data-scope-ssqrgdpt="">
                  {beforePanel.metrics.map((m, __key: number) => (
                    <div key={__key} className="bap-metric" data-scope-ssqrgdpt="">
                      <span data-scope-ssqrgdpt="">{m.value}</span>
                      <p data-scope-ssqrgdpt="">{m.label}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        
        <div className={`bap-divider ${isHorizontal ? 'is-horizontal' : 'is-vertical'}`} style={styleAttr(`${isHorizontal ? 'left' : 'top'}: ${initialPosition}%; ${isHorizontal ? 'width' : 'height'}: ${visibleDividerWidth}px;`)} data-scope-ssqrgdpt="" />

        
        <div className="bap-handle" aria-hidden="true" style={styleAttr(`left: ${isHorizontal ? `${initialPosition}%` : '50%'}; top: ${isHorizontal ? '50%' : `${initialPosition}%`};`)} data-scope-ssqrgdpt="">
          {isHorizontal ? (
            <div className="bap-handle-chevrons" data-scope-ssqrgdpt="">
              <ChevronLeft size={14} strokeWidth={2.6} />
              <ChevronRight size={14} strokeWidth={2.6} style={{ marginLeft: "-3px" }} />
            </div>
          ) : (
            <GripHorizontal size={18} strokeWidth={2.4} />
          )}
        </div>
      </div>
    </div>
  </div>
</section><BeforeAfterPerformanceScript /></>
  );
}
