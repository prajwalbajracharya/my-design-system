import './start-here.css';

const id = (title: string) => title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
const CARDS: [name: string, story: string, text: string][] = [
  ['Task Review', 'Scenarios/Task Review', 'A list with a review-progress stepper, search, selection, bulk actions, status and priority. Select rows to bring up the action bar.'],
  ['Preferences', 'Scenarios/Preferences', 'A settings panel with toggles, radio choices, checkboxes, removable chips and an alert.'],
  ['Employee Snapshot', 'Scenarios/Employee Snapshot', 'A detail view with risk and status indicators, AI suggestions and a loading state.'],
  ['Unit Roster', 'Scenarios/Unit Roster', 'A table with three levels of rows, plus selection, row actions, sorting and a loading state.'],
  ['All Components', 'All Components', 'Every component on one page, grouped by level, rendered from its own stories.'],
];

/** Card grid on the Kitchen Sink introduction. Docs pages are always light, so the mode is pinned. */
export function StartHere() {
  return (
    <ul className="sh-grid sb-unstyled" data-theme="light">
      {CARDS.map(([name, story, text]) => (
        <li key={name}>
          <a className="sh-card" href={`./?path=/story/${id(`Kitchen Sink/${story}`)}--${id(name)}`} target="_top">
            <span className="type-label-lg">{name}</span>
            <span className="type-text-md sh-card__text">{text}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
