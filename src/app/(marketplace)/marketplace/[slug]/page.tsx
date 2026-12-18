export default async function MarketplaceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  return (
    <article className="space-y-4">
      <h1 className="text-2xl font-bold capitalize">
        {slug.replaceAll("-", " ")}
      </h1>
      <p className="text-slate-600">
        Halaman detail solusi riset untuk slug: <code>{slug}</code>
      </p>
    </article>
  );
}
