import { json } from "@remix-run/node";
import type { Session } from "@shopify/shopify-api";
import { RestClient } from "@shopify/shopify-api";  // ✅ add this
import shopify from "app/shopify.server";

export async function createShopifyOrder(session: Session, formData: FormData) {
  const data = Object.fromEntries(formData);
  const { product_id, variant_id, name, phone, address, product_title } =
    data as Record<string, string>;

  try {
    console.log("Creating Shopify Order for:", name);

    // ✅ Create REST client using core API
    const client = new RestClient({ session });

    const response = await client.post({
      path: "orders",
      data: {
        order: {
          line_items: [
            {
              variant_id: Number(variant_id),
              quantity: 1,
            },
          ],
          customer: {
            first_name: name,
            phone: phone,
          },
          shipping_address: {
            name: name,
            address1: address,
            phone: phone,
          },
          note: `COD Order via Super COD Form for ${product_title}`,
          financial_status: "pending",
          tags: "Super COD",
        },
      },
    });

    const order = response.body?.order || response.body;
    console.log("Order created successfully:", order?.id);

    return json({
      success: true,
      order_id: order?.id,
      name: order?.name,
      status: order?.financial_status,
    });
  } catch (error: any) {
    console.error("Error creating Shopify order:", error);
    return json(
      { success: false, error: error.message || "Unknown error" },
      { status: 500 }
    );
  }
}
