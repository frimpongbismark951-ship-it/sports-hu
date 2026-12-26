import type { Product } from '../types';
import { formatGHS } from '../lib/format';
import { ProductVisual } from './ProductVisual';

interface ProductCardProps {
  product: Product;
  onViewDetails: (product: Product) => void;
  onOrderNow: (product: Product) => void;
}

export function ProductCard({
  product,
  onViewDetails,
  onOrderNow,
}: ProductCardProps) {
  const outOfStock = product.stock_status === 'Out of Stock' || product.stock <= 0;

  return (
    <article className="group flex flex-col bg-white rounded-xl border border-slate-200 overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:shadow-slate-900/5">
      <button
        type="button"
        onClick={() => onViewDetails(product)}
        className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100 cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-nq-royal"
        aria-label={`View details for ${product.name}`}
      >
        <ProductVisual
          imageUrl={product.image_url}
          variant={product.visual_variant}
          alt={product.name}
          category={product.category}
        />
      </button>

      <div className="flex-1 flex flex-col p-5 gap-3">
        {/* Clean Unboxed Metadata */}
        <div className="flex items-center justify-between gap-2 text-xs text-slate-500 font-medium">
          <span className="truncate">{product.category}</span>
          <span
            className={`shrink-0 font-semibold ${
              outOfStock
                ? 'text-red-700'
                : product.stock_status === 'Low Stock'
                  ? 'text-amber-700'
                  : 'text-emerald-700'
            }`}
          >
            {outOfStock ? 'Out of Stock' : product.stock_status}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onViewDetails(product)}
          className="text-left cursor-pointer"
        >
          <h3 className="text-base font-bold text-slate-900 leading-snug group-hover:text-nq-royal transition-colors">
            {product.name}
          </h3>
        </button>

        <p className="text-sm text-slate-600 leading-relaxed line-clamp-2 flex-1">
          {product.description}
        </p>

        <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
          <span className="text-lg font-extrabold text-nq-blue tabular-nums font-mono">
            {formatGHS(product.price)}
          </span>
          {product.sizes.length > 0 && (
            <span className="text-xs text-slate-500 truncate max-w-[120px]">
              {product.sizes.length} {product.sizes.length === 1 ? 'option' : 'sizes'}
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => onViewDetails(product)}
            className="px-3 py-2.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-800 hover:border-nq-blue hover:text-nq-blue transition-colors whitespace-nowrap cursor-pointer"
          >
            View Product
          </button>
          <button
            type="button"
            onClick={() => onOrderNow(product)}
            disabled={outOfStock}
            className="px-3 py-2.5 rounded-lg bg-nq-yellow text-nq-navy text-xs font-bold hover:bg-nq-yellow-hover transition-colors whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {outOfStock ? 'Unavailable' : 'Order Now'}
          </button>
        </div>
      </div>
    </article>
  );
}
