import { supabaseAdmin } from '../config/supabase';
import type { Order, OrderItem, OrderStatus, OrderWithItems } from '../types';

interface CreateOrderInput {
  customer_name: string;
  customer_phone: string;
  delivery_address: string;
  notes?: string;
  dish_id: string;
  quantity: number;
}

export async function createOrder(input: CreateOrderInput): Promise<OrderWithItems> {
  // Fetch the dish from the database — never trust client-submitted price
  const { data: dish, error: dishError } = await supabaseAdmin
    .from('dishes')
    .select('id, name, price, is_available')
    .eq('id', input.dish_id)
    .single();

  if (dishError || !dish) {
    throw new Error('Dish not found');
  }

  if (!dish.is_available) {
    throw new Error('This dish is currently unavailable');
  }

  const unitPrice = dish.price as number;
  const subtotal = unitPrice * input.quantity;
  const totalPrice = subtotal;

  // Create the order
  const { data: order, error: orderError } = await supabaseAdmin
    .from('orders')
    .insert({
      customer_name: input.customer_name,
      customer_phone: input.customer_phone,
      delivery_address: input.delivery_address,
      notes: input.notes || null,
      status: 'pending',
      total_price: totalPrice,
    })
    .select()
    .single();

  if (orderError || !order) {
    throw new Error(orderError?.message ?? 'Failed to create order');
  }

  // Create the order item — snapshot dish name and price
  const { data: orderItem, error: itemError } = await supabaseAdmin
    .from('order_items')
    .insert({
      order_id: order.id,
      dish_id: input.dish_id,
      dish_name: dish.name as string,
      unit_price: unitPrice,
      quantity: input.quantity,
      subtotal,
    })
    .select()
    .single();

  if (itemError || !orderItem) {
    throw new Error(itemError?.message ?? 'Failed to create order item');
  }

  return {
    ...(order as Order),
    order_items: [orderItem as OrderItem],
  };
}

export async function getAllOrders(filters: {
  status?: OrderStatus;
  search?: string;
  page?: number;
  pageSize?: number;
} = {}): Promise<{ orders: OrderWithItems[]; total: number }> {
  const page = filters.page ?? 1;
  const pageSize = filters.pageSize ?? 20;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = supabaseAdmin
    .from('orders')
    .select('*, order_items(*)', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(from, to);

  if (filters.status) {
    query = query.eq('status', filters.status);
  }

  if (filters.search) {
    query = query.or(
      `customer_name.ilike.%${filters.search}%,customer_phone.ilike.%${filters.search}%`
    );
  }

  const { data, error, count } = await query;

  if (error) throw new Error(error.message);

  return {
    orders: data as OrderWithItems[],
    total: count ?? 0,
  };
}

export async function getOrderById(id: string): Promise<OrderWithItems | null> {
  const { data, error } = await supabaseAdmin
    .from('orders')
    .select('*, order_items(*)')
    .eq('id', id)
    .single();

  if (error) {
    if (error.code === 'PGRST116') return null;
    throw new Error(error.message);
  }
  return data as OrderWithItems;
}

export async function updateOrderStatus(
  id: string,
  status: OrderStatus
): Promise<Order> {
  const { data, error } = await supabaseAdmin
    .from('orders')
    .update({ status, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data as Order;
}

export async function getOrderStats(): Promise<{
  total: number;
  pending: number;
  confirmed: number;
  preparing: number;
  out_for_delivery: number;
  delivered: number;
  cancelled: number;
}> {
  const { data, error } = await supabaseAdmin
    .from('orders')
    .select('status');

  if (error) throw new Error(error.message);

  const stats = {
    total: data.length,
    pending: 0,
    confirmed: 0,
    preparing: 0,
    out_for_delivery: 0,
    delivered: 0,
    cancelled: 0,
  };

  for (const row of data) {
    const s = row.status as OrderStatus;
    if (s in stats) {
      (stats as Record<string, number>)[s]++;
    }
  }

  return stats;
}
