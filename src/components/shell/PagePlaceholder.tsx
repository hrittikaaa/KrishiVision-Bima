import { PageHeader } from './PageHeader';

/** Temporary stand-in until the workspace task replaces it. */
export function PagePlaceholder({ title, task }: { title: string; task: string }) {
  return (
    <div className="page">
      <PageHeader title={title} kicker={task} sub="This screen is built in a later task." />
    </div>
  );
}
