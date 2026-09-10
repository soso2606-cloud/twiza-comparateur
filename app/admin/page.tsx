"use client";
export const dynamic = 'force-dynamic';

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { OverviewTab } from "./components/OverviewTab";
import { BlacklistValidationTab } from "./components/BlacklistValidationTab";
import { AgencyVerificationTab } from "./components/AgencyVerificationTab";
import { SupportTab } from "./components/SupportTab";
import { AdminBookingsTab } from "./components/AdminBookingsTab";

export default function AdminDashboardPage() {
  return (
    <div className="p-6 max-w-6xl mx-auto">
      <h1 className="text-2xl font-bold text-[#1F3A2E] mb-6">Dashboard Administrateur</h1>

      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview">Vue d'ensemble</TabsTrigger>
          <TabsTrigger value="bookings">R&eacute;servations</TabsTrigger>
          <TabsTrigger value="verification">V&eacute;rification Agences</TabsTrigger>
          <TabsTrigger value="blacklist">Validation Blacklist</TabsTrigger>
          <TabsTrigger value="support">Support</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-6">
          <OverviewTab />
        </TabsContent>
        <TabsContent value="bookings" className="mt-6">
          <AdminBookingsTab />
        </TabsContent>
        <TabsContent value="verification" className="mt-6">
          <AgencyVerificationTab />
        </TabsContent>
        <TabsContent value="blacklist" className="mt-6">
          <BlacklistValidationTab />
        </TabsContent>
        <TabsContent value="support" className="mt-6">
          <SupportTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}