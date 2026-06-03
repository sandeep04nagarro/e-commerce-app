"use client";
import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, LoaderCircle } from "lucide-react";
import { apiGetAdminProducts, apiCreateProduct, apiUpdateProduct, apiDeleteProduct, apiSeedProducts } from "@/lib/api";
import type { AdminProduct } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useToastStore } from "@/lib/store/useToastStore";

export default function AdminProductsPage() {
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [editing, setEditing] = useState<AdminProduct | null>(null);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", price: 0, category: "", image: "", stock: 0 });
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const addToast = useToastStore((s) => s.addToast);

  const load = async () => {
    setLoading(true);
    try {
      const data = await apiGetAdminProducts();
      setProducts(data.products || []);
    } catch {
      addToast("Failed to load products", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const save = async () => {
    try {
      if (editing) {
        await apiUpdateProduct(editing.id, form);
        addToast("Product updated successfully", "success");
      } else {
        await apiCreateProduct(form);
        addToast("Product created successfully", "success");
      }
      setOpen(false);
      setEditing(null);
      setForm({ title: "", description: "", price: 0, category: "", image: "", stock: 0 });
      load();
    } catch {
      addToast("Failed to save product", "error");
    }
  };

  const remove = async (id: string) => {
    try {
      await apiDeleteProduct(id);
      addToast("Product deleted successfully", "success");
      load();
    } catch {
      addToast("Failed to delete product", "error");
    }
  };

  const seed = async () => {
    try {
      await apiSeedProducts();
      addToast("Products seeded from DummyJSON", "success");
      load();
    } catch {
      addToast("Failed to seed products", "error");
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Products</h1>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={seed}>Seed from DummyJSON</Button>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button size="sm" onClick={() => { setEditing(null); setForm({ title: "", description: "", price: 0, category: "", image: "", stock: 0 }); }}>
                <Plus className="h-4 w-4 mr-1" /> Add Product
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>{editing ? "Edit" : "Add"} Product</DialogTitle></DialogHeader>
              <div className="space-y-4">
                <div><Label>Title</Label><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
                <div><Label>Description</Label><Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
                <div className="grid grid-cols-2 gap-4">
                  <div><Label>Price</Label><Input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} /></div>
                  <div><Label>Stock</Label><Input type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })} /></div>
                </div>
                <div><Label>Category</Label><Input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} /></div>
                <div><Label>Image URL</Label><Input value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} /></div>
                <Button onClick={save} className="w-full">{editing ? "Update" : "Create"}</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>
      <div className="rounded-xl border bg-card">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <LoaderCircle className="animate-spin h-8 w-8 text-muted-foreground" />
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-muted-foreground border-b">
                <th className="p-4 font-medium">Image</th>
                <th className="p-4 font-medium">Title</th>
                <th className="p-4 font-medium">Category</th>
                <th className="p-4 font-medium">Price</th>
                <th className="p-4 font-medium">Stock</th>
                <th className="p-4 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id} className="border-b last:border-0 hover:bg-muted/50">
                  <td className="p-4"><img src={product.image} alt="" className="w-10 h-10 rounded object-cover" /></td>
                  <td className="p-4 font-medium">{product.title}</td>
                  <td className="p-4 text-muted-foreground">{product.category}</td>
                  <td className="p-4">${product.price.toFixed(2)}</td>
                  <td className="p-4">{product.stock}</td>
                  <td className="p-4">
                    <div className="flex gap-2">
                      <button onClick={() => { setEditing(product); setForm({ title: product.title, description: product.description, price: product.price, category: product.category, image: product.image, stock: product.stock }); setOpen(true); }}>
                        <Pencil className="h-4 w-4 text-muted-foreground hover:text-foreground" />
                      </button>
                      <button onClick={() => setDeleteTarget(product.id)}>
                        <Trash2 className="h-4 w-4 text-red-500 hover:text-red-700" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={() => setDeleteTarget(null)}
        title="Delete Product"
        description="Are you sure you want to delete this product? This action cannot be undone."
        confirmLabel="Delete"
        variant="destructive"
        onConfirm={() => {
          if (deleteTarget) remove(deleteTarget);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}
