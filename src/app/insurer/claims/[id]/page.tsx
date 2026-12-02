import { PagePlaceholder } from '@/components/shell/PagePlaceholder';
import { CLAIM_ROWS, RAHIM_ID } from '@/data/claims';

export function generateStaticParams() {
  return [RAHIM_ID, ...CLAIM_ROWS.map((r) => r.id)].map((id) => ({ id }));
}

export default function Page() {
  return <PagePlaceholder title="Claim review" task="Task 9" />;
}
