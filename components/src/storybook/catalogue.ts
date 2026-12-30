// Every public component, read from its own stories. Adding `src/components/<Name>/<Name>.stories.tsx` is enough to
// appear here, and so on Kitchen Sink / All Components. Storybook only; not part of the package.
import type { ComponentType } from 'react';
import { composeStories, type Meta } from '@storybook/react-vite';

export const LEVELS = ['Atoms', 'Molecules', 'Organisms'] as const;
export type Level = (typeof LEVELS)[number];
export interface CatalogueEntry {
  name: string;
  level: Level;
  /** The component's docs page. Relative, so it also works when Storybook is hosted in a subfolder. */
  href: string;
  Preview: ComponentType;
}

type StoryModule = Parameters<typeof composeStories>[0] & { default: Meta };
const modules = import.meta.glob<StoryModule>('../components/*/*.stories.tsx', { eager: true });

/** Same rule Storybook uses to turn a title into an id. */
const toId = (title: string) => title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const docsHref = (title: string) => `./?path=/docs/${toId(title)}--docs`;

/** The full variant grid if the component has one, else its states, else its first story. */
const pickPreview = (stories: Record<string, ComponentType>) =>
  stories.ComponentSet ?? stories.States ?? stories.TriggerStates ?? Object.values(stories)[0];

export const catalogue: CatalogueEntry[] = Object.entries(modules)
  .map(([file, mod]) => {
    const title = mod.default.title ?? '';
    const [level, name] = title.split('/');
    if (!LEVELS.includes(level as Level) || !name) {
      throw new Error(`${file}: story title "${title}" must be "<Level>/<Name>", with a level from ${LEVELS.join(', ')}.`);
    }
    // No project annotations: the surrounding story already applies the theme decorator.
    const Preview = pickPreview(composeStories(mod, {}) as unknown as Record<string, ComponentType>);
    return { name, level: level as Level, href: docsHref(title), Preview };
  })
  .sort((a, b) => a.name.localeCompare(b.name));

export function findComponent(name: string): CatalogueEntry {
  const entry = catalogue.find((c) => c.name === name);
  if (!entry) throw new Error(`No component story is titled "${name}".`);
  return entry;
}
