import { CampaignDetails, OrderItem, StoreSettings } from './types';
import { IDiscountStrategy } from './strategies/IDiscountStrategy';
import { BundleDiscountStrategy } from './strategies/BundleDiscountStrategy';
import { MemberDiscountStrategy } from './strategies/MemberDiscountStrategy';

export class OrderCalculator {
    private strategies: Map<string, IDiscountStrategy>;

    constructor() {
        this.strategies = new Map();
        this.strategies.set('BUNDLE', new BundleDiscountStrategy());
        this.strategies.set('MEMBER', new MemberDiscountStrategy());
    }

    public calculate(items: OrderItem[], campaigns: CampaignDetails[], isMember: boolean, settings: StoreSettings) {
        let subTotal = items.reduce((sum, item) => sum + (item.unitPrice * item.quantity), 0);
        let totalDiscount = 0;
        let currentTotal = subTotal;
        let discountBreakdown: { name: string; amount: number }[] = [];

        // Create a deep clone of items to track consumed quantities for campaigns that do not allow on-top
        let workingItems: OrderItem[] = JSON.parse(JSON.stringify(items));

        // 1. Apply Product-level discounts first (BUNDLE)
        // Sort campaigns by discount_percentage descending to give customers the best deal first!
        const bundleCampaigns = campaigns
            .filter(c => c.type === 'BUNDLE')
            .sort((a, b) => (b.discount_percentage || 0) - (a.discount_percentage || 0));
        for (const camp of bundleCampaigns) {
            const strategy = this.strategies.get(camp.type);
            if (strategy) {
                // Pass workingItems to strategy so it can consume quantities if needed
                const discount = strategy.applyDiscount(workingItems, camp, currentTotal);
                if (discount > 0) {
                    discountBreakdown.push({ name: camp.description || 'Bundle Discount', amount: discount });
                    totalDiscount += discount;
                    currentTotal -= discount;
                }
            }
        }

        // 2. Apply Global-level discounts last (MEMBER)
        if (isMember) {
            const memberCampaigns = campaigns.filter(c => c.type === 'MEMBER');
            for (const camp of memberCampaigns) {
                const strategy = this.strategies.get(camp.type);
                if (strategy) {
                    const discount = strategy.applyDiscount(items, camp, currentTotal);
                    if (discount > 0) {
                        discountBreakdown.push({ name: camp.description || 'Member Discount', amount: discount });
                        totalDiscount += discount;
                        currentTotal -= discount;
                    }
                }
            }
        }

        // 3. Calculate Exclude VAT
        let vatAmount = 0;
        if (settings.enable_vat) {
            vatAmount = currentTotal * (settings.vat_percentage / 100);
            currentTotal += vatAmount;
        }

        // Helper function for standard 2-decimal rounding
        const round = (num: number) => Math.round(num * 100) / 100;

        return {
            subTotal: round(subTotal),
            discountBreakdown: discountBreakdown.map(d => ({ ...d, amount: round(d.amount) })),
            discountTotal: round(totalDiscount),
            vatAmount: round(vatAmount),
            grandTotal: round(currentTotal)
        };
    }
}