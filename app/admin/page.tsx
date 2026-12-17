'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import {
  ArrowLeft,
  Package,
  Boxes,
  CheckCircle2,
  AlertCircle,
  Save,
  ShieldCheck,
  Plus,
  Trash2,
  X,
} from 'lucide-react';

interface AdminOrderItem {
  id: string;
  quantity: number;
  unit_price: number;
  products: { title: string } | null;
}

interface AdminOrder {
  id: string;
  total_amount: number;
  status: string;
  shipping_address: string | null;
  created_at: string | null;
  profiles: {
    full_name: string | null;
    phone: string | null;
  } | null;
  order_items: AdminOrderItem[];
}

interface AdminProduct {
  id: string;
  title: string;
  price: number;
  discount_price: number | null;
  stock: number | null;
  is_active: boolean | null;
}

interface CategoryOption {
  id: string;
  name: string;
}

function formatTL(amount: number): string {
  return `${Number(amount).toLocaleString('tr-TR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} TL`;
}

function slugify(text: string): string {
  const trMap: Record<string, string> = {
    ç: 'c',
    ğ: 'g',
    ı: 'i',
    i: 'i',
    ö: 'o',
    ş: 's',
    ü: 'u',
    Ç: 'c',
    Ğ: 'g',
    İ: 'i',
    Ö: 'o',
    Ş: 's',
    Ü: 'u',
  };
  return text
    .split('')
    .map((ch) => trMap[ch] || ch)
    .join('')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export default function AdminPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'orders' | 'products'>('orders');
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Yeni ürün ekleme formu state'leri
  const [showAddForm, setShowAddForm] = useState(false);
  const [addingProduct, setAddingProduct] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [glbFile, setGlbFile] = useState<File | null>(null);
  const [newProduct, setNewProduct] = useState({
    title: '',
    category_id: '',
    price: '',
    discount_price: '',
    stock: '1',
    width_cm: '',
    height_cm: '',
    depth_cm: '',
    description: '',
  });

  // Silme onay modalı state'i
  const [productToDelete, setProductToDelete] = useState<AdminProduct | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Sekme değiştiğinde mesajı temizle
  useEffect(() => {
    setMessage(null);
  }, [activeTab]);

  // Mesajı 3 saniye sonra otomatik kapat
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => {
      setMessage(null);
    }, 3000);
    return () => clearTimeout(timer);
  }, [message]);

  useEffect(() => {
    setMessage(null);

    async function initAdmin() {
      setLoading(true);
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.replace('/login');
        return;
      }

      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single();

      if (profile?.role !== 'admin') {
        router.replace('/');
        return;
      }

      await Promise.all([fetchOrders(), fetchProducts(), fetchCategories()]);
      setLoading(false);
    }

    initAdmin();
  }, [router]);

  async function fetchOrders() {
    const { data, error } = await supabase
      .from('orders')
      .select(
        `
        id,
        total_amount,
        status,
        shipping_address,
        created_at,
        profiles ( full_name, phone ),
        order_items (
          id,
          quantity,
          unit_price,
          products ( title )
        )
      `
      )
      .order('created_at', { ascending: false });

    if (!error && data) {
      setOrders(data as unknown as AdminOrder[]);
    }
  }

  async function fetchProducts() {
    const { data, error } = await supabase
      .from('products')
      .select('id, title, price, discount_price, stock, is_active')
      .order('title', { ascending: true });

    if (!error && data) {
      setProducts(data as AdminProduct[]);
    }
  }

  async function fetchCategories() {
    const { data, error } = await supabase
      .from('categories')
      .select('id, name')
      .order('name', { ascending: true });

    if (!error && data) {
      setCategories(data as CategoryOption[]);
    }
  }

  async function handleStatusChange(orderId: string, newStatus: string) {
    setMessage(null);
    const { error } = await supabase
      .from('orders')
      .update({ status: newStatus })
      .eq('id', orderId);

    if (error) {
      setMessage({ type: 'error', text: `Durum güncellenemedi: ${error.message}` });
      return;
    }

    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
    );
    setMessage({ type: 'success', text: 'Sipariş durumu güncellendi.' });
  }

  function handleLocalProductChange(
    id: string,
    field: 'price' | 'stock',
    value: string
  ) {
    const num = Number(value);
    if (Number.isNaN(num) || num < 0) return;

    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, [field]: num } : p))
    );
  }

  async function handleSaveProduct(product: AdminProduct) {
    setMessage(null);
    const { error } = await supabase
      .from('products')
      .update({
        price: product.price,
        stock: product.stock ?? 0,
      })
      .eq('id', product.id);

    if (error) {
      setMessage({ type: 'error', text: `Ürün güncellenemedi: ${error.message}` });
      return;
    }

    setMessage({ type: 'success', text: `"${product.title}" güncellendi.` });
  }

  async function uploadToStorage(file: File, folder: 'images' | 'models'): Promise<string> {
    const ext = file.name.split('.').pop() || '';
    const fileName = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from('products')
      .upload(fileName, file, { upsert: false });

    if (uploadError) {
      throw new Error(`Dosya yüklenemedi (${file.name}): ${uploadError.message}`);
    }

    const { data } = supabase.storage.from('products').getPublicUrl(fileName);
    return data.publicUrl;
  }

  async function handleAddProduct(e: React.FormEvent) {
    e.preventDefault();
    if (!newProduct.title.trim() || !newProduct.price) {
      setMessage({ type: 'error', text: 'Ürün adı ve fiyatı zorunludur.' });
      return;
    }

    setAddingProduct(true);
    setMessage(null);

    try {
      let uploadedImageUrl: string | null = null;
      let uploadedGlbUrl: string | null = null;

      if (imageFile) {
        uploadedImageUrl = await uploadToStorage(imageFile, 'images');
      }
      if (glbFile) {
        uploadedGlbUrl = await uploadToStorage(glbFile, 'models');
      }

      const uniqueSlug = `${slugify(newProduct.title)}-${Date.now().toString().slice(-4)}`;
      const hasDimensions =
        newProduct.width_cm || newProduct.height_cm || newProduct.depth_cm;

      const { data, error } = await supabase
        .from('products')
        .insert({
          title: newProduct.title.trim(),
          slug: uniqueSlug,
          category_id: newProduct.category_id || null,
          price: Number(newProduct.price),
          discount_price: newProduct.discount_price
            ? Number(newProduct.discount_price)
            : null,
          stock: Number(newProduct.stock) || 0,
          dimensions: hasDimensions
            ? {
                width: Number(newProduct.width_cm) || 0,
                height: Number(newProduct.height_cm) || 0,
                depth: Number(newProduct.depth_cm) || 0,
              }
            : null,
          image_url: uploadedImageUrl,
          glb_model_url: uploadedGlbUrl,
          description: newProduct.description.trim() || null,
          is_active: true,
        })
        .select('id, title, price, discount_price, stock, is_active')
        .single();

      if (error || !data) {
        throw new Error(error?.message || 'Ürün eklenemedi.');
      }

      setProducts((prev) =>
        [...prev, data as AdminProduct].sort((a, b) => a.title.localeCompare(b.title))
      );
      setNewProduct({
        title: '',
        category_id: '',
        price: '',
        discount_price: '',
        stock: '1',
        width_cm: '',
        height_cm: '',
        depth_cm: '',
        description: '',
      });
      setImageFile(null);
      setGlbFile(null);
      setShowAddForm(false);
      setMessage({ type: 'success', text: `"${data.title}" başarıyla eklendi.` });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Bilinmeyen bir hata oluştu.';
      setMessage({ type: 'error', text: msg });
    } finally {
      setAddingProduct(false);
    }
  }

  async function confirmDeleteProduct() {
    if (!productToDelete) return;

    setDeleting(true);
    setMessage(null);

    const { error } = await supabase
      .from('products')
      .delete()
      .eq('id', productToDelete.id);

    setDeleting(false);

    if (error) {
      setMessage({
        type: 'error',
        text: `Ürün silinemedi (bir siparişte kullanılıyor olabilir): ${error.message}`,
      });
      setProductToDelete(null);
      return;
    }

    setProducts((prev) => prev.filter((p) => p.id !== productToDelete.id));
    setMessage({ type: 'success', text: `"${productToDelete.title}" silindi.` });
    setProductToDelete(null);
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[#FAF8F5] py-14">
        <div className="mx-auto max-w-6xl px-6">
          <div className="h-96 animate-pulse rounded-3xl bg-[#EFEAE2]" />
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#FAF8F5] py-10 text-[#1C1B19]">
      <div className="mx-auto max-w-6xl px-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              href="/"
              className="mb-3 inline-flex items-center gap-2 text-xs font-medium text-[#6E685F] transition hover:text-[#1C1B19]"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Siteye Dön</span>
            </Link>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-[#8C6D46]" />
              <h1 className="text-2xl font-semibold">Yönetim Paneli</h1>
            </div>
          </div>

          <div className="flex gap-2 rounded-full border border-[#E8E2D9] bg-white p-1">
            <button
              type="button"
              onClick={() => setActiveTab('orders')}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition ${
                activeTab === 'orders'
                  ? 'bg-[#1C1B19] text-[#FAF8F5]'
                  : 'text-[#5C564E] hover:text-[#1C1B19]'
              }`}
            >
              <Package className="h-3.5 w-3.5" />
              Siparişler ({orders.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('products')}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition ${
                activeTab === 'products'
                  ? 'bg-[#1C1B19] text-[#FAF8F5]'
                  : 'text-[#5C564E] hover:text-[#1C1B19]'
              }`}
            >
              <Boxes className="h-3.5 w-3.5" />
              Stok & Fiyat ({products.length})
            </button>
          </div>
        </div>

        {message && (
          <div
            className={`mb-6 flex items-center gap-2 rounded-2xl border px-4 py-3 text-xs ${
              message.type === 'success'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border-red-200 bg-red-50 text-red-700'
            }`}
          >
            {message.type === 'success' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0" />
            )}
            <span>{message.text}</span>
          </div>
        )}

        {activeTab === 'orders' ? (
          <div className="space-y-4">
            {orders.map((order) => (
              <article
                key={order.id}
                className="rounded-3xl border border-[#E8E2D9] bg-white p-6 shadow-xs"
              >
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#EFEAE2] pb-4">
                  <div className="space-y-1 text-xs">
                    <p className="font-mono font-bold text-[#1C1B19]">
                      #{order.id.slice(0, 8).toUpperCase()}
                    </p>
                    <p className="text-[#4A453E]">
                      <strong>{order.profiles?.full_name || 'Müşteri'}</strong> —{' '}
                      {order.profiles?.phone || 'Telefon yok'}
                    </p>
                    {order.shipping_address && (
                      <p className="text-[#6E685F]">{order.shipping_address}</p>
                    )}
                  </div>

                  <div className="flex flex-col items-end gap-2">
                    <span className="text-sm font-bold text-[#1C1B19]">
                      {formatTL(order.total_amount)}
                    </span>
                    <select
                      value={order.status}
                      onChange={(e) => handleStatusChange(order.id, e.target.value)}
                      className="rounded-xl border border-[#DFD8CE] bg-[#FAF8F5] px-3 py-1.5 text-xs font-medium text-[#1C1B19] outline-none focus:border-[#8C6D46]"
                    >
                      <option value="hazirlaniyor">Hazırlanıyor</option>
                      <option value="kargoda">Kargoda</option>
                      <option value="teslim_edildi">Teslim Edildi</option>
                      <option value="iptal_edildi">İptal Edildi</option>
                    </select>
                  </div>
                </div>

                <ul className="mt-3 space-y-1.5 text-xs text-[#5C564E]">
                  {order.order_items.map((item) => (
                    <li key={item.id} className="flex justify-between">
                      <span>
                        {item.products?.title || 'Ürün'} × {item.quantity}
                      </span>
                      <span className="font-medium text-[#1C1B19]">
                        {formatTL(item.unit_price * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        ) : (
          <div className="space-y-6">
            {/* Üst Bar: Yeni Ürün Ekle Butonu */}
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setShowAddForm((prev) => !prev)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#8C6D46] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#1C1B19]"
              >
                {showAddForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                <span>{showAddForm ? 'Formu Kapat' : 'Yeni Ürün Ekle'}</span>
              </button>
            </div>

            {/* Yeni Ürün Ekleme Formu */}
            {showAddForm && (
              <form
                onSubmit={handleAddProduct}
                className="rounded-3xl border border-[#E8E2D9] bg-white p-6 shadow-xs sm:p-8"
              >
                <h2 className="mb-5 border-b border-[#EFEAE2] pb-3 text-sm font-semibold uppercase tracking-wider text-[#1C1B19]">
                  Yeni Ürün Ekle
                </h2>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {/* Ürün Adı */}
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#2E2B26]">
                      Ürün Adı <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={newProduct.title}
                      onChange={(e) =>
                        setNewProduct((p) => ({ ...p, title: e.target.value }))
                      }
                      placeholder="Örn: Lüks Modern Oturma Grubu"
                      className="h-10 w-full rounded-xl border border-[#DFD8CE] bg-[#FAF8F5] px-3 text-xs outline-none focus:border-[#8C6D46] focus:bg-white"
                    />
                  </div>

                  {/* Kategori */}
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#2E2B26]">
                      Kategori
                    </label>
                    <select
                      value={newProduct.category_id}
                      onChange={(e) =>
                        setNewProduct((p) => ({ ...p, category_id: e.target.value }))
                      }
                      className="h-10 w-full rounded-xl border border-[#DFD8CE] bg-[#FAF8F5] px-3 text-xs outline-none focus:border-[#8C6D46] focus:bg-white"
                    >
                      <option value="">Kategori Seçin</option>
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Fiyat */}
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#2E2B26]">
                      Normal Fiyat (TL) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      min={0}
                      step="0.01"
                      required
                      value={newProduct.price}
                      onChange={(e) =>
                        setNewProduct((p) => ({ ...p, price: e.target.value }))
                      }
                      placeholder="20000"
                      className="h-10 w-full rounded-xl border border-[#DFD8CE] bg-[#FAF8F5] px-3 text-xs outline-none focus:border-[#8C6D46] focus:bg-white"
                    />
                  </div>

                  {/* İndirimli Fiyat */}
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#2E2B26]">
                      İndirimli Fiyat (TL)
                    </label>
                    <input
                      type="number"
                      min={0}
                      step="0.01"
                      value={newProduct.discount_price}
                      onChange={(e) =>
                        setNewProduct((p) => ({ ...p, discount_price: e.target.value }))
                      }
                      placeholder="18500 (İsteğe bağlı)"
                      className="h-10 w-full rounded-xl border border-[#DFD8CE] bg-[#FAF8F5] px-3 text-xs outline-none focus:border-[#8C6D46] focus:bg-white"
                    />
                  </div>

                  {/* Stok */}
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#2E2B26]">
                      Stok Adedi <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      min={0}
                      required
                      value={newProduct.stock}
                      onChange={(e) =>
                        setNewProduct((p) => ({ ...p, stock: e.target.value }))
                      }
                      className="h-10 w-full rounded-xl border border-[#DFD8CE] bg-[#FAF8F5] px-3 text-xs outline-none focus:border-[#8C6D46] focus:bg-white"
                    />
                  </div>

                  {/* Ürün Ölçüleri */}
                  <div className="sm:col-span-2">
                    <label className="mb-1.5 block text-xs font-medium text-[#2E2B26]">
                      Ürün Ölçüleri (cm)
                    </label>
                    <div className="grid grid-cols-3 gap-3">
                      <input
                        type="number"
                        min={0}
                        value={newProduct.width_cm}
                        onChange={(e) =>
                          setNewProduct((p) => ({ ...p, width_cm: e.target.value }))
                        }
                        placeholder="Genişlik (240)"
                        className="h-10 w-full rounded-xl border border-[#DFD8CE] bg-[#FAF8F5] px-3 text-xs outline-none focus:border-[#8C6D46] focus:bg-white"
                      />
                      <input
                        type="number"
                        min={0}
                        value={newProduct.height_cm}
                        onChange={(e) =>
                          setNewProduct((p) => ({ ...p, height_cm: e.target.value }))
                        }
                        placeholder="Yükseklik (82)"
                        className="h-10 w-full rounded-xl border border-[#DFD8CE] bg-[#FAF8F5] px-3 text-xs outline-none focus:border-[#8C6D46] focus:bg-white"
                      />
                      <input
                        type="number"
                        min={0}
                        value={newProduct.depth_cm}
                        onChange={(e) =>
                          setNewProduct((p) => ({ ...p, depth_cm: e.target.value }))
                        }
                        placeholder="Derinlik (95)"
                        className="h-10 w-full rounded-xl border border-[#DFD8CE] bg-[#FAF8F5] px-3 text-xs outline-none focus:border-[#8C6D46] focus:bg-white"
                      />
                    </div>
                  </div>

                  {/* Ürün Fotoğrafı Yükle */}
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#2E2B26]">
                      Ürün Fotoğrafı (PNG / JPG / WEBP)
                    </label>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                      className="block w-full cursor-pointer rounded-xl border border-dashed border-[#DFD8CE] bg-[#FAF8F5] p-2 text-xs text-[#5C564E] file:mr-3 file:rounded-full file:border-0 file:bg-[#1C1B19] file:px-3 file:py-1 file:text-[11px] file:font-semibold file:text-white hover:border-[#8C6D46]"
                    />
                    {imageFile && (
                      <p className="mt-1 text-[11px] text-emerald-700">
                        Seçildi: {imageFile.name}
                      </p>
                    )}
                  </div>

                  {/* 3D GLB Model Yükle */}
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#2E2B26]">
                      3D Model Dosyası (.glb)
                    </label>
                    <input
                      type="file"
                      accept=".glb,model/gltf-binary"
                      onChange={(e) => setGlbFile(e.target.files?.[0] || null)}
                      className="block w-full cursor-pointer rounded-xl border border-dashed border-[#DFD8CE] bg-[#FAF8F5] p-2 text-xs text-[#5C564E] file:mr-3 file:rounded-full file:border-0 file:bg-[#8C6D46] file:px-3 file:py-1 file:text-[11px] file:font-semibold file:text-white hover:border-[#1C1B19]"
                    />
                    {glbFile && (
                      <p className="mt-1 text-[11px] text-emerald-700">
                        Seçildi: {glbFile.name}
                      </p>
                    )}
                  </div>

                  {/* Açıklama */}
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-medium text-[#2E2B26]">
                      Açıklama
                    </label>
                    <textarea
                      rows={3}
                      value={newProduct.description}
                      onChange={(e) =>
                        setNewProduct((p) => ({ ...p, description: e.target.value }))
                      }
                      placeholder="Doğal ahşap ayaklı, leke tutmaz krem keten dokulu kumaşa sahip..."
                      className="w-full rounded-xl border border-[#DFD8CE] bg-[#FAF8F5] p-3 text-xs outline-none focus:border-[#8C6D46] focus:bg-white"
                    />
                  </div>
                </div>

                <div className="mt-5 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="rounded-full border border-[#DFD8CE] bg-white px-5 py-2 text-xs font-semibold text-[#5C564E] transition hover:text-[#1C1B19]"
                  >
                    Vazgeç
                  </button>
                  <button
                    type="submit"
                    disabled={addingProduct}
                    className="rounded-full bg-[#1C1B19] px-6 py-2 text-xs font-semibold text-[#FAF8F5] transition hover:bg-[#8C6D46] disabled:opacity-50"
                  >
                    {addingProduct ? 'Ekleniyor...' : 'Ürünü Ekle'}
                  </button>
                </div>
              </form>
            )}

            {/* Ürün Tablosu */}
            <div className="overflow-x-auto rounded-3xl border border-[#E8E2D9] bg-white shadow-xs">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#EFEAE2] bg-[#FAF8F5] text-[11px] font-semibold tracking-wider text-[#6E685F] uppercase">
                  <tr>
                    <th className="px-6 py-4">Ürün</th>
                    <th className="px-6 py-4">Fiyat (TL)</th>
                    <th className="px-6 py-4">Stok</th>
                    <th className="px-6 py-4 text-right">İşlem</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0EBE3]">
                  {products.map((product) => (
                    <tr key={product.id} className="hover:bg-[#FAF8F5]/50">
                      <td className="px-6 py-3 font-medium text-[#1C1B19]">
                        {product.title}
                      </td>
                      <td className="px-6 py-3">
                        <input
                          type="number"
                          min={0}
                          value={product.price}
                          onChange={(e) =>
                            handleLocalProductChange(product.id, 'price', e.target.value)
                          }
                          className="w-28 rounded-lg border border-[#DFD8CE] bg-[#FAF8F5] px-2.5 py-1.5 text-xs outline-none focus:border-[#8C6D46]"
                        />
                      </td>
                      <td className="px-6 py-3">
                        <input
                          type="number"
                          min={0}
                          value={product.stock ?? 0}
                          onChange={(e) =>
                            handleLocalProductChange(product.id, 'stock', e.target.value)
                          }
                          className="w-20 rounded-lg border border-[#DFD8CE] bg-[#FAF8F5] px-2.5 py-1.5 text-xs outline-none focus:border-[#8C6D46]"
                        />
                      </td>
                      <td className="px-6 py-3 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleSaveProduct(product)}
                            className="inline-flex items-center gap-1.5 rounded-full bg-[#1C1B19] px-3.5 py-1.5 text-[11px] font-semibold text-[#FAF8F5] transition hover:bg-[#8C6D46]"
                          >
                            <Save className="h-3 w-3" />
                            Kaydet
                          </button>
                          <button
                            type="button"
                            onClick={() => setProductToDelete(product)}
                            className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-3 py-1.5 text-[11px] font-semibold text-red-700 transition hover:bg-red-600 hover:text-white"
                            title="Ürünü Sil"
                          >
                            <Trash2 className="h-3 w-3" />
                            Sil
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Silme Onay Modalı */}
      {productToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1B19]/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-3xl border border-[#E8E2D9] bg-white p-6 shadow-2xl">
            <h3 className="text-base font-semibold text-[#1C1B19]">
              Ürünü Silmek İstediğinize Emin Misiniz?
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-[#5C564E]">
              <strong>&ldquo;{productToDelete.title}&rdquo;</strong> adlı ürün kalıcı olarak silinecek. Bu işlem geri alınamaz.
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setProductToDelete(null)}
                disabled={deleting}
                className="rounded-full border border-[#DFD8CE] bg-white px-4 py-2 text-xs font-semibold text-[#5C564E] transition hover:text-[#1C1B19]"
              >
                Vazgeç
              </button>
              <button
                type="button"
                onClick={confirmDeleteProduct}
                disabled={deleting}
                className="rounded-full bg-red-600 px-5 py-2 text-xs font-semibold text-white transition hover:bg-red-700 disabled:opacity-50"
              >
                {deleting ? 'Siliniyor...' : 'Evet, Sil'}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}