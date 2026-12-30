import type { ReactNode } from 'react';
import { Link } from '../components/Link/Link';
import { findComponent } from './catalogue';
import './example.css';

export interface ExampleProps {
  title: string;
  intro: ReactNode;
  /** Component names as they appear in the sidebar. An unknown name throws, so the list can't go stale silently. */
  uses: string[];
  /** Anything the screen needs that has no component yet. */
  missing?: ReactNode;
  children: ReactNode;
}

/** Frame shared by Patterns and Kitchen Sink scenarios: heading, the working example, and the components it uses. */
export function Example({ title, intro, uses, missing, children }: ExampleProps) {
  return (
    <div className="ex">
      <header className="ex-stack-xs">
        <h1 className="type-titling-title-lg">{title}</h1>
        <p className="type-text-md ex-subtle">{intro}</p>
      </header>
      {children}
      <footer className="ex-uses type-text-sm">
        <h2 className="type-label-sm-strong">Components used</h2>
        <ul>
          {uses.map((name) => (
            <li key={name}><Link variant="inline" size="sm" href={findComponent(name).href} target="_top">{name}</Link></li>
          ))}
        </ul>
        {missing && <p><strong className="type-text-sm-strong">Waiting for a component: </strong>{missing}</p>}
      </footer>
    </div>
  );
}
