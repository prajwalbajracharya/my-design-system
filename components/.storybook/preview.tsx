import type { Preview } from '@storybook/react-vite';
import '../src/styles/tokens';
import '../src/styles/storybook.css';

const preview: Preview = {
  globalTypes: {
    theme: {
      description: 'Colour mode',
      toolbar: {
        title: 'Theme',
        icon: 'mirror',
        items: [
          { value: 'light', title: 'Light' },
          { value: 'dark', title: 'Dark' },
          { value: 'side-by-side', title: 'Light + Dark' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { theme: 'light' },
  decorators: [
    (Story, context) => {
      const theme = context.globals.theme ?? 'light';
      const panel = (mode: 'light' | 'dark') => (
        <div data-theme={mode} className="sb-theme-panel">
          <Story />
        </div>
      );
      if (theme === 'side-by-side') {
        return (
          <div className="sb-theme-split">
            {panel('light')}
            {panel('dark')}
          </div>
        );
      }
      return panel(theme);
    },
  ],
  parameters: {
    layout: 'fullscreen',
    controls: { expanded: true },
    options: {
      // Sidebar order. A new component picks its level in its story title, e.g. 'Molecules/Search' (see README).
      storySort: {
        order: [
          'Foundations', ['Design Tokens', 'Typography Tokens'],
          'Atoms', 'Molecules', 'Organisms', 'Patterns',
          'Kitchen Sink', ['Introduction', 'Scenarios', ['Task Review', 'Preferences', 'Employee Snapshot', 'Unit Roster'], 'All Components'],
          'Internal',
        ],
        method: 'alphabetical',
      },
    },

    a11y: {
      // 'todo' - show a11y violations in the test UI only
      // 'error' - fail CI on a11y violations
      // 'off' - skip a11y checks entirely
      test: 'todo'
    }
  },
};
export default preview;
