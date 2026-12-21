import { useNavigate, useParams } from 'react-router-dom';
import { AppShell } from '@/components/layout/AppShell';
import { CategoryCard } from '@/components/common/CategoryCard';
import { WorkerCard } from '@/components/common/WorkerCard';
import { JobCard } from '@/components/common/JobCard';
import { Button } from '@/components/ui/Button';
import { useMarketplaceStore } from '@/stores/useMarketplaceStore';

export function CategoriesPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { categories, workers, jobs } = useMarketplaceStore();

  const selectedCategory = slug ? categories.find((c) => c.slug === slug) : undefined;
  const catWorkers = selectedCategory
    ? workers.filter((w) => w.isPublished && w.primaryCategorySlug === selectedCategory.slug)
    : [];
  const catJobs = selectedCategory
    ? jobs.filter((j) => j.status === 'published' && j.categorySlug === selectedCategory.slug)
    : [];

  return (
    <AppShell>
      <div className="mx-auto max-w-[1280px] px-4 md:px-8 lg:px-12 py-8 space-y-8">
        {selectedCategory ? (
          <>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
                  {selectedCategory.name}
                </h1>
                <p className="text-sm text-[#64748B] mt-1">{selectedCategory.description}</p>
              </div>
              <Button variant="outline" size="sm" onClick={() => navigate('/categories')}>
                All Categories
              </Button>
            </div>

            <div>
              <h2 className="text-xl font-bold text-[#0F172A] mb-4">
                Available {selectedCategory.name} Workers ({catWorkers.length})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {catWorkers.map((w) => (
                  <WorkerCard
                    key={w.id}
                    worker={w}
                    onHireClick={() => navigate(`/workers/${w.id}`)}
                  />
                ))}
              </div>
            </div>

            <div>
              <h2 className="text-xl font-bold text-[#0F172A] mb-4">
                Open {selectedCategory.name} Jobs ({catJobs.length})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {catJobs.map((j) => (
                  <JobCard
                    key={j.id}
                    job={j}
                    onApplyClick={() => navigate(`/jobs/${j.id}`)}
                  />
                ))}
              </div>
            </div>
          </>
        ) : (
          <>
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
                All Work Categories
              </h1>
              <p className="text-sm text-[#64748B] mt-1">
                Select any trade to view nearby workers and open job postings.
              </p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {categories.map((cat) => (
                <CategoryCard
                  key={cat.id}
                  category={cat}
                  workerCount={
                    workers.filter((w) => w.isPublished && w.primaryCategorySlug === cat.slug).length
                  }
                />
              ))}
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
}
