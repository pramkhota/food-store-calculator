import { OrderCalculator } from '../core/calculator';
import { OrderItem, CampaignDetails, StoreSettings } from '../core/types';

describe('OrderCalculator', () => {
    let calculator: OrderCalculator;
    let campaigns: CampaignDetails[];
    let settings: StoreSettings;

    beforeEach(() => {
        calculator = new OrderCalculator();
        settings = { enable_vat: false, vat_percentage: 7 };
        campaigns = [
            {
                id: "CAMP_BUNDLE_5",
                type: "BUNDLE",
                conditions: { match_tags: ["bundle_group_A"], min_quantity: 2 },
                discount_percentage: 5,
                description: "Bundle 5% Off"
            },
            {
                id: "CAMP_MEMBER_10",
                type: "MEMBER",
                conditions: { requires_member: true },
                discount_percentage: 10,
                description: "Member 10% Off"
            }
        ];
    });

    test('1. Normal Case: Standard purchase with no discounts', () => {
        const items: OrderItem[] = [
            { productId: "P_COFFEE", quantity: 1, unitPrice: 60, productTags: ["beverage"] }
        ];
        
        const result = calculator.calculate(items, campaigns, false, settings);
        
        expect(result.subTotal).toBe(60);
        expect(result.discountTotal).toBe(0);
        expect(result.grandTotal).toBe(60);
    });

    test('2. Bundle Even Case: 2 Orange sets (exact pair) get 5% off', () => {
        const items: OrderItem[] = [
            { productId: "P_ORANGE", quantity: 2, unitPrice: 120, productTags: ["bundle_group_A"] }
        ];
        
        const result = calculator.calculate(items, campaigns, false, settings);
        
        // 240 * 0.05 = 12
        expect(result.subTotal).toBe(240);
        expect(result.discountTotal).toBe(12);
        expect(result.grandTotal).toBe(228);
    });

    test('3. Bundle Odd Case (Edge Case): 3 Orange sets get 5% off on only 2 sets', () => {
        const items: OrderItem[] = [
            { productId: "P_ORANGE", quantity: 3, unitPrice: 120, productTags: ["bundle_group_A"] }
        ];
        
        const result = calculator.calculate(items, campaigns, false, settings);
        
        // 360, discount applies to only 2 cups (240 * 0.05 = 12)
        expect(result.subTotal).toBe(360);
        expect(result.discountTotal).toBe(12);
        expect(result.grandTotal).toBe(348);
    });

    test('4. Mixed Bundle Price: 1 Orange (120) and 1 Green (50) counts as 1 pair, gets 5% off', () => {
        const items: OrderItem[] = [
            { productId: "P_ORANGE", quantity: 1, unitPrice: 120, productTags: ["bundle_group_A"] },
            { productId: "P_GREEN", quantity: 1, unitPrice: 50, productTags: ["bundle_group_A"] }
        ];
        
        const result = calculator.calculate(items, campaigns, false, settings);
        
        // subTotal = 170. Discount = 170 * 0.05 = 8.5
        expect(result.subTotal).toBe(170);
        expect(result.discountTotal).toBe(8.5);
        expect(result.grandTotal).toBe(161.5);
    });

    test('5. Member Only: Member buys a regular coffee, gets 10% off', () => {
        const items: OrderItem[] = [
            { productId: "P_COFFEE", quantity: 1, unitPrice: 60, productTags: ["beverage"] }
        ];
        
        const result = calculator.calculate(items, campaigns, true, settings);
        
        // 60 * 0.10 = 6
        expect(result.subTotal).toBe(60);
        expect(result.discountTotal).toBe(6);
        expect(result.grandTotal).toBe(54);
    });

    test('6. Combined Discount (Edge Case): 2 Orange sets + Member card', () => {
        const items: OrderItem[] = [
            { productId: "P_ORANGE", quantity: 2, unitPrice: 120, productTags: ["bundle_group_A"] }
        ];
        
        const result = calculator.calculate(items, campaigns, true, settings);
        
        // Subtotal = 240
        // Bundle Discount (5% on 240) = 12. Remaining = 228.
        // Member Discount (10% on 228) = 22.8
        // Total Discount = 12 + 22.8 = 34.8
        // Grand Total = 240 - 34.8 = 205.2
        expect(result.subTotal).toBe(240);
        expect(result.discountTotal).toBe(34.8);
        expect(result.grandTotal).toBe(205.2);
    });
});