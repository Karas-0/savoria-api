import { Request, Response } from 'express';
import * as orderService from '../services/orderService';
import type { OrderStatus } from '../types';

const VALID_STATUSES: OrderStatus[] = [
  'pending', 'confirmed', 'preparing', 'out_for_delivery', 'delivered', 'cancelled'
];

const PHONE_REGEX = /^\+?[0-9\s\-()]{7,20}$/;

export async function createOrder(req: Request, res: Response): Promise<void> {
  try {
    const body = req.body as {
      customer_name?: string;
      customer_phone?: string;
      delivery_address?: string;
      notes?: string;
      dish_id?: string;
      quantity?: number | string;
    };

    // Validate required fields
    const errors: string[] = [];
    if (!body.customer_name?.trim()) errors.push('Customer name is required');
    if (!body.customer_phone?.trim()) errors.push('Phone number is required');
    if (!body.delivery_address?.trim()) errors.push('Delivery address is required');
    if (!body.dish_id?.trim()) errors.push('Dish ID is required');

    if (body.customer_phone && !PHONE_REGEX.test(body.customer_phone)) {
      errors.push('Phone number format is invalid');
    }

    const quantity = Number(body.quantity);
    if (!quantity || isNaN(quantity) || quantity < 1 || !Number.isInteger(quantity)) {
      errors.push('Quantity must be a positive whole number');
    }

    if (errors.length > 0) {
      res.status(400).json({ success: false, error: errors.join(', ') });
      return;
    }

    const order = await orderService.createOrder({
      customer_name: body.customer_name!.trim(),
      customer_phone: body.customer_phone!.trim(),
      delivery_address: body.delivery_address!.trim(),
      notes: body.notes?.trim(),
      dish_id: body.dish_id!.trim(),
      quantity,
    });

    res.status(201).json({ success: true, data: order });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to create order';
    const status = message === 'Dish not found' || message.includes('unavailable') ? 400 : 500;
    res.status(status).json({ success: false, error: message });
  }
}

export async function getOrders(req: Request, res: Response): Promise<void> {
  try {
    const { status, search, page, pageSize } = req.query as Record<string, string | undefined>;

    const { orders, total } = await orderService.getAllOrders({
      status: status as OrderStatus | undefined,
      search,
      page: page ? parseInt(page) : 1,
      pageSize: pageSize ? parseInt(pageSize) : 20,
    });

    const p = page ? parseInt(page) : 1;
    const ps = pageSize ? parseInt(pageSize) : 20;

    res.json({
      success: true,
      data: orders,
      meta: {
        total,
        page: p,
        pageSize: ps,
        pageCount: Math.ceil(total / ps),
      },
    });
  } catch {
    res.status(500).json({ success: false, error: 'Failed to fetch orders' });
  }
}

export async function getOrderById(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params as { id: string };
    const order = await orderService.getOrderById(id);
    if (!order) {
      res.status(404).json({ success: false, error: 'Order not found' });
      return;
    }
    res.json({ success: true, data: order });
  } catch {
    res.status(500).json({ success: false, error: 'Failed to fetch order' });
  }
}

export async function updateOrderStatus(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params as { id: string };
    const { status } = req.body as { status: OrderStatus };

    if (!status || !VALID_STATUSES.includes(status)) {
      res.status(400).json({ success: false, error: `Status must be one of: ${VALID_STATUSES.join(', ')}` });
      return;
    }

    const order = await orderService.updateOrderStatus(id, status);
    res.json({ success: true, data: order });
  } catch {
    res.status(500).json({ success: false, error: 'Failed to update order status' });
  }
}

export async function getOrderStats(_req: Request, res: Response): Promise<void> {
  try {
    const stats = await orderService.getOrderStats();
    res.json({ success: true, data: stats });
  } catch {
    res.status(500).json({ success: false, error: 'Failed to fetch order stats' });
  }
}
