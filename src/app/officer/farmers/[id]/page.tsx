import { FarmerProfile } from '@/components/officer/OfficerExtras';

export function generateStaticParams() {
  return ['rahim', 'jahanara', 'shafiq', 'rokeya', 'kamal'].map((id) => ({ id }));
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <FarmerProfile id={id} />;
}
