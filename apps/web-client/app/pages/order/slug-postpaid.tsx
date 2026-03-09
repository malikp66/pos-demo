import { zodResolver } from '@hookform/resolvers/zod'
import { Badge } from '@repo/ui/components/ui/badge'
import { Button } from '@repo/ui/components/ui/button'
import { Input } from '@repo/ui/components/ui/input'
import { Label } from '@repo/ui/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@repo/ui/components/ui/select'
import { useAtomValue } from 'jotai'
import {
  InfoIcon,
  KeyRoundIcon,
  LoaderCircleIcon,
  PackageIcon,
  ShieldCheckIcon,
  TrendingDownIcon,
  ZapIcon,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { useFieldArray, useForm } from 'react-hook-form'
import Image from '~/components/image'
import { userAtom } from '~/store/user'
import { useInquiry } from '../../hooks/use-inquiry'
import CheckoutModal from './checkout-modal'
import {
  type InputField,
  type InquiryForm,
  inquirySchema,
  type OrderProducts,
  type ProductCategoryData,
} from './slug'

type Props = {
  data: ProductCategoryData | null
}

export default function OrderSlugPostpaidPage({ data }: Props) {
  const user = useAtomValue(userAtom)
  const defaultEmail = user.isSuccess && user.data?.email ? user.data.email : 'guest@example.com'
  const [selectedSubCategory, setSelectedSubCategory] = useState<string>(
    data?.product_sub_categories[0]?.name || '',
  )
  const [selectedProduct, setSelectedProduct] = useState<OrderProducts | null>(
    data?.product_sub_categories[0]?.products[0] || null,
  )

  const form = useForm<InquiryForm>({
    defaultValues: {
      product_id: selectedProduct?.id || '',
      phone_number: '',
      email: defaultEmail,
      payment_method_id: '',
      input_fields:
        data?.input_fields?.map((field) => ({
          name: field.name,
          value: '',
        })) || [],
    },
    resolver: zodResolver(inquirySchema),
    mode: 'onChange',
  })

  const {
    inquiry,
    handleInquiry,
    isLoading: isInquiryLoading,
  } = useInquiry({
    form,
    mutationKey: ['inquiry-postpaid', selectedProduct?.id || 'unknown'],
  })

  const { update } = useFieldArray({
    control: form.control,
    name: 'input_fields',
  })

  // Get selected subcategory data
  const currentSubCategory = data?.product_sub_categories.find(
    (sub) => sub.name === selectedSubCategory,
  )

  // Update form when product changes
  useEffect(() => {
    if (selectedProduct) {
      form.setValue('product_id', selectedProduct.id)
    }
  }, [selectedProduct, form])

  const onSubmit = handleInquiry

  // Get inquiry response data
  const inquiryData = inquiry.data?.data

  if (!data) {
    return (
      <div className="w-full md:max-w-7xl mx-auto space-y-4">
        <p className="text-center text-muted-foreground">Product data not found</p>
      </div>
    )
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="pb-24">
      <div className="w-full md:max-w-2xl mx-auto space-y-6 mt-4">
        {/* Title */}
        <div className="flex items-center gap-4 px-2">
          <div className="w-12 h-12 rounded-xl border border-border/50 overflow-hidden bg-card shrink-0 flex items-center justify-center">
            <Image src={data.image_url} alt="" className="w-full h-full object-contain" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-foreground">{data.name}</h2>
            <p className="text-xs text-muted-foreground line-clamp-1">
              {data.description || 'Pilih produk dan masukkan nomor tujuan'}
            </p>
          </div>
        </div>

        {/* Info Banner */}
        <div className="bg-blue-50 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-500/20 rounded-xl p-3 flex gap-3 shadow-sm mx-2 md:mx-0">
          <InfoIcon className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0" />
          <p className="text-xs text-blue-800 dark:text-blue-300">
            Pilih kategori / produk terlebih dahulu lalu masukkan data pelanggan untuk mengecek
            tagihan Anda.
          </p>
        </div>

        {/* 1. Select Product Section */}
        <div className="bg-card w-full rounded-2xl shadow-sm border border-border/50 p-4 space-y-4">
          <div className="inline-flex gap-2 items-center text-primary mb-2">
            <PackageIcon className="w-5 h-5" />
            <h2 className="text-base font-bold">1. Pilih Produk</h2>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label
                htmlFor="subcategory"
                className="text-xs font-semibold text-muted-foreground uppercase"
              >
                Kategori Layanan <span className="text-destructive">*</span>
              </Label>
              <Select
                value={selectedSubCategory}
                onValueChange={(value) => {
                  setSelectedSubCategory(value)
                  const subCat = data?.product_sub_categories.find((sub) => sub.name === value)
                  if (subCat?.products[0]) {
                    setSelectedProduct(subCat.products[0])
                  }
                }}
              >
                <SelectTrigger className="w-full h-12 rounded-xl bg-muted/50 focus-visible:ring-primary/50 text-base">
                  <SelectValue placeholder="Pilih kategori" />
                </SelectTrigger>
                <SelectContent>
                  {data?.product_sub_categories.map((subCategory) => (
                    <SelectItem key={subCategory.name} value={subCategory.name}>
                      {subCategory.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="product"
                className="text-xs font-semibold text-muted-foreground uppercase"
              >
                Produk Detail <span className="text-destructive">*</span>
              </Label>
              <Select
                value={selectedProduct?.id || ''}
                onValueChange={(value) => {
                  const product = currentSubCategory?.products.find((p) => p.id === value)
                  if (product) {
                    setSelectedProduct(product)
                  }
                }}
              >
                <SelectTrigger className="w-full h-12 rounded-xl bg-muted/50 focus-visible:ring-primary/50 text-base">
                  <SelectValue placeholder="Pilih produk" />
                </SelectTrigger>
                <SelectContent>
                  {currentSubCategory?.products.map((product) => (
                    <SelectItem key={product.id} value={product.id}>
                      {product.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Hidden internal inputs */}
        <input type="hidden" {...form.register('email')} />
        <input type="hidden" {...form.register('phone_number')} />

        {/* 2. Customer Data Section */}
        {data.input_fields && data.input_fields.length > 0 && (
          <div className="bg-card w-full rounded-2xl shadow-sm border border-border/50 p-4 space-y-4">
            <div className="inline-flex gap-2 items-center text-primary mb-2">
              <KeyRoundIcon className="w-5 h-5" />
              <h2 className="text-base font-bold">2. Data Pelanggan</h2>
            </div>

            <div className="space-y-4">
              {data.input_fields.map((field: InputField, index: number) => {
                if (field.type === 'select') {
                  return (
                    <div key={field.name} className="space-y-2">
                      <Label
                        htmlFor={field.name}
                        className="text-xs font-semibold text-muted-foreground uppercase flex items-center gap-1"
                      >
                        {field.title}
                        {field.is_required && <span className="text-destructive">*</span>}
                      </Label>
                      <Select
                        value={form.watch(`input_fields.${index}.value`)}
                        onValueChange={(value) => {
                          update(index, { name: field.name, value })
                        }}
                      >
                        <SelectTrigger className="w-full h-12 rounded-xl bg-muted/50 focus-visible:ring-primary/50 text-base">
                          <SelectValue placeholder={field.placeholder} />
                        </SelectTrigger>
                        <SelectContent>
                          {field.options?.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {form.formState.errors.input_fields?.[index]?.value && (
                        <p className="text-xs text-destructive">
                          {form.formState.errors.input_fields[index]?.value?.message}
                        </p>
                      )}
                    </div>
                  )
                } else {
                  return (
                    <div key={field.name} className="space-y-2">
                      <Label
                        htmlFor={field.name}
                        className="text-xs font-semibold text-muted-foreground uppercase flex items-center gap-1"
                      >
                        {field.title}
                        {field.is_required && <span className="text-destructive">*</span>}
                      </Label>
                      <Input
                        type={field.type}
                        id={field.name}
                        placeholder={field.placeholder}
                        className="w-full h-12 rounded-xl bg-muted/50 focus-visible:ring-primary/50 text-lg font-medium"
                        {...form.register(`input_fields.${index}.value`)}
                        disabled={isInquiryLoading}
                      />
                      {form.formState.errors.input_fields?.[index]?.value && (
                        <p className="text-xs text-destructive">
                          {form.formState.errors.input_fields[index]?.value?.message}
                        </p>
                      )}
                    </div>
                  )
                }
              })}
            </div>
          </div>
        )}

        {/* Submit */}
        <div className="bg-card w-full rounded-2xl shadow-sm border border-border/50 p-4 space-y-4">
          <Button
            type="submit"
            className="w-full h-14 rounded-xl text-lg shadow-lg font-bold"
            disabled={isInquiryLoading || !form.formState.isValid}
          >
            {isInquiryLoading ? (
              <>
                <LoaderCircleIcon className="w-5 h-5 mr-2 animate-spin" />
                Mengecek Tagihan...
              </>
            ) : (
              <>
                <ZapIcon className="w-5 h-5 mr-2" />
                Cek Tagihan
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Checkout Modal */}
      {inquiry.isSuccess && inquiryData && <CheckoutModal data={inquiryData} />}
    </form>
  )
}
