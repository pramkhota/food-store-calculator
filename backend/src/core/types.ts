export interface OrderItem {
    productId: string;
    quantity: number;
    unitPrice: number;
    productTags: string[]; // Maps from config tags at checkout
}

export interface CampaignDetails {
    id: string;
    type: 'BUNDLE' | 'MEMBER';
    allow_ontop?: boolean;
    conditions: any;
    discount_percentage: number;
    description: string;
}

export interface StoreSettings {
    enable_vat: boolean;
    vat_percentage: number;
}

export interface Receipt {
    subTotal: number;
    discountBreakdown: { name: string; amount: number }[];
    discountTotal: number;
    vatAmount: number;
    grandTotal: number;
}