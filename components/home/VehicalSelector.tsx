"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useDispatch } from "react-redux";
import { Car, Search } from "lucide-react";
import { AppDispatch } from "@/store/store";
import { getCategories, detailCategory } from "@/store/actions/admin/category";
import { detailCarModel } from "@/store/actions/admin/carModel";
import { CATEGORY_TYPE } from "@/app/constants";
import { Container } from "./HomeUI";

const selectClass =
  "h-12 w-full rounded-lg border border-white/10 bg-white px-4 text-[15px] text-kayhan-ink shadow-sm transition focus:outline-none focus:ring-2 focus:ring-kayhan-red/60 disabled:cursor-not-allowed disabled:bg-white/70 disabled:text-gray-400";

const VehicleSelector = () => {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();

  const [makes, setMakes] = useState<any[]>([]);
  const [models, setModels] = useState<{ value: any; label: string; slug: string }[]>([]);
  const [years, setYears] = useState<any[]>([]);

  const [make, setMake] = useState<any>(null);
  const [model, setModel] = useState<any>(null);
  const [year, setYear] = useState<string>("");

  const [loadingMakes, setLoadingMakes] = useState(true);
  const [loadingModels, setLoadingModels] = useState(false);
  const [loadingYears, setLoadingYears] = useState(false);

  useEffect(() => {
    dispatch(getCategories({ limit: 10000000, type: CATEGORY_TYPE.company }))
      .unwrap()
      .then((res: any) => setMakes(res?.data?.result || []))
      .catch((error) => console.error("Error fetching makes:", error))
      .finally(() => setLoadingMakes(false));
  }, [dispatch]);

  const onMakeChange = async (id: string) => {
    const selected = makes.find((m) => String(m.id) === id) ?? null;
    setMake(selected);
    setModel(null);
    setYear("");
    setModels([]);
    setYears([]);
    if (!selected) return;
    setLoadingModels(true);
    try {
      const res: any = await dispatch(detailCategory({ slug: selected.slug })).unwrap();
      if (res.success) {
        setModels(
          (res.data.result?.car_models ?? []).map((row: any) => ({ value: row.id, label: row.name, slug: row.slug }))
        );
      }
    } catch (error) {
      console.error("Error fetching models:", error);
    } finally {
      setLoadingModels(false);
    }
  };

  const onModelChange = async (id: string) => {
    const selected = models.find((m) => String(m.value) === id) ?? null;
    setModel(selected);
    setYear("");
    setYears([]);
    if (!selected) return;
    setLoadingYears(true);
    try {
      const res: any = await dispatch(detailCarModel({ id: selected.value })).unwrap();
      if (res.success) setYears(res.data.result || []);
    } catch (error) {
      console.error("Error fetching years:", error);
    } finally {
      setLoadingYears(false);
    }
  };

  const canSearch = !!make && !!model;
  const search = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSearch) return;
    // Year is optional: without it, show everything for the model.
    router.push(`/products/${make.slug}/${model.slug}${year ? `/${year}` : ""}`);
  };

  return (
    <section className="py-4" aria-labelledby="vehicle-title">
      <Container>
        <div
          className="relative overflow-hidden rounded-2xl bg-kayhan-ink bg-cover bg-center px-6 py-10 sm:px-10 sm:py-12"
          style={{ backgroundImage: "url('/images/Banner3.jpg')" }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-kayhan-ink via-kayhan-ink/90 to-kayhan-ink/60" aria-hidden />
          <div className="relative grid items-center gap-8 lg:grid-cols-[1fr_1.6fr]">
            <div className="text-white">
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-kayhan-silver">
                <Car className="h-4 w-4 text-kayhan-red" aria-hidden /> Shop by vehicle
              </p>
              <h2 id="vehicle-title" className="mt-2 text-2xl font-bold sm:text-3xl">
                Find parts that fit
              </h2>
              <p className="mt-2 text-sm text-kayhan-silver sm:text-base">
                Choose a make and model to see stereos, fascias and harnesses made for it.
              </p>
            </div>

            <form onSubmit={search} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_0.8fr_auto]">
              <label className="sr-only" htmlFor="vs-make">Make</label>
              <select id="vs-make" className={selectClass} value={make?.id ?? ""} disabled={loadingMakes} onChange={(e) => onMakeChange(e.target.value)}>
                <option value="">{loadingMakes ? "Loading makes…" : "Select make"}</option>
                {makes.map((m) => (
                  <option key={m.id} value={m.id}>{m.name}</option>
                ))}
              </select>

              <label className="sr-only" htmlFor="vs-model">Model</label>
              <select id="vs-model" className={selectClass} value={model?.value ?? ""} disabled={!make || loadingModels} onChange={(e) => onModelChange(e.target.value)}>
                <option value="">{loadingModels ? "Loading models…" : make && models.length === 0 ? "No models listed" : "Select model"}</option>
                {models.map((m) => (
                  <option key={m.value} value={m.value}>{m.label}</option>
                ))}
              </select>

              <label className="sr-only" htmlFor="vs-year">Year</label>
              <select id="vs-year" className={selectClass} value={year} disabled={!model || loadingYears || years.length === 0} onChange={(e) => setYear(e.target.value)}>
                <option value="">{loadingYears ? "Loading years…" : "Any year"}</option>
                {years.map((y, i) => (
                  <option key={y.id ?? i} value={y.id}>{y.name}</option>
                ))}
              </select>

              <button
                type="submit"
                disabled={!canSearch}
                className="flex h-12 items-center justify-center gap-2 rounded-lg bg-kayhan-red px-6 font-semibold text-white transition hover:bg-kayhan-red-dark disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Search className="h-4 w-4" aria-hidden /> Search
              </button>
            </form>
          </div>
        </div>
      </Container>
    </section>
  );
};

export default VehicleSelector;
