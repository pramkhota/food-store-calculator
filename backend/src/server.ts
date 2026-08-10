import express from 'express';
import cors from 'cors';
import { PrismaClient } from '@prisma/client';
import { loadAndDeduplicateConfig } from './core/configLoader';
import { OrderCalculator } from './core/calculator';

const app = express();
const prisma = new PrismaClient();
const calculator = new OrderCalculator();

app.use(cors());
app.use(express.json());

// GET /api/config - Return products and campaigns
app.get('/api/config', (req, res) => {
    try {
        const config = loadAndDeduplicateConfig();
        res.json(config);
    } catch (error) {
        res.status(500).json({ error: "Failed to load config" });
    }
});

// POST /api/calculate - Calculate order totals without saving to DB (Live Cart Update)
app.post('/api/calculate', (req, res) => {
    try {
        const { items, isMember } = req.body;
        const config = loadAndDeduplicateConfig();
        const receipt = calculator.calculate(items, config.campaigns, isMember, config.store_settings);
        res.json({
            subTotal: receipt.subTotal,
            discountBreakdown: receipt.discountBreakdown,
            discountTotal: receipt.discountTotal,
            vatAmount: receipt.vatAmount,
            grandTotal: receipt.grandTotal
        });
    } catch (error) {
        console.error("Calculate Error:", error);
        res.status(500).json({ error: "Calculation failed" });
    }
});

// POST /api/checkout - Process order and save to DB
app.post('/api/checkout', async (req, res) => {
    try {
        const { items, isMember } = req.body;
        // items: { productId, name, quantity, unitPrice, productTags }[]

        const config = loadAndDeduplicateConfig();
        
        // Calculate totals using Strategy Pattern
        const receipt = calculator.calculate(items, config.campaigns, isMember, config.store_settings);

        // Save Order to Database using Prisma
        const order = await prisma.order.create({
            data: {
                subTotal: receipt.subTotal,
                discountTotal: receipt.discountTotal,
                vatAmount: receipt.vatAmount,
                grandTotal: receipt.grandTotal,
                isMember: isMember,
                items: {
                    create: items.map((item: any) => ({
                        productId: item.productId,
                        productName: item.name,
                        quantity: item.quantity,
                        unitPrice: item.unitPrice,
                        totalPrice: item.unitPrice * item.quantity
                    }))
                }
            },
            include: {
                items: true // Return saved items in response
            }
        });

        res.json({
            orderId: order.id,
            subTotal: receipt.subTotal,
            discountBreakdown: receipt.discountBreakdown,
            discountTotal: receipt.discountTotal,
            vatAmount: receipt.vatAmount,
            grandTotal: receipt.grandTotal,
            savedOrder: order
        });

    } catch (error) {
        console.error("Checkout Error:", error);
        res.status(500).json({ error: "Checkout failed" });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});