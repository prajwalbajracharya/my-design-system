import type { ProgressBarSemantic } from './ProgressBar';

/** The screenshot's example content per semantic. Shared by stories and the review page. */
export const EXAMPLES: Record<ProgressBarSemantic, { value: number; helperText: string; action?: string }> = {
  info: { value: 70, helperText: '1 minute remaining' },
  warning: { value: 70, helperText: 'Connection lost. Retrying…' },
  error: { value: 70, helperText: 'TB_test.pdf failed to upload.', action: 'Retry' },
  success: { value: 100, helperText: 'All documents uploaded' },
};
