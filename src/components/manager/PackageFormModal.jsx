"use client";

// Create / edit a catering package — including its menu items (there is no
// separate menu page; menu items live inside the package).

import { useEffect, useState } from "react";
import { Plus, Trash2, Image as ImageIcon } from "lucide-react";
import { toast } from "sonner";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import { Field, Input, Textarea, Select } from "@/components/ui/Form";
import { get, post, put } from "@/lib/api";
import { FOOD_CATEGORIES, isImageUrl, list } from "@/components/manager/manager-utils";

const emptyItem = () => ({
  key: `new-${Math.random().toString(36).slice(2, 9)}`,
  name: "",
  foodCategory: "",
  description: "",
  image: "",
});

const emptyForm = {
  name: "",
  description: "",
  categoryId: "",
  image: "",
  pricePerPerson: "",
  minGuests: "",
  additionalInfo: "",
  featured: false,
};

export default function PackageFormModal({ open, pkg, onClose, onSuccess }) {
  const isEdit = !!pkg;
  const [form, setForm] = useState(emptyForm);
  const [items, setItems] = useState([emptyItem()]);
  const [categories, setCategories] = useState([]);
  const [errors, setErrors] = useState({});
  const [itemErrors, setItemErrors] = useState([]);
  const [pending, setPending] = useState(false);

  // Prefill from the package being edited (menu items keep their _id), or reset for create.
  useEffect(() => {
    if (!open) return;
    setErrors({});
    setItemErrors([]);
    setPending(false);
    setForm(
      pkg
        ? {
            name: pkg.name || "",
            description: pkg.description || "",
            categoryId: pkg.categoryId || "",
            image: pkg.image || "",
            pricePerPerson: pkg.pricePerPerson ?? "",
            minGuests: pkg.minGuests ?? "",
            additionalInfo: pkg.additionalInfo || "",
            featured: !!pkg.featured,
          }
        : { ...emptyForm }
    );
    setItems(
      Array.isArray(pkg?.menuItems) && pkg.menuItems.length
        ? pkg.menuItems.map((m) => ({
            _id: m._id,
            name: m.name || "",
            foodCategory: m.foodCategory || "",
            description: m.description || "",
            image: m.image || "",
          }))
        : [emptyItem()]
    );
  }, [open, pkg]);

  // Load catering categories for the select while the modal is open.
  useEffect(() => {
    if (!open) return;
    let active = true;
    (async () => {
      try {
        const res = await get("/categories");
        if (active) setCategories(list(res, "categories"));
      } catch (err) {
        if (active) toast.error(err.message || "Could not load catering categories.");
      }
    })();
    return () => {
      active = false;
    };
  }, [open]);

  const setField = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const setItemField = (index, key, value) =>
    setItems((prev) => prev.map((item, i) => (i === index ? { ...item, [key]: value } : item)));

  const removeItem = (index) => setItems((prev) => prev.filter((_, i) => i !== index));

  const validate = () => {
    const next = {};
    const nextItemErrors = items.map(() => ({ name: "", foodCategory: "" }));

    if (!form.name.trim()) next.name = "Package name is required.";
    else if (form.name.trim().length < 3) next.name = "Package name must be at least 3 characters.";

    if (!form.description.trim()) next.description = "Add a short description so customers know what is included.";

    if (!form.categoryId) next.categoryId = "Choose a catering category.";

    if (!form.image.trim()) next.image = "Package image URL is required.";
    else if (!isImageUrl(form.image)) next.image = "Enter a valid image URL (https://…).";

    const price = Number(form.pricePerPerson);
    if (!form.pricePerPerson && form.pricePerPerson !== 0) next.pricePerPerson = "Price per person is required.";
    else if (!Number.isFinite(price) || price < 1) next.pricePerPerson = "Price per person must be at least ৳1.";

    const minGuests = Number(form.minGuests);
    if (!form.minGuests && form.minGuests !== 0) next.minGuests = "Minimum guest count is required.";
    else if (!Number.isInteger(minGuests) || minGuests < 1) next.minGuests = "Minimum guest count must be a whole number of at least 1.";

    items.forEach((item, i) => {
      if (!item.name.trim()) nextItemErrors[i].name = "Item name is required.";
      if (!item.foodCategory) nextItemErrors[i].foodCategory = "Choose a food category.";
    });

    setErrors(next);
    setItemErrors(nextItemErrors);
    const hasItemError =
      !items.length || nextItemErrors.some((e) => e.name || e.foodCategory);
    return Object.keys(next).length === 0 && !hasItemError;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) {
      toast.error("Please fix the highlighted fields.");
      return;
    }

    const selectedCategory = categories.find((c) => (c.id || c._id) === form.categoryId);
    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      categoryId: form.categoryId,
      categoryName: selectedCategory?.name || pkg?.categoryName || "",
      image: form.image.trim(),
      pricePerPerson: Number(form.pricePerPerson),
      minGuests: Number(form.minGuests),
      additionalInfo: form.additionalInfo.trim(),
      featured: !!form.featured,
      menuItems: items.map((item) => ({
        ...(item._id ? { _id: item._id } : {}),
        name: item.name.trim(),
        foodCategory: item.foodCategory,
        description: (item.description || "").trim(),
        image: (item.image || "").trim(),
      })),
    };

    setPending(true);
    try {
      if (isEdit) {
        await put(`/manager/packages/${pkg.id || pkg._id}`, payload);
        toast.success("Package updated");
      } else {
        await post("/manager/packages", payload);
        toast.success("Package created");
      }
      onSuccess?.();
      onClose();
    } catch (err) {
      toast.error(err.message || "Could not save the package.");
    } finally {
      setPending(false);
    }
  };

  const footer = (
    <>
      <Button variant="secondary" onClick={onClose} disabled={pending}>
        Cancel
      </Button>
      <Button type="submit" form="package-form" loading={pending}>
        {isEdit ? "Save Changes" : "Create Package"}
      </Button>
    </>
  );

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title={isEdit ? "Edit Package" : "Create Package"}
      subtitle="Package details and its included menu items are saved together."
      footer={footer}
    >
      <form id="package-form" onSubmit={handleSubmit} className="space-y-8" noValidate>
        {/* ---- Package details ---- */}
        <section className="space-y-4">
          <h4 className="text-xs font-semibold uppercase tracking-wide text-muted">Package details</h4>

          <Field label="Package Name" htmlFor="pkg-name" required error={errors.name}>
            <Input
              id="pkg-name"
              value={form.name}
              onChange={(e) => setField("name", e.target.value)}
              placeholder="e.g. Royal Wedding Feast"
              invalid={!!errors.name}
            />
          </Field>

          <Field label="Description" htmlFor="pkg-desc" required error={errors.description}>
            <Textarea
              id="pkg-desc"
              value={form.description}
              onChange={(e) => setField("description", e.target.value)}
              placeholder="Describe what makes this package special…"
              invalid={!!errors.description}
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Catering Category" htmlFor="pkg-category" required error={errors.categoryId}>
              <Select
                id="pkg-category"
                value={form.categoryId}
                onChange={(e) => setField("categoryId", e.target.value)}
                invalid={!!errors.categoryId}
              >
                <option value="">Select a category</option>
                {categories.map((c) => (
                  <option key={c.id || c._id} value={c.id || c._id}>
                    {c.name}
                  </option>
                ))}
              </Select>
            </Field>

            <Field label="Package Image URL" htmlFor="pkg-image" required error={errors.image} hint="used on listings">
              <Input
                id="pkg-image"
                type="url"
                value={form.image}
                onChange={(e) => setField("image", e.target.value)}
                placeholder="https://images.example.com/banquet.jpg"
                invalid={!!errors.image}
              />
            </Field>
          </div>

          {form.image && isImageUrl(form.image) && (
            <div className="relative h-40 w-full overflow-hidden rounded-xl border border-line bg-cream-dark">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={form.image} alt="Package image preview" className="h-full w-full object-cover" />
            </div>
          )}
          {form.image && !isImageUrl(form.image) && (
            <p className="text-xs text-muted inline-flex items-center gap-1.5">
              <ImageIcon size={14} /> The preview appears once the URL is valid.
            </p>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Price Per Person (৳)" htmlFor="pkg-price" required error={errors.pricePerPerson}>
              <Input
                id="pkg-price"
                type="number"
                min="1"
                step="1"
                value={form.pricePerPerson}
                onChange={(e) => setField("pricePerPerson", e.target.value)}
                placeholder="850"
                invalid={!!errors.pricePerPerson}
              />
            </Field>
            <Field label="Minimum Guest Count" htmlFor="pkg-guests" required error={errors.minGuests}>
              <Input
                id="pkg-guests"
                type="number"
                min="1"
                step="1"
                value={form.minGuests}
                onChange={(e) => setField("minGuests", e.target.value)}
                placeholder="20"
                invalid={!!errors.minGuests}
              />
            </Field>
          </div>

          <Field label="Additional Information" htmlFor="pkg-info" hint="optional">
            <Textarea
              id="pkg-info"
              value={form.additionalInfo}
              onChange={(e) => setField("additionalInfo", e.target.value)}
              rows={3}
              placeholder="Service charges, cutlery, setup notes…"
            />
          </Field>

          <label className="inline-flex items-start gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={form.featured}
              onChange={(e) => setField("featured", e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-line text-brand-600 accent-[#b94428] focus:ring-brand-500/20"
            />
            <span className="text-sm text-ink-soft">
              Feature this package
              <span className="block text-xs text-muted">Featured packages are highlighted on the home page.</span>
            </span>
          </label>
        </section>

        {/* ---- Menu items editor ---- */}
        <section className="space-y-4 border-t border-line pt-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wide text-muted">Included menu items</h4>
              <p className="text-sm text-muted mt-1">
                {items.length} item{items.length === 1 ? "" : "s"} — at least one is required.
              </p>
            </div>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setItems((prev) => [...prev, emptyItem()])}
            >
              <Plus size={15} /> Add menu item
            </Button>
          </div>

          {!items.length && (
            <div className="rounded-xl border border-dashed border-line bg-cream/70 px-4 py-6 text-center">
              <p className="text-sm text-muted">This package has no menu items yet.</p>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                className="mt-3"
                onClick={() => setItems([emptyItem()])}
              >
                <Plus size={15} /> Add the first menu item
              </Button>
            </div>
          )}

          <div className="space-y-4">
            {items.map((item, index) => {
              const err = itemErrors[index] || {};
              return (
                <div key={item.key} className="rounded-xl border border-line bg-cream/50 p-4">
                  <div className="flex items-center justify-between gap-3 mb-3">
                    <span className="text-xs font-semibold uppercase tracking-wide text-muted">
                      Item {index + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeItem(index)}
                      aria-label={`Remove menu item ${index + 1}`}
                      className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-50 transition-colors"
                    >
                      <Trash2 size={14} /> Remove
                    </button>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <Field label="Item Name" htmlFor={`item-name-${item.key}`} required error={err.name}>
                      <Input
                        id={`item-name-${item.key}`}
                        value={item.name}
                        onChange={(e) => setItemField(index, "name", e.target.value)}
                        placeholder="e.g. Chicken Korma"
                        invalid={!!err.name}
                      />
                    </Field>
                    <Field label="Food Category" htmlFor={`item-cat-${item.key}`} required error={err.foodCategory}>
                      <Select
                        id={`item-cat-${item.key}`}
                        value={item.foodCategory}
                        onChange={(e) => setItemField(index, "foodCategory", e.target.value)}
                        invalid={!!err.foodCategory}
                      >
                        <option value="">Select food category</option>
                        {FOOD_CATEGORIES.map((fc) => (
                          <option key={fc} value={fc}>
                            {fc}
                          </option>
                        ))}
                      </Select>
                    </Field>
                  </div>

                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <Field label="Short Description" htmlFor={`item-desc-${item.key}`} hint="optional">
                      <Input
                        id={`item-desc-${item.key}`}
                        value={item.description}
                        onChange={(e) => setItemField(index, "description", e.target.value)}
                        placeholder="Slow-cooked in aromatic spices…"
                      />
                    </Field>
                    <Field label="Item Image URL" htmlFor={`item-img-${item.key}`} hint="optional">
                      <Input
                        id={`item-img-${item.key}`}
                        type="url"
                        value={item.image}
                        onChange={(e) => setItemField(index, "image", e.target.value)}
                        placeholder="https://…"
                      />
                    </Field>
                  </div>
                </div>
              );
            })}
          </div>

          {!items.length && (
            <p className="text-sm text-red-600">Add at least one menu item to the package.</p>
          )}
        </section>
      </form>
    </Modal>
  );
}
