export function parseProduct(b: any) {
  const title = String(b?.title ?? '').trim().slice(0, 90);
  const price = String(b?.price ?? '').replace(/\D/g, '');
  const sizes = [...new Set(String(b?.sizes ?? '').toUpperCase().split(/[\s,;/]+/).filter((s) => /^(\d{2}([.,]5)?|\d{2,3}[A-F]|XS|S|M|L|XL|XXL)$/.test(s)))].sort();
  return {
    title,
    price: price ? Math.min(Number(price), 100_000_000) : null,
    sizes,
    description: String(b?.description ?? '').trim().slice(0, 600) || null,
    categoryId: Number.isInteger(Number(b?.categoryId)) && Number(b.categoryId) > 0 ? Number(b.categoryId) : null,
  };
}
