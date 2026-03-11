"use client";
import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import Order from "../_components/Admin/FoodMenu";
import { useAuth } from "@/contexts/AuthContext";

export default function AdminOrder() {
  const router = useRouter();
  const { user, loading, isAuthenticated, isAdmin } = useAuth();

  useEffect(() => {
    if (!loading && (!isAuthenticated() || !isAdmin())) {
      router.push("/");
    }
  }, [user, loading, router, isAuthenticated, isAdmin]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p className="text-gray-500">Түр хүлээнэ үү...</p>
      </div>
    );
  }

  if (!isAuthenticated() || !isAdmin()) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p className="text-gray-500">Хандах эрхгүй байна...</p>
      </div>
    );
  }

  return (
    <>
      <div>
        <Order />
      </div>
    </>
  );
}
