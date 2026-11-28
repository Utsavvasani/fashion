"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { formatPrice } from "@/utils";

type AdminTab = "overview" | "products" | "designers" | "orders" | "customers";

interface OverviewData {
  totalProducts: number;
  totalDesigners: number;
  totalOrders: number;
  totalRevenueInr: number;
  totalProfiles: number;
  recentOrders: {
    id: string;
    orderNumber: string;
    status: string;
    title: string;
    designer: string;
    totalInr: number;
  }[];
}

interface AdminProduct {
  id: string;
  slug: string;
  title: string;
  designerId: string;
  designerName: string | null;
  category: string;
  subCategory: string;
  occasion: string;
  priceInr: number;
  readyToShip: boolean;
  isNew: boolean;
  isBestseller: boolean;
}

interface AdminDesigner {
  id: string;
  name: string;
  slug: string;
  specialty: string;
  city: string;
  featured: boolean;
}

interface AdminOrder {
  id: string;
  orderNumber: string;
  status: string;
  itemsCount: number;
  title: string;
  designer: string;
  totalInr: number;
  customerName: string | null;
  customerEmail: string | null;
}

interface AdminProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  preferredSize: string;
  azaCashInr: number;
  walletInr: number;
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [adminEmail, setAdminEmail] = useState("");
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [statusMessage, setStatusMessage] = useState("");

  // Dynamic DB state
  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [designers, setDesigners] = useState<AdminDesigner[]>([]);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [profiles, setProfiles] = useState<AdminProfile[]>([]);
  const [seeding, setSeeding] = useState(false);

  // Add Product Form
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [pTitle, setPTitle] = useState("");
  const [pDesignerId, setPDesignerId] = useState("");
  const [pCategory, setPCategory] = useState("women");
  const [pSubCategory, setPSubCategory] = useState("Lehengas");
  const [pOccasion, setPOccasion] = useState("Bridal");
  const [pPrice, setPPrice] = useState("");
  const [pReady, setPReady] = useState(true);

  // Add Designer Form
  const [showAddDesigner, setShowAddDesigner] = useState(false);
  const [dName, setDName] = useState("");
  const [dSpecialty, setDSpecialty] = useState("");
  const [dCity, setDCity] = useState("New Delhi");
  const [dFeatured, setDFeatured] = useState(true);

  const notify = (msg: string) => {
    setStatusMessage(msg);
    setTimeout(() => setStatusMessage(""), 3000);
  };

  const loadAllData = useCallback(async () => {
    const [ovRes, prRes, deRes, orRes, cuRes] = await Promise.all([
      fetch("/api/admin/overview"),
      fetch("/api/admin/products"),
      fetch("/api/admin/designers"),
      fetch("/api/admin/orders"),
      fetch("/api/admin/profiles"),
    ]);

    if (ovRes.ok) setOverview(await ovRes.json());
    if (prRes.ok) {
      const data = await prRes.json();
      setProducts(data.products || []);
    }
    if (deRes.ok) {
      const data = await deRes.json();
      const list = data.designers || [];
      setDesigners(list);
      if (list.length > 0) {
        setPDesignerId((prev) => prev || list[0].id);
      }
    }
    if (orRes.ok) {
      const data = await orRes.json();
      setOrders(data.orders || []);
    }
    if (cuRes.ok) {
      const data = await cuRes.json();
      setProfiles(data.profiles || []);
    }
  }, []);

  useEffect(() => {
    fetch("/api/admin/session")
      .then(async (res) => {
        if (!res.ok) {
          router.replace("/admin/login");
          return;
        }
        const data = await res.json();
        setAdminEmail(data.email || "");
        setCheckingAuth(false);
        await loadAllData();
      })
      .catch(() => {
        router.replace("/admin/login");
      });
  }, [router, loadAllData]);

  const handleSeed = async () => {
    setSeeding(true);
    const res = await fetch("/api/admin/seed", { method: "POST" });
    setSeeding(false);
    if (res.ok) {
      notify("Supabase database synced with initial luxury catalog.");
      await loadAllData();
    } else {
      notify("Failed to seed database.");
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: pTitle,
        designerId: pDesignerId,
        category: pCategory,
        subCategory: pSubCategory,
        occasion: pOccasion,
        priceInr: Number(pPrice),
        readyToShip: pReady,
      }),
    });
    if (res.ok) {
      setPTitle("");
      setPPrice("");
      setShowAddProduct(false);
      notify("Product added to Supabase.");
      await loadAllData();
    }
  };

  const handleToggleProduct = async (
    id: string,
    field: "readyToShip" | "isNew" | "isBestseller",
    value: boolean
  ) => {
    const res = await fetch(`/api/admin/products/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ [field]: !value }),
    });
    if (res.ok) {
      await loadAllData();
    }
  };

  const handleDeleteProduct = async (id: string) => {
    const res = await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
    if (res.ok) {
      notify("Product deleted.");
      await loadAllData();
    }
  };

  const handleCreateDesigner = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/designers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: dName,
        specialty: dSpecialty,
        city: dCity,
        featured: dFeatured,
      }),
    });
    if (res.ok) {
      setDName("");
      setDSpecialty("");
      setShowAddDesigner(false);
      notify("Designer added to Supabase.");
      await loadAllData();
    }
  };

  const handleToggleDesignerFeatured = async (id: string, current: boolean) => {
    const res = await fetch(`/api/admin/designers/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ featured: !current }),
    });
    if (res.ok) {
      await loadAllData();
    }
  };

  const handleDeleteDesigner = async (id: string) => {
    const res = await fetch(`/api/admin/designers/${id}`, { method: "DELETE" });
    if (res.ok) {
      notify("Designer deleted.");
      await loadAllData();
    }
  };

  const handleUpdateOrderStatus = async (id: string, status: string) => {
    const res = await fetch(`/api/admin/orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      notify(`Order status updated to ${status}.`);
      await loadAllData();
    }
  };

  if (checkingAuth) {
    return (
      <div className="max-w-[1360px] mx-auto px-6 py-24 text-center text-xs tracking-widest uppercase text-[#666666]">
        Verifying Admin Session...
      </div>
    );
  }

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 py-10">
      {/* Top Bar */}
      <div className="border-b border-[#ececec] pb-6 mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-[10px] tracking-[0.25em] uppercase text-[#b5451b]">
            AZA ADMIN CONSOLE • SUPABASE + DRIZZLE
          </span>
          <h1 className="font-editorial text-3xl sm:text-4xl font-normal text-[#1a1a1a] mt-1">
            Store Management
          </h1>
          <p className="text-xs font-light text-[#666666] mt-1">
            Signed in as <span className="text-[#1a1a1a]">{adminEmail}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleSeed}
            disabled={seeding}
            className="border border-[#b5451b] text-[#b5451b] hover:bg-[#fbf4f0] text-[11px] uppercase tracking-wider px-4 py-2 transition-colors cursor-pointer disabled:opacity-50"
          >
            {seeding ? "Syncing..." : "Seed / Sync Catalog"}
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="bg-[#1a1a1a] hover:bg-[#333333] text-white text-[11px] uppercase tracking-wider px-4 py-2 transition-colors cursor-pointer"
          >
            Sign Out
          </button>
        </div>
      </div>

      {statusMessage && (
        <div className="mb-6 bg-[#fbf4f0] border border-[#f0dfd5] px-4 py-3 text-xs text-[#b5451b]">
          {statusMessage}
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex items-center gap-6 border-b border-[#ececec] mb-8 overflow-x-auto">
        {[
          { id: "overview", label: "Overview" },
          { id: "products", label: `Products (${products.length})` },
          { id: "designers", label: `Designers (${designers.length})` },
          { id: "orders", label: `Orders (${orders.length})` },
          { id: "customers", label: `Customers (${profiles.length})` },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id as AdminTab)}
            className={`pb-3 text-xs sm:text-[13px] border-b-2 whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === tab.id
                ? "border-[#b5451b] text-[#b5451b] font-normal"
                : "border-transparent text-[#555555] font-light hover:text-[#1a1a1a]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* 1. OVERVIEW TAB */}
      {activeTab === "overview" && (
        <div className="space-y-8">
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            {[
              {
                label: "Total Revenue",
                value: formatPrice(overview?.totalRevenueInr ?? 0, "INR"),
              },
              { label: "Products", value: overview?.totalProducts ?? 0 },
              { label: "Designers", value: overview?.totalDesigners ?? 0 },
              { label: "Orders", value: overview?.totalOrders ?? 0 },
              { label: "Customers", value: overview?.totalProfiles ?? 0 },
            ].map((kpi) => (
              <div
                key={kpi.label}
                className="border border-[#ececec] bg-[#faf8f5] p-5"
              >
                <span className="text-[10px] tracking-[0.18em] uppercase text-[#666666]">
                  {kpi.label}
                </span>
                <p className="text-2xl font-light text-[#1a1a1a] mt-2">
                  {kpi.value}
                </p>
              </div>
            ))}
          </div>

          {overview && overview.totalProducts === 0 && (
            <div className="border border-[#f0dfd5] bg-[#fbf4f0] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-medium text-[#1a1a1a]">
                  Your Supabase catalog is currently empty
                </h3>
                <p className="text-xs font-light text-[#555555] mt-1">
                  Click &ldquo;Seed / Sync Catalog&rdquo; to populate your initial luxury designers, products, and sample orders into PostgreSQL.
                </p>
              </div>
              <button
                type="button"
                onClick={handleSeed}
                className="bg-[#b5451b] text-white text-xs uppercase tracking-wider px-5 py-2.5 shrink-0 cursor-pointer"
              >
                Seed Initial Catalog
              </button>
            </div>
          )}

          <div>
            <h2 className="font-editorial text-2xl font-normal text-[#1a1a1a] mb-4">
              Recent Orders
            </h2>
            <div className="border border-[#ececec] overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#faf8f5] border-b border-[#ececec] text-[10px] uppercase tracking-wider text-[#666666]">
                  <tr>
                    <th className="py-3 px-4">Order #</th>
                    <th className="py-3 px-4">Piece</th>
                    <th className="py-3 px-4">Designer</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f0f0f0] font-light">
                  {(overview?.recentOrders || []).map((o) => (
                    <tr key={o.id}>
                      <td className="py-3 px-4 font-normal">{o.orderNumber}</td>
                      <td className="py-3 px-4">{o.title}</td>
                      <td className="py-3 px-4">{o.designer}</td>
                      <td className="py-3 px-4">{o.status}</td>
                      <td className="py-3 px-4 text-right">
                        {formatPrice(o.totalInr, "INR")}
                      </td>
                    </tr>
                  ))}
                  {(!overview?.recentOrders || overview.recentOrders.length === 0) && (
                    <tr>
                      <td colSpan={5} className="py-6 text-center text-[#666666]">
                        No orders in database yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 2. PRODUCTS TAB */}
      {activeTab === "products" && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="font-editorial text-2xl font-normal text-[#1a1a1a]">
              Manage Products
            </h2>
            <button
              type="button"
              onClick={() => setShowAddProduct((p) => !p)}
              className="bg-[#b5451b] hover:bg-[#963612] text-white text-xs uppercase tracking-wider px-5 py-2.5 cursor-pointer"
            >
              {showAddProduct ? "Cancel" : "+ Add Product"}
            </button>
          </div>

          {showAddProduct && (
            <form
              onSubmit={handleCreateProduct}
              className="border border-[#ececec] bg-[#faf8f5] p-6 space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <input
                  type="text"
                  required
                  value={pTitle}
                  onChange={(e) => setPTitle(e.target.value)}
                  placeholder="Product Title"
                  className="bg-white border border-[#dcdcdc] px-3 py-2 text-xs font-light sm:col-span-2"
                />
                <select
                  value={pDesignerId}
                  onChange={(e) => setPDesignerId(e.target.value)}
                  required
                  className="bg-white border border-[#dcdcdc] px-3 py-2 text-xs font-light"
                >
                  {designers.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <select
                  value={pCategory}
                  onChange={(e) => setPCategory(e.target.value)}
                  className="bg-white border border-[#dcdcdc] px-3 py-2 text-xs font-light"
                >
                  <option value="women">women</option>
                  <option value="wedding">wedding</option>
                  <option value="men">men</option>
                  <option value="jewellery">jewellery</option>
                  <option value="accessories">accessories</option>
                </select>
                <input
                  type="text"
                  value={pSubCategory}
                  onChange={(e) => setPSubCategory(e.target.value)}
                  placeholder="Sub-Category (e.g. Lehengas)"
                  className="bg-white border border-[#dcdcdc] px-3 py-2 text-xs font-light"
                />
                <input
                  type="text"
                  value={pOccasion}
                  onChange={(e) => setPOccasion(e.target.value)}
                  placeholder="Occasion (e.g. Bridal)"
                  className="bg-white border border-[#dcdcdc] px-3 py-2 text-xs font-light"
                />
                <input
                  type="number"
                  required
                  min={100}
                  value={pPrice}
                  onChange={(e) => setPPrice(e.target.value)}
                  placeholder="Price in INR"
                  className="bg-white border border-[#dcdcdc] px-3 py-2 text-xs font-light"
                />
              </div>
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 text-xs font-light cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pReady}
                    onChange={(e) => setPReady(e.target.checked)}
                    className="accent-[#b5451b]"
                  />
                  Ready to Ship
                </label>
                <button
                  type="submit"
                  className="bg-[#1a1a1a] text-white text-xs uppercase tracking-wider px-6 py-2.5 cursor-pointer"
                >
                  Save Product
                </button>
              </div>
            </form>
          )}

          <div className="border border-[#ececec] overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#faf8f5] border-b border-[#ececec] text-[10px] uppercase tracking-wider text-[#666666]">
                <tr>
                  <th className="py-3 px-4">Title</th>
                  <th className="py-3 px-4">Designer</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Price</th>
                  <th className="py-3 px-4">Flags</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f0f0f0] font-light">
                {products.map((p) => (
                  <tr key={p.id}>
                    <td className="py-3 px-4 font-normal text-[#1a1a1a]">
                      {p.title}
                    </td>
                    <td className="py-3 px-4">{p.designerName || "—"}</td>
                    <td className="py-3 px-4 capitalize">
                      {p.category} / {p.subCategory}
                    </td>
                    <td className="py-3 px-4">
                      {formatPrice(p.priceInr, "INR")}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            handleToggleProduct(p.id, "readyToShip", p.readyToShip)
                          }
                          className={`px-2 py-0.5 text-[10px] border cursor-pointer ${
                            p.readyToShip
                              ? "border-[#2e5a44] bg-[#eef5f0] text-[#2e5a44]"
                              : "border-[#dcdcdc] text-[#888888]"
                          }`}
                        >
                          Ready
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleToggleProduct(p.id, "isNew", p.isNew)
                          }
                          className={`px-2 py-0.5 text-[10px] border cursor-pointer ${
                            p.isNew
                              ? "border-[#b5451b] bg-[#fbf4f0] text-[#b5451b]"
                              : "border-[#dcdcdc] text-[#888888]"
                          }`}
                        >
                          New
                        </button>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteProduct(p.id)}
                        className="text-[11px] underline text-[#b5451b] cursor-pointer"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 3. DESIGNERS TAB */}
      {activeTab === "designers" && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="font-editorial text-2xl font-normal text-[#1a1a1a]">
              Manage Designers
            </h2>
            <button
              type="button"
              onClick={() => setShowAddDesigner((d) => !d)}
              className="bg-[#b5451b] hover:bg-[#963612] text-white text-xs uppercase tracking-wider px-5 py-2.5 cursor-pointer"
            >
              {showAddDesigner ? "Cancel" : "+ Add Designer"}
            </button>
          </div>

          {showAddDesigner && (
            <form
              onSubmit={handleCreateDesigner}
              className="border border-[#ececec] bg-[#faf8f5] p-6 space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <input
                  type="text"
                  required
                  value={dName}
                  onChange={(e) => setDName(e.target.value)}
                  placeholder="Designer Name"
                  className="bg-white border border-[#dcdcdc] px-3 py-2 text-xs font-light"
                />
                <input
                  type="text"
                  required
                  value={dSpecialty}
                  onChange={(e) => setDSpecialty(e.target.value)}
                  placeholder="Specialty"
                  className="bg-white border border-[#dcdcdc] px-3 py-2 text-xs font-light"
                />
                <input
                  type="text"
                  value={dCity}
                  onChange={(e) => setDCity(e.target.value)}
                  placeholder="City"
                  className="bg-white border border-[#dcdcdc] px-3 py-2 text-xs font-light"
                />
              </div>
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 text-xs font-light cursor-pointer">
                  <input
                    type="checkbox"
                    checked={dFeatured}
                    onChange={(e) => setDFeatured(e.target.checked)}
                    className="accent-[#b5451b]"
                  />
                  Featured Atelier
                </label>
                <button
                  type="submit"
                  className="bg-[#1a1a1a] text-white text-xs uppercase tracking-wider px-6 py-2.5 cursor-pointer"
                >
                  Save Designer
                </button>
              </div>
            </form>
          )}

          <div className="border border-[#ececec] overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#faf8f5] border-b border-[#ececec] text-[10px] uppercase tracking-wider text-[#666666]">
                <tr>
                  <th className="py-3 px-4">Name</th>
                  <th className="py-3 px-4">City</th>
                  <th className="py-3 px-4">Specialty</th>
                  <th className="py-3 px-4">Featured</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f0f0f0] font-light">
                {designers.map((d) => (
                  <tr key={d.id}>
                    <td className="py-3 px-4 font-normal text-[#1a1a1a]">
                      {d.name}
                    </td>
                    <td className="py-3 px-4">{d.city}</td>
                    <td className="py-3 px-4">{d.specialty}</td>
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() =>
                          handleToggleDesignerFeatured(d.id, d.featured)
                        }
                        className={`px-2.5 py-0.5 text-[10px] border cursor-pointer ${
                          d.featured
                            ? "border-[#b5451b] bg-[#fbf4f0] text-[#b5451b]"
                            : "border-[#dcdcdc] text-[#888888]"
                        }`}
                      >
                        {d.featured ? "Featured" : "Standard"}
                      </button>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteDesigner(d.id)}
                        className="text-[11px] underline text-[#b5451b] cursor-pointer"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 4. ORDERS TAB */}
      {activeTab === "orders" && (
        <div className="space-y-4">
          <h2 className="font-editorial text-2xl font-normal text-[#1a1a1a]">
            Manage Orders
          </h2>
          <div className="border border-[#ececec] overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#faf8f5] border-b border-[#ececec] text-[10px] uppercase tracking-wider text-[#666666]">
                <tr>
                  <th className="py-3 px-4">Order #</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Piece</th>
                  <th className="py-3 px-4">Total</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f0f0f0] font-light">
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td className="py-3 px-4 font-normal text-[#1a1a1a]">
                      {o.orderNumber}
                    </td>
                    <td className="py-3 px-4">
                      {o.customerName || "Guest"}
                      {o.customerEmail && (
                        <span className="block text-[10px] text-[#666666]">
                          {o.customerEmail}
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      {o.designer} — {o.title}
                    </td>
                    <td className="py-3 px-4">
                      {formatPrice(o.totalInr, "INR")}
                    </td>
                    <td className="py-3 px-4">
                      <select
                        value={o.status}
                        onChange={(e) =>
                          handleUpdateOrderStatus(o.id, e.target.value)
                        }
                        className="border border-[#dcdcdc] px-2.5 py-1 text-xs bg-white focus:outline-none focus:border-[#b5451b]"
                      >
                        <option value="In Production">In Production</option>
                        <option value="Dispatched">Dispatched</option>
                        <option value="Delivered">Delivered</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 5. CUSTOMERS TAB */}
      {activeTab === "customers" && (
        <div className="space-y-4">
          <h2 className="font-editorial text-2xl font-normal text-[#1a1a1a]">
            Customer Profiles
          </h2>
          <div className="border border-[#ececec] overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#faf8f5] border-b border-[#ececec] text-[10px] uppercase tracking-wider text-[#666666]">
                <tr>
                  <th className="py-3 px-4">Name</th>
                  <th className="py-3 px-4">Email</th>
                  <th className="py-3 px-4">Phone</th>
                  <th className="py-3 px-4">Size</th>
                  <th className="py-3 px-4">Aza Cash</th>
                  <th className="py-3 px-4">Wallet</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f0f0f0] font-light">
                {profiles.map((c) => (
                  <tr key={c.id}>
                    <td className="py-3 px-4 font-normal text-[#1a1a1a]">
                      {c.name}
                    </td>
                    <td className="py-3 px-4">{c.email}</td>
                    <td className="py-3 px-4">{c.phone}</td>
                    <td className="py-3 px-4">{c.preferredSize}</td>
                    <td className="py-3 px-4">
                      {formatPrice(c.azaCashInr, "INR")}
                    </td>
                    <td className="py-3 px-4">
                      {formatPrice(c.walletInr, "INR")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
