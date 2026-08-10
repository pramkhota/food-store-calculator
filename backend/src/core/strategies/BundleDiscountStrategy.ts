import { IDiscountStrategy } from './IDiscountStrategy';
import { OrderItem, CampaignDetails } from '../types';

export class BundleDiscountStrategy implements IDiscountStrategy {
    applyDiscount(items: OrderItem[], campaign: CampaignDetails, currentSubtotal: number): number {
        const { match_tags, min_quantity } = campaign.conditions;
        
        // 1. Filter items matching the campaign tags and sort by price descending
        // We sort descending to give discount on the most expensive items first, maximizing customer benefit
        let eligibleItems = items.filter(item => 
            item.productTags.some(tag => match_tags.includes(tag))
        ).sort((a, b) => b.unitPrice - a.unitPrice);

        // 2. Calculate the total quantity of eligible items
        const totalEligibleQty = eligibleItems.reduce((sum, item) => sum + item.quantity, 0);

        // 3. If quantity doesn't meet the minimum required, no discount is applied
        if (totalEligibleQty < min_quantity) return 0;

        // 4. Calculate how many items actually receive the discount (floor division)
        const applicableSets = Math.floor(totalEligibleQty / min_quantity);
        const itemsToDiscount = applicableSets * min_quantity;

        // 5. Calculate total discount value and consume items
        let discountValue = 0;
        let remainingToDiscount = itemsToDiscount;

        for (let item of eligibleItems) {
            if (remainingToDiscount <= 0) break;
            
            const qtyToConsume = Math.min(item.quantity, remainingToDiscount);
            discountValue += qtyToConsume * item.unitPrice * (campaign.discount_percentage / 100);
            remainingToDiscount -= qtyToConsume;
            
            // 6. Double Dipping Prevention: Deduct from available pool if allow_ontop is explicitly false
            if (campaign.allow_ontop === false) {
                item.quantity -= qtyToConsume;
            }
        }

        return discountValue;
    }
}