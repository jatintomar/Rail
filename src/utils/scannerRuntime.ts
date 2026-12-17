import scannerJs from '../../android-app/app/src/main/assets/scanner.js?raw';
import autofillJs from '../../android-app/app/src/main/assets/autofill.js?raw';

export interface ScanTraceItem {
  key: string;
  selector: string;
  tier: string;
  tag: string;
  ignoredAutoId: string | null;
}

export interface ScanResult {
  detectedMap: Record<string, string>;
  trace: ScanTraceItem[];
}

export interface AutoFillReport {
  filledFields: string[];
  clickedActions: string[];
  skippedKeys: string[];
}

declare global {
  interface Window {
    __TATKAL_SIMULATOR_MODE__?: boolean;
    scanAngularDom?: (rootElement: HTMLElement) => ScanResult;
    runAutoFill?: (
      userConfigInput: unknown,
      savedSelectorsInput: unknown,
      rootScope?: HTMLElement
    ) => AutoFillReport;
  }
}

let scriptsBootstrapped = false;

function ensureScriptsLoaded(): void {
  if (scriptsBootstrapped && window.scanAngularDom && window.runAutoFill) {
    return;
  }
  window.__TATKAL_SIMULATOR_MODE__ = true;
  const runScannerInit = new Function(scannerJs);
  runScannerInit();
  const runAutoFillInit = new Function(autofillJs);
  runAutoFillInit();
  scriptsBootstrapped = true;
}

export function executeSimulatorScan(container: HTMLElement): ScanResult {
  ensureScriptsLoaded();
  if (!window.scanAngularDom) {
    return { detectedMap: {}, trace: [] };
  }
  return window.scanAngularDom(container);
}

export function executeSimulatorAutoFill(
  container: HTMLElement,
  userConfig: unknown,
  selectors: Record<string, string>
): AutoFillReport {
  ensureScriptsLoaded();
  if (!window.runAutoFill) {
    return { filledFields: [], clickedActions: [], skippedKeys: [] };
  }
  return window.runAutoFill(userConfig, selectors, container);
}
