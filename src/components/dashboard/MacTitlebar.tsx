import { getUiCopy } from "../../i18n/ui";
interface Props {
  appLabel?: string;
  title?: string;
}

export default function MacTitlebar(props: Props & { children?: React.ReactNode }) {
const {
  appLabel = "workspace",
  title,
} = props;

const copy = getUiCopy();
const resolvedTitle = title ?? copy.workspaceTitle;

  return (
    <><header className="desktop-titlebar" aria-label={copy.windowControls.titleBarAria}>
  
  <div className="mac-traffic-lights" aria-label={copy.windowControls.controlsAria}>
    <button className="mac-dot mac-dot-close" type="button" data-window-action="close" aria-label={copy.windowControls.close(appLabel)} title={copy.windowControls.close(appLabel)}>
      <svg className="mac-control-icon" viewBox="0 0 48 48" aria-hidden="true">
        <use href="/assets/icons/all-three.svg#window-close" />
      </svg>
    </button>
    <button className="mac-dot mac-dot-minimize" type="button" data-window-action="minimize" aria-label={copy.windowControls.minimize(appLabel)} aria-pressed="false" title={copy.windowControls.minimize(appLabel)}>
      <svg className="mac-control-icon" viewBox="0 0 48 48" aria-hidden="true">
        <use href="/assets/icons/all-three.svg#window-minimize" />
      </svg>
    </button>
    <button className="mac-dot mac-dot-maximize" type="button" data-window-action="maximize" aria-label={copy.windowControls.maximize(appLabel)} aria-pressed="false" title={copy.windowControls.maximize(appLabel)}>
      <svg className="mac-control-icon" viewBox="0 0 48 48" aria-hidden="true">
        <use href="/assets/icons/all-three.svg#window-maximize" />
      </svg>
    </button>
  </div>

  
  <div className="desktop-titlebar-title">
    <span>{resolvedTitle}</span>
  </div>
</header></>
  );
}
