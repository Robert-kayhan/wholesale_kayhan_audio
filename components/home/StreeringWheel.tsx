"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useDispatch } from "react-redux";
import { ArrowRight, Check } from "lucide-react";
import { AppDispatch } from "@/store/store";
import { getCategories, detailCategory } from "@/store/actions/admin/category";
import { CATEGORY_TYPE } from "@/app/constants";
import SteeringWheelSlider from "./SteeringWheelSlider";
import { Container } from "./HomeUI";

const selectClass =
  "h-12 w-full rounded-lg border border-kayhan-line bg-white px-4 text-[15px] text-kayhan-ink transition focus:border-kayhan-red focus:outline-none focus:ring-2 focus:ring-kayhan-red/25 disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-400";

const SteeringWheelSection = () => {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();

  const [makes, setMakes] = useState<any[]>([]);
  const [models, setModels] = useState<any[]>([]);
  const [make, setMake] = useState<any>(null);
  const [model, setModel] = useState<any>(null);
  const [loadingMakes, setLoadingMakes] = useState(true);
  const [loadingModels, setLoadingModels] = useState(false);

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
    setModels([]);
    if (!selected) return;
    setLoadingModels(true);
    try {
      const res: any = await dispatch(detailCategory({ slug: selected.slug })).unwrap();
      if (res.success) setModels(res.data.result?.car_models || []);
    } catch (error) {
      console.error("Error fetching models:", error);
    } finally {
      setLoadingModels(false);
    }
  };

  const explore = (e: React.FormEvent) => {
    e.preventDefault();
    if (make && model) router.push(`/products/${make.slug}/${model.slug}?category=steering-wheel`);
  };

  return (
    <section className="py-12 sm:py-16" aria-labelledby="steering-title">
      <Container>
        <div className="grid items-center gap-10 overflow-hidden rounded-2xl bg-white p-6 ring-1 ring-kayhan-line sm:p-10 lg:grid-cols-2">
          <div className="steering-slider overflow-hidden rounded-xl bg-kayhan-mist">
            <SteeringWheelSlider />
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-kayhan-red">Steering wheels</p>
            <h2 id="steering-title" className="mt-2 text-2xl font-bold tracking-tight text-kayhan-ink sm:text-3xl">
              Custom steering wheels
            </h2>
            <p className="mt-3 text-base leading-relaxed text-gray-600">
              Better grip and comfort with high-quality custom steering wheels, built for performance and a factory look.
            </p>
            <ul className="mt-5 space-y-2 text-sm text-kayhan-ink">
              {["Made to fit specific makes and models", "Premium materials and finish"].map((t) => (
                <li key={t} className="flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-kayhan-red/10 text-kayhan-red">
                    <Check className="h-3.5 w-3.5" aria-hidden />
                  </span>
                  {t}
                </li>
              ))}
            </ul>

            <form onSubmit={explore} className="mt-8 grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="sw-make" className="mb-1.5 block text-sm font-medium text-kayhan-ink">Make</label>
                <select id="sw-make" className={selectClass} value={make?.id ?? ""} disabled={loadingMakes} onChange={(e) => onMakeChange(e.target.value)}>
                  <option value="">{loadingMakes ? "Loading makes…" : "Choose a make"}</option>
                  {makes.map((m) => (
                    <option key={m.id} value={m.id}>{m.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="sw-model" className="mb-1.5 block text-sm font-medium text-kayhan-ink">Model</label>
                <select
                  id="sw-model"
                  className={selectClass}
                  value={model?.id ?? ""}
                  disabled={!make || loadingModels || models.length === 0}
                  onChange={(e) => setModel(models.find((m) => String(m.id) === e.target.value) ?? null)}
                >
                  <option value="">{loadingModels ? "Loading models…" : make && models.length === 0 ? "No models listed" : "Choose a model"}</option>
                  {models.map((m) => (
                    <option key={m.id} value={m.id}>{m.name}</option>
                  ))}
                </select>
              </div>
              <button
                type="submit"
                disabled={!model}
                className="flex h-12 items-center justify-center gap-2 rounded-lg bg-kayhan-ink px-6 font-semibold text-white transition hover:bg-kayhan-red disabled:cursor-not-allowed disabled:opacity-50 sm:col-span-2 sm:w-fit"
              >
                {model ? `See steering wheels for ${model.name}` : "See steering wheels"}
                <ArrowRight className="h-4 w-4" aria-hidden />
              </button>
            </form>
          </div>
        </div>
      </Container>
    </section>
  );
};

export default SteeringWheelSection;
