import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { CategoryIcon } from './CategoryIcon';
import type { Category } from '@/types';

interface CategoryCardProps {
  category: Category;
  workerCount?: number;
  selected?: boolean;
  onClick?: () => void;
}

export function CategoryCard({
  category,
  workerCount,
  selected = false,
  onClick,
}: CategoryCardProps) {
  const { t } = useTranslation();
  const label = t(`categories.${category.slug}`, { defaultValue: category.name });

  const content = (
    <div
      className={`group flex flex-col items-center text-center p-4 rounded-[16px] border transition-all min-h-[120px] justify-center ${
        selected
          ? 'border-[#2563EB] bg-[#EFF6FF] shadow-sm'
          : 'border-[#E2E8F0] bg-white hover:border-[#2563EB]/40 hover:shadow-card'
      }`}
    >
      <div
        className={`h-12 w-12 rounded-[12px] flex items-center justify-center mb-3 transition-colors ${
          selected
            ? 'bg-[#2563EB] text-white'
            : 'bg-[#EFF6FF] text-[#2563EB] group-hover:bg-[#2563EB] group-hover:text-white'
        }`}
      >
        <CategoryIcon name={category.iconName} className="h-6 w-6" />
      </div>
      <span className="text-sm font-semibold text-[#0F172A] leading-snug">{label}</span>
      {typeof workerCount === 'number' && workerCount > 0 && (
        <span className="mt-1 text-xs text-[#64748B]">
          {t('categories.workersAvailable', { count: workerCount })}
        </span>
      )}
    </div>
  );

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className="w-full text-left cursor-pointer">
        {content}
      </button>
    );
  }

  return (
    <Link to={`/categories/${category.slug}`} className="block">
      {content}
    </Link>
  );
}
