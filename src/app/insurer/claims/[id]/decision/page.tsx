import { DecisionLetter } from '@/components/insurer/InsurerExtras';
import { CLAIM_ROWS, RAHIM_ID } from '@/data/claims';

export function generateStaticParams() {
  return [RAHIM_ID, ...CLAIM_ROWS.map((r) => r.id)].map((id) => ({ id }));
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <DecisionLetter id={id} />;
}
