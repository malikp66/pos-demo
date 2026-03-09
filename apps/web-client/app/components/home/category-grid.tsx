import { Link } from 'react-router'

type CategoryItem = {
  name: string
  slug: string
  image_url: string
  publisher?: string
  is_featured?: boolean
  label?: string
}

type Props = {
  data: any[]
}

export default function CategoryGrid({ data }: Props) {
  // Flatten all items from API data
  const allItems: CategoryItem[] = []
  data?.forEach((category) => {
    if (category.items && Array.isArray(category.items)) {
      allItems.push(...category.items)
    }
  })

  // Define keywords for Provider HP
  const providerKeywords = [
    'telkomsel',
    'indosat',
    'xl',
    'tri',
    'smartfren',
    'by.u',
    'axis',
    'three',
  ]

  const providerHp = allItems.filter((item) => {
    const searchString = `${item.name} ${item.publisher}`.toLowerCase()
    return providerKeywords.some((keyword) => searchString.includes(keyword))
  })

  const layananLainnya = allItems.filter((item) => {
    const searchString = `${item.name} ${item.publisher}`.toLowerCase()
    return !providerKeywords.some((keyword) => searchString.includes(keyword))
  })

  const renderGrid = (items: CategoryItem[]) => {
    return (
      <div className="grid grid-cols-4 gap-3 mt-4">
        {items.map((item) => (
          <Link key={item.slug} to={`/order/${item.slug}`} className="h-full group">
            <div className="overflow-hidden rounded-2xl h-full flex flex-col bg-card border border-border/50 shadow-sm relative transform transition-all duration-300 ease-in-out hover:scale-105 hover:shadow-xl hover:border-primary/50">
              <div className="overflow-hidden relative p-3 pb-0 flex items-center justify-center">
                <img
                  src={
                    item.image_url.startsWith('http')
                      ? item.image_url
                      : `https://is3.cloudhost.id/gandsok${item.image_url}`
                  }
                  alt={item.name}
                  className="transition-all duration-500 object-contain w-14 h-14 md:w-16 md:h-16 group-hover:scale-110 drop-shadow-sm"
                  loading="lazy"
                />
              </div>

              <div className="px-2 pt-3 pb-4 flex-1 flex flex-col items-center text-center relative overflow-hidden">
                <h3 className="font-semibold text-xs md:text-sm text-foreground line-clamp-2 transition-colors duration-300 group-hover:text-primary">
                  {item.name}
                </h3>
              </div>
            </div>
          </Link>
        ))}
      </div>
    )
  }

  return (
    <div className="mt-8 space-y-8">
      {providerHp.length > 0 && (
        <section>
          <div className="flex items-center gap-2 mb-2">
            <h2 className="text-lg font-bold text-foreground">Provider HP</h2>
            <div className="h-px bg-border flex-1 ml-2"></div>
          </div>
          {renderGrid(providerHp)}
        </section>
      )}

      {layananLainnya.length > 0 && (
        <section>
          <div className="flex items-center gap-2 mb-2">
            <h2 className="text-lg font-bold text-foreground">Layanan Lainnya</h2>
            <div className="h-px bg-border flex-1 ml-2"></div>
          </div>
          {renderGrid(layananLainnya)}
        </section>
      )}
    </div>
  )
}
