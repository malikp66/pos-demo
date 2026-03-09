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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@repo/ui/components/ui/tabs'
import { useAtomValue } from 'jotai'
import {
  CheckIcon,
  ContactIcon,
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
import { formatPrice } from '~/utils/format'
import { useInquiry } from '../../hooks/use-inquiry'
import CheckoutModal from './checkout-modal'
import PaymentSection from './payment-section'
import {
  type InquiryForm,
  inquirySchema,
  type LoaderData,
  type OrderProducts,
  type ProductCategoryData,
} from './slug'

export default function OrderSlugPrepaidPage({
  data,
  loaderData,
}: {
  data: ProductCategoryData
  loaderData: LoaderData
}) {
  const user = useAtomValue(userAtom)
  const defaultEmail = user.isSuccess && user.data?.email ? user.data.email : 'guest@example.com'

  const form = useForm<InquiryForm>({
    defaultValues: {
      product_id: data.product_sub_categories[0]?.products[0]?.id || '',
      phone_number: '',
      email: defaultEmail,
      payment_method_id: '',
      input_fields:
        data.input_fields?.map((field: any) => ({
          name: field.name,
          value: '',
        })) || [],
    },
    resolver: zodResolver(inquirySchema),
    mode: 'onChange',
  })

  const { inquiry, handleInquiry } = useInquiry({
    form,
    mutationKey: ['inquiry', data.product_sub_categories[0]?.products[0]?.id],
  })

  const [selectedItem, setSelectedItem] = useState<OrderProducts | null>(
    data.product_sub_categories[0]?.products[0] || null,
  )

  const { update } = useFieldArray({
    control: form.control,
    name: 'input_fields',
  })

  // Update form when selectedItem changes
  useEffect(() => {
    if (selectedItem) {
      form.setValue('product_id', selectedItem.id)
    }
  }, [selectedItem, form])

  const onSubmit = handleInquiry

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="pb-24">
      <div className="w-full md:max-w-2xl mx-auto space-y-6 mt-4">
        {/* Title */}
        <div className="flex items-center gap-4 px-2">
          <div className="w-12 h-12 rounded-xl border border-border/50 overflow-hidden bg-card shrink-0 flex items-center justify-center">
            <Image
              src={loaderData.data?.image_url || ''}
              alt=""
              className="w-full h-full object-contain"
            />
          </div>
          <div>
            <h2 className="text-xl font-bold text-foreground">{data.name}</h2>
            <p className="text-xs text-muted-foreground line-clamp-1">
              {data.description || 'Pilih produk dan masukkan nomor tujuan'}
            </p>
          </div>
        </div>

        {/* 1. Input Section */}
        <div className="bg-card w-full rounded-2xl shadow-sm border border-border/50 p-4 space-y-4">
          <div className="inline-flex gap-2 items-center text-primary mb-2">
            <KeyRoundIcon className="w-5 h-5" />
            <h2 className="text-base font-bold">1. Masukkan Detail Akun</h2>
          </div>

          <div className="space-y-4">
            {/* Base Form Inputs (Email & Phone usually hidden or implied, but we need Phone for PPOB generally) */}
            <div className="w-full">
              <Label
                htmlFor="phone_number"
                className="text-xs font-semibold text-muted-foreground uppercase"
              >
                Nomor Handphone / WhatsApp (Struk)
              </Label>
              <Input
                {...form.register('phone_number')}
                type="text"
                id="phone_number"
                className="w-full mt-2 h-12 rounded-xl bg-muted/50 focus-visible:ring-primary/50 text-lg font-medium"
                placeholder="08123456789"
              />
              {form.formState.errors.phone_number && (
                <p className="text-destructive text-xs mt-1">
                  {form.formState.errors.phone_number.message}
                </p>
              )}
            </div>

            {/* Dynamic Input Fields (e.g., Target Player ID) */}
            {data.input_fields.map((input: any, index: number) => {
              if (input.type === 'select') {
                return (
                  <div className="w-full" key={input.title}>
                    <Label
                      htmlFor={`input_fields.${index}.value`}
                      className="text-xs font-semibold text-muted-foreground uppercase"
                    >
                      {input.title}
                    </Label>
                    <Select
                      value={form.watch(`input_fields.${index}.value`)}
                      onValueChange={(value) => {
                        update(index, { name: input.name, value })
                      }}
                    >
                      <SelectTrigger className="w-full mt-2 h-12 rounded-xl bg-muted/50 focus-visible:ring-primary/50 text-base">
                        <SelectValue placeholder={input.placeholder} />
                      </SelectTrigger>
                      <SelectContent>
                        {input.options.map((option: any) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {form.formState.errors.input_fields?.[index]?.value && (
                      <p className="text-destructive text-xs mt-1">
                        {form.formState.errors.input_fields[index]?.value?.message}
                      </p>
                    )}
                  </div>
                )
              } else {
                return (
                  <div className="w-full" key={input.title}>
                    <Label
                      htmlFor={`input_fields.${index}.value`}
                      className="text-xs font-semibold text-muted-foreground uppercase"
                    >
                      {input.title}
                    </Label>
                    <Input
                      {...form.register(`input_fields.${index}.value`)}
                      type={input.type}
                      id={`input_fields.${index}.value`}
                      className="w-full mt-2 h-12 rounded-xl bg-muted/50 focus-visible:ring-primary/50 text-lg font-medium"
                      placeholder={input.placeholder}
                    />
                    {form.formState.errors.input_fields?.[index]?.value && (
                      <p className="text-destructive text-xs mt-1">
                        {form.formState.errors.input_fields[index]?.value?.message}
                      </p>
                    )}
                  </div>
                )
              }
            })}
          </div>
        </div>

        {/* Hidden Email field as it's auto-filled */}
        <input type="hidden" {...form.register('email')} />

        {/* 2. Select Product Section */}
        <div className="bg-card w-full rounded-2xl shadow-sm border border-border/50 p-4 space-y-4">
          <div className="inline-flex gap-2 items-center text-primary mb-2">
            <PackageIcon className="w-5 h-5" />
            <h2 className="text-base font-bold">2. Pilih Nominal</h2>
          </div>

          <Tabs defaultValue={data.product_sub_categories[0]?.name ?? ''} className="w-full">
            <TabsList className="w-full h-auto flex flex-wrap justify-start bg-transparent p-0 gap-2 mb-4">
              {data.product_sub_categories.map((subCategory: any) => (
                <TabsTrigger
                  key={subCategory.name}
                  value={subCategory.name}
                  className="rounded-full border border-border/50 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:border-primary"
                >
                  {subCategory.name}
                </TabsTrigger>
              ))}
            </TabsList>
            {data.product_sub_categories.map((subCategory: any) => (
              <TabsContent key={subCategory.name} value={subCategory.name} className="mt-0">
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                  {subCategory.products.map((item: any) => (
                    <div key={item.id} className="relative pt-4 h-full">
                      {/* Label Text - Positioned above the card */}
                      {item.label_text && (
                        <div className="absolute top-0 left-0 z-20 bg-linear-to-r from-green-500 to-emerald-600 text-white text-xs font-bold px-2 py-1 rounded-full shadow-lg">
                          {item.label_text}
                        </div>
                      )}

                      <div
                        onClick={() => item.is_available && setSelectedItem(item)}
                        className={`
                      h-full group relative rounded-xl border transition-all duration-300 cursor-pointer flex flex-col
                      ${
                        selectedItem?.id === item.id
                          ? 'border-primary shadow-lg shadow-primary/20 ring-2 ring-primary/20 scale-[1.02]'
                          : 'border-border dark:border-foreground/20 hover:border-primary/50'
                      }
                      ${
                        !item.is_available
                          ? 'opacity-60 cursor-not-allowed grayscale'
                          : 'hover:scale-[1.02] hover:shadow-md'
                      }
                    `}
                      >
                        {/* Selection Indicator */}
                        {selectedItem === item.id && (
                          <div className="absolute top-2 right-2 z-20 w-6 h-6 bg-primary rounded-full flex items-center justify-center animate-in fade-in zoom-in duration-200">
                            <CheckIcon className="w-4 h-4 text-primary-foreground" />
                          </div>
                        )}

                        {/* Unavailable Overlay */}
                        {!item.is_available && (
                          <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-10 rounded-xl">
                            <span className="text-white font-semibold text-sm bg-gray-800 px-3 py-1 rounded-full">
                              Stok Habis
                            </span>
                          </div>
                        )}

                        {/* Hover Glow Effect */}
                        <div className="absolute inset-0 bg-linear-to-r from-primary/5 via-transparent to-primary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-xl" />

                        <div className="p-3">
                          <div className="flex items-center gap-2 mb-2">
                            <Image
                              src={item.image_url}
                              alt={item.name}
                              className="w-8 h-8 transition-transform duration-300 group-hover:scale-110"
                            />
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-semibold text-foreground truncate">
                                {item.name}
                              </p>
                              <p className="text-xs text-muted-foreground">{item.sub_name}</p>
                            </div>
                          </div>

                          {/* Stock indicator */}
                          {item.stock < 200 && item.is_available && (
                            <div className="mb-2">
                              <span className="text-xs text-orange-600 border-orange-200">
                                <TrendingDownIcon className="inline w-3 h-3 mr-1" />
                                Stok Menipis
                              </span>
                            </div>
                          )}
                        </div>

                        <div className="bg-secondary/50 dark:bg-card/50 p-3 mt-auto">
                          {/* Price Section */}
                          <div className="space-y-1">
                            {item.discount > 0 && (
                              <div className="flex items-center gap-2">
                                <Badge variant="destructive" className="text-xs px-1 py-0">
                                  {Math.round((item.discount / item.price) * 100)}%
                                </Badge>
                                <p className="text-xs line-through text-muted-foreground">
                                  {formatPrice(item.price)}
                                </p>
                              </div>
                            )}
                            <p className="font-bold text-foreground">
                              {formatPrice(item.total_price)}
                            </p>
                          </div>
                        </div>

                        {/* Ripple Effect on Click */}
                        <div className="absolute inset-0 bg-primary/10 opacity-0 group-active:opacity-100 transition-opacity duration-150 rounded-xl" />
                      </div>
                    </div>
                  ))}
                </div>
              </TabsContent>
            ))}
          </Tabs>
        </div>

        {/* 3. Payment Method & Submit */}
        <div className="bg-card w-full rounded-2xl shadow-sm border border-border/50 p-4 space-y-4">
          <div className="inline-flex gap-2 items-center text-primary mb-2">
            <ContactIcon className="w-5 h-5" />
            <h2 className="text-base font-bold">3. Pembayaran</h2>
          </div>
          <PaymentSection products={selectedItem} form={form} />

          <Button
            type="submit"
            className="w-full mt-6 h-14 rounded-xl text-lg shadow-lg font-bold"
            disabled={inquiry.isPending || !form.formState.isValid || !selectedItem}
          >
            <span className="flex items-center gap-2">
              {inquiry.isPending ? (
                <LoaderCircleIcon className="w-5 h-5 animate-spin" />
              ) : (
                <ZapIcon className="w-5 h-5" />
              )}
              Proses Transaksi
            </span>
          </Button>
        </div>
      </div>
      {inquiry.isSuccess && <CheckoutModal data={inquiry.data.data} />}
    </form>
  )
}
