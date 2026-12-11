"use client";
import { PageHeader } from "@/components/layout/PageHeader";
import { ShopDetailsCard } from "@/components/profile/ShopDetailsCard";
import { ProductsCard } from "@/components/profile/ProductsCard";
import { OptionsCard } from "@/components/profile/OptionsCard";
import { DefaultsCard } from "@/components/profile/DefaultsCard";
import { PasswordCard } from "@/components/profile/PasswordCard";
import { SaveStatusBar } from "@/components/profile/SaveStatusBar";

export default function ProfilePage() {
  return (
    <>
      <PageHeader eyebrow="Settings" title="Business profile" subtitle="Everything here appears on your quotation PDFs. Changes save automatically." />
      <ShopDetailsCard />
      <ProductsCard />
      <OptionsCard />
      <DefaultsCard />
      <PasswordCard />
      <SaveStatusBar />
    </>
  );
}
