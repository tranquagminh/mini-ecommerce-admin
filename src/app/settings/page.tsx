"use client";

import { useState } from "react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

export default function SettingsPage() {
  const [generalSettings, setGeneralSettings] = useState({
    storeName: "ShopHub",
    storeEmail: "contact@shophub.com",
    storePhone: "+84 123 456 789",
    storeAddress: "123 Nguyen Hue, District 1, Ho Chi Minh City",
    currency: "VND",
    timezone: "Asia/Ho_Chi_Minh",
  });

  const [shippingSettings, setShippingSettings] = useState({
    freeShippingThreshold: "500000",
    defaultShippingFee: "30000",
    expressShippingFee: "50000",
  });

  const handleSaveGeneral = () => {
    toast.success("General settings saved");
  };

  const handleSaveShipping = () => {
    toast.success("Shipping settings saved");
  };

  return (
    <AdminLayout title="Settings" description="Configure your store settings">
      <div className="max-w-3xl space-y-6">
        {/* General Settings */}
        <Card>
          <CardHeader>
            <CardTitle>General Settings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="storeName">Store Name</Label>
                <Input
                  id="storeName"
                  value={generalSettings.storeName}
                  onChange={(e) =>
                    setGeneralSettings({
                      ...generalSettings,
                      storeName: e.target.value,
                    })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="storeEmail">Store Email</Label>
                <Input
                  id="storeEmail"
                  type="email"
                  value={generalSettings.storeEmail}
                  onChange={(e) =>
                    setGeneralSettings({
                      ...generalSettings,
                      storeEmail: e.target.value,
                    })
                  }
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="storePhone">Store Phone</Label>
                <Input
                  id="storePhone"
                  value={generalSettings.storePhone}
                  onChange={(e) =>
                    setGeneralSettings({
                      ...generalSettings,
                      storePhone: e.target.value,
                    })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="currency">Currency</Label>
                <select
                  id="currency"
                  value={generalSettings.currency}
                  onChange={(e) =>
                    setGeneralSettings({
                      ...generalSettings,
                      currency: e.target.value,
                    })
                  }
                  className="flex h-9 w-full rounded-md border border-gray-200 bg-white px-3 text-sm"
                >
                  <option value="VND">VND - Vietnamese Dong</option>
                  <option value="USD">USD - US Dollar</option>
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="storeAddress">Store Address</Label>
              <Textarea
                id="storeAddress"
                value={generalSettings.storeAddress}
                onChange={(e) =>
                  setGeneralSettings({
                    ...generalSettings,
                    storeAddress: e.target.value,
                  })
                }
                rows={2}
              />
            </div>

            <div className="flex justify-end">
              <Button onClick={handleSaveGeneral}>Save Changes</Button>
            </div>
          </CardContent>
        </Card>

        {/* Shipping Settings */}
        <Card>
          <CardHeader>
            <CardTitle>Shipping Settings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="freeShippingThreshold">
                  Free Shipping Threshold (VND)
                </Label>
                <Input
                  id="freeShippingThreshold"
                  type="number"
                  value={shippingSettings.freeShippingThreshold}
                  onChange={(e) =>
                    setShippingSettings({
                      ...shippingSettings,
                      freeShippingThreshold: e.target.value,
                    })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="defaultShippingFee">
                  Default Shipping Fee (VND)
                </Label>
                <Input
                  id="defaultShippingFee"
                  type="number"
                  value={shippingSettings.defaultShippingFee}
                  onChange={(e) =>
                    setShippingSettings({
                      ...shippingSettings,
                      defaultShippingFee: e.target.value,
                    })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="expressShippingFee">
                  Express Shipping Fee (VND)
                </Label>
                <Input
                  id="expressShippingFee"
                  type="number"
                  value={shippingSettings.expressShippingFee}
                  onChange={(e) =>
                    setShippingSettings({
                      ...shippingSettings,
                      expressShippingFee: e.target.value,
                    })
                  }
                />
              </div>
            </div>

            <div className="flex justify-end">
              <Button onClick={handleSaveShipping}>Save Changes</Button>
            </div>
          </CardContent>
        </Card>

        {/* API Settings */}
        <Card>
          <CardHeader>
            <CardTitle>API Configuration</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="apiUrl">API Base URL</Label>
              <Input
                id="apiUrl"
                value="http://localhost:8080/api"
                disabled
                className="bg-gray-50"
              />
              <p className="text-xs text-gray-500">
                Set via NEXT_PUBLIC_API_URL environment variable
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
