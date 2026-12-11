import { CartDrawer } from '../features/cart/CartDrawer'
import { CategoryBar } from '../features/catalog/CategoryBar'
import { Hero } from '../features/catalog/Hero'
import { Occasions } from '../features/catalog/Occasions'
import { ProductGrid } from '../features/catalog/ProductGrid'
import { PromiseStrip } from '../features/catalog/PromiseStrip'
import { useStore } from '../features/catalog/StoreContext'
import { useCatalogFilter } from '../features/catalog/useCatalogFilter'
import { PromoBar } from '../features/layout/PromoBar'
import { SiteFooter } from '../features/layout/SiteFooter'
import { SiteHeader } from '../features/layout/SiteHeader'

export default function StorePage() {
  const { products, loading, error } = useStore()
  const filter = useCatalogFilter(products)

  return (
    <>
      <PromoBar />
      <SiteHeader search={filter.search} onSearch={filter.setSearch} />
      <CategoryBar categories={filter.categories} active={filter.occasion || filter.search ? null : filter.category} onSelect={filter.setCategory} />
      <main>
        <Hero />
        <PromiseStrip />
        <Occasions occasions={filter.occasions} active={filter.occasion} onToggle={filter.toggleOccasion} />
        <ProductGrid title={filter.title} products={filter.visible} loading={loading} error={error} />
      </main>
      <SiteFooter />
      <CartDrawer />
    </>
  )
}
