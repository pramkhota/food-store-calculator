import { IDiscountStrategy } from './IDiscountStrategy';
import { OrderItem, CampaignDetails } from '../types';

export class MemberDiscountStrategy implements IDiscountStrategy {
    applyDiscount(items: OrderItem[], campaign: CampaignDetails, currentSubtotal: number): number {
        // Member discount is applied to the remaining subtotal balance
        return currentSubtotal * (campaign.discount_percentage / 100);
    }
}