import { OrderItem, CampaignDetails } from '../types';

export interface IDiscountStrategy {
    // Passes currentSubtotal to allow discounts based on the remaining balance
    applyDiscount(items: OrderItem[], campaign: CampaignDetails, currentSubtotal: number): number;
}