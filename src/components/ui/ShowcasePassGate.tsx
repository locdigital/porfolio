import { createHash } from "node:crypto";
import { Lock } from "../icons/phosphor";
import { getUiCopy } from "../../i18n/ui";
interface Props {
  id: string;
  password: string | string[];
  storageKey?: string;
  eyebrow?: string;
  title?: string;
  description?: string;
  inputLabel?: string;
  placeholder?: string;
  buttonLabel?: string;
  successLabel?: string;
  errorMessage?: string;
}
import "./ShowcasePassGate.styles.css";

import InlineScript from "@/components/next/InlineScript";

export default function ShowcasePassGate(props: Props & { children?: React.ReactNode }) {
const gateCopy = getUiCopy().passGate;

const {
  id,
  password,
  storageKey = `${id}:unlocked`,
  title = gateCopy.title,
  description = gateCopy.description,
  inputLabel = gateCopy.inputLabel,
  placeholder = gateCopy.placeholder,
  buttonLabel = gateCopy.buttonLabel,
  successLabel = gateCopy.successLabel,
  errorMessage = gateCopy.errorMessage,
} = props;

const checkingLabel = gateCopy.checkingLabel;
const passList = Array.isArray(password) ? password : [password];
const passwordHashes = passList.map((p) => createHash("sha256").update(p.trim().toLowerCase()).digest("hex"));

  return (
    <><section className="page-section showcase-pass-gate" id={id} data-showcase-pass-gate="" aria-labelledby={`${id}-title`} data-scope-cishibkh="">
  <div className="showcase-pass-gate-layout" data-gate-panel="" data-scope-cishibkh="">
    <div className="showcase-pass-gate-copy" data-scope-cishibkh="">
      <Lock className="showcase-pass-gate-icon" size={20} weight="regular" aria-hidden="true" />
      <div className="showcase-pass-gate-text" data-scope-cishibkh="">
        <h3 className="showcase-pass-gate-title" id={`${id}-title`} data-scope-cishibkh="">{title}</h3>
        <p className="showcase-pass-gate-description" data-scope-cishibkh="">{description}</p>
        <p className="showcase-pass-gate-success" data-gate-success="" hidden data-scope-cishibkh="">{successLabel}</p>
      </div>
    </div>

    <form className="showcase-pass-gate-form" data-gate-form="" data-scope-cishibkh="">
      <label className="showcase-pass-gate-label" htmlFor={`${id}-input`} data-scope-cishibkh="">{inputLabel}</label>
      <div className="showcase-pass-gate-row" data-scope-cishibkh="">
        <input id={`${id}-input`} className="showcase-pass-gate-input" data-gate-input="" type="password" autoComplete="off" inputMode="text" placeholder={placeholder} aria-invalid="false" aria-describedby={`${id}-error`} data-scope-cishibkh="" />
        <button className="showcase-pass-gate-button" type="submit" data-scope-cishibkh="">
          <span data-gate-button-label="" data-scope-cishibkh="">{buttonLabel}</span>
        </button>
      </div>
      <p className="showcase-pass-gate-error" id={`${id}-error`} data-gate-error="" role="alert" aria-live="polite" hidden data-scope-cishibkh="" />
    </form>
  </div>

  <div className="showcase-pass-gate-reveal" data-gate-reveal="" hidden data-scope-cishibkh="">
    {props.children}
  </div>

<InlineScript code={"\n  (() => {\n    const root = document.getElementById(id);\n    if (!root || root.dataset.gateReady === \"true\") return;\n\n    root.dataset.gateReady = \"true\";\n\n    const form = root.querySelector(\"[data-gate-form]\");\n    const input = root.querySelector(\"[data-gate-input]\");\n    const reveal = root.querySelector(\"[data-gate-reveal]\");\n    const success = root.querySelector(\"[data-gate-success]\");\n    const error = root.querySelector(\"[data-gate-error]\");\n    const button = form?.querySelector(\"button\");\n    const buttonLabel = button?.querySelector(\"[data-gate-button-label]\");\n    const initialButtonLabel = buttonLabel?.textContent || \"Unlock\";\n    const initialPlaceholder = input?.getAttribute(\"placeholder\") || \"Enter access code\";\n\n    if (!form || !input || !reveal || !button) return;\n\n    let isShowingError = false;\n    let isSubmitting = false;\n\n    const toHex = (buffer) =>\n      Array.from(new Uint8Array(buffer))\n        .map((byte) => byte.toString(16).padStart(2, \"0\"))\n        .join(\"\");\n\n    const hash = async (value) => {\n      if (!window.crypto?.subtle) return \"\";\n      const bytes = new TextEncoder().encode(value);\n      return toHex(await window.crypto.subtle.digest(\"SHA-256\", bytes));\n    };\n\n    const unlock = () => {\n      root.dataset.unlocked = \"true\";\n      form.hidden = true;\n      reveal.hidden = false;\n      if (success) success.hidden = false;\n    };\n\n    const setLoading = (loading) => {\n      isSubmitting = loading;\n      button.disabled = loading;\n      button.setAttribute(\"aria-busy\", loading ? \"true\" : \"false\");\n      root.dataset.loading = loading ? \"true\" : \"false\";\n      if (buttonLabel) buttonLabel.textContent = loading ? checkingLabel : initialButtonLabel;\n    };\n\n    const resetErrorState = () => {\n      if (!isShowingError) return;\n      isShowingError = false;\n      input.setAttribute(\"aria-invalid\", \"false\");\n      input.setAttribute(\"placeholder\", initialPlaceholder);\n      input.classList.remove(\"has-error\", \"is-shaking\");\n      if (error) {\n        error.textContent = \"\";\n        error.hidden = true;\n      }\n    };\n\n    const showErrorState = () => {\n      const message = errorMessage || \"Incorrect access code. Please try again.\";\n      isShowingError = true;\n      input.value = \"\";\n      input.setAttribute(\"aria-invalid\", \"true\");\n      input.setAttribute(\"placeholder\", message);\n      if (error) {\n        error.textContent = message;\n        error.hidden = false;\n      }\n      input.classList.add(\"has-error\");\n      input.classList.remove(\"is-shaking\");\n      void input.offsetWidth;\n      input.classList.add(\"is-shaking\");\n    };\n\n    input.addEventListener(\"input\", resetErrorState);\n    input.addEventListener(\"keydown\", (e) => {\n      if (isShowingError && e.key !== \"Enter\") {\n        resetErrorState();\n      }\n    });\n\n    try {\n      if (window.sessionStorage.getItem(storageKey) === \"true\") unlock();\n    } catch {\n      /* Ignore private browsing storage errors. */\n    }\n\n    form.addEventListener(\"submit\", async (event) => {\n      event.preventDefault();\n\n      if (isSubmitting) return;\n\n      resetErrorState();\n      setLoading(true);\n      const rawVal = input.value.trim().toLowerCase();\n      if (!rawVal) {\n        showErrorState();\n        setLoading(false);\n        return;\n      }\n\n      const digest = await hash(rawVal);\n\n      if (passwordHashes.includes(digest)) {\n        try {\n          window.sessionStorage.setItem(storageKey, \"true\");\n        } catch {\n          /* Unlocking still works even when storage is unavailable. */\n        }\n        unlock();\n      } else {\n        showErrorState();\n        setLoading(false);\n      }\n    });\n  })();\n"} vars={{ id, passwordHashes, storageKey, errorMessage, checkingLabel }} />
</section></>
  );
}
