import scannerJs from '../../android-app/app/src/main/assets/scanner.js?raw';
import autofillJs from '../../android-app/app/src/main/assets/autofill.js?raw';
import captureJs from '../../android-app/app/src/main/assets/capture.js?raw';
import { BookingFormProfile } from '../data/androidFiles';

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

export interface CaptureResult {
  capturedData: Partial<BookingFormProfile>;
  capturedCount: number;
  capturedKeys: string[];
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
    captureFormFromDom?: (
      savedSelectorsInput: unknown,
      rootScope?: HTMLElement
    ) => CaptureResult;
    triggerAvailabilityClick?: (
      savedSelectorsInput: unknown,
      rootScope?: HTMLElement
    ) => boolean;
  }
}

let scriptsBootstrapped = false;

function ensureScriptsLoaded(): void {
  if (
    scriptsBootstrapped &&
    window.scanAngularDom &&
    window.runAutoFill &&
    window.captureFormFromDom
  ) {
    return;
  }
  window.__TATKAL_SIMULATOR_MODE__ = true;
  new Function(scannerJs)();
  new Function(autofillJs)();
  new Function(captureJs)();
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

export function executeSimulatorCapture(
  container: HTMLElement,
  selectors: Record<string, string>
): CaptureResult {
  ensureScriptsLoaded();
  if (!window.captureFormFromDom) {
    return { capturedData: {}, capturedCount: 0, capturedKeys: [] };
  }
  return window.captureFormFromDom(selectors, container);
}
