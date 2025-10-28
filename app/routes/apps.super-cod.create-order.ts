// C:\Users\shish\OneDrive\Documents\KBK\data\Shopify apps\super-cod-form\app\routes\apps.super-cod.create-order.ts

import type { ActionFunctionArgs } from "@remix-run/node";
import { json } from "@remix-run/node";
import { authenticate } from "app/shopify.server" // ✅ built-in helper for session & proxy validation
import { createShopifyOrder } from "app/services/orders.server"; // ✅ your backend logic

export async function action({ request }: ActionFunctionArgs) {
  try {
    const { session } = await authenticate.public.appProxy(request);

    if (!session) {
      throw new Error("Shopify session not found or proxy signature invalid");
    }

    const formData = await request.formData();
    console.log("COD Form Submitted:", Object.fromEntries(formData));

    // ✅ Pass guaranteed Session
    return await createShopifyOrder(session, formData);
  } catch (error: any) {
    console.error("Error in /apps/super-cod/create-order:", error);
    return json(
      {
        success: false,        
        error: error.message || "Failed to create order. Please try again.",
      },
      { status: 500 }
    );
  }
}

export async function loader() {
  return json({ message: "Only POST supported" });
}