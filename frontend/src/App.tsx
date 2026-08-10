import React, { useState, useEffect } from 'react';
import { fetchConfig, checkoutOrder, calculateOrder } from './services/api';

export default function App() {
  const [products, setProducts] = useState<any[]>([]);
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [cart, setCart] = useState<any[]>([]);
  const [isMember, setIsMember] = useState(false);
  const [receipt, setReceipt] = useState<any | null>(null);
  
  // State for real-time totals calculation
  const [liveTotals, setLiveTotals] = useState<{
    subTotal: number;
    discountBreakdown: { name: string; amount: number }[];
    discountTotal: number;
    vatAmount: number;
    grandTotal: number;
  }>({ subTotal: 0, discountBreakdown: [], discountTotal: 0, vatAmount: 0, grandTotal: 0 });

  // Load config on mount
  useEffect(() => {
    fetchConfig()
      .then(data => {
        setProducts(data.products);
        setCampaigns(data.campaigns);
      })
      .catch(() => {
        alert("Failed to connect to backend API.");
      });
  }, []);

  // Recalculate totals whenever cart or member status changes
  useEffect(() => {
    if (cart.length === 0) {
      setLiveTotals({ subTotal: 0, discountBreakdown: [], discountTotal: 0, vatAmount: 0, grandTotal: 0 });
      return;
    }
    calculateOrder(cart, isMember)
      .then(data => setLiveTotals(data))
      .catch(() => console.error("Calculation failed"));
  }, [cart, isMember]);

  const addToCart = (product: any) => {
    setCart(prev => {
      const existing = prev.find(item => item.productId === product.id);
      if (existing) {
        return prev.map(item => 
          item.productId === product.id 
            ? { ...item, quantity: item.quantity + 1 } 
            : item
        );
      }
      return [...prev, { 
        productId: product.id, 
        name: product.name,
        unitPrice: product.price, 
        quantity: 1, 
        productTags: product.tags 
      }];
    });
  };

  const removeFromCart = (productId: string) => {
    setCart(prev => prev.filter(item => item.productId !== productId));
  };

  const handleCheckout = async () => {
    try {
      const result = await checkoutOrder(cart, isMember);
      setReceipt(result);
    } catch (e) {
      alert("Checkout Failed: Make sure the Backend API is running.");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex text-gray-800 font-sans">
      
      {/* Left Panel: Product Menu */}
      <div className="flex-1 p-10">
        <h1 className="text-3xl font-bold mb-8 text-gray-900 tracking-tight">Food Store POS</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map(p => {
            // Find ALL bundle campaigns this product is eligible for
            const promos = campaigns.filter(c => c.type === 'BUNDLE' && c.conditions?.match_tags?.some((t: string) => (p.tags || []).includes(t)));
            
            return (
              <div 
                key={p.id} 
                onClick={() => addToCart(p)}
                className="bg-white p-6 rounded-2xl shadow-sm hover:shadow-md cursor-pointer transition-all border border-gray-100 flex flex-col items-center justify-center h-auto min-h-[14rem] active:scale-95"
              >
                <h2 className="text-xl font-medium text-gray-700 text-center">{p.name}</h2>
                <p className="text-gray-400 mt-2 text-lg font-light">฿{p.price}</p>
                
                <div className="flex flex-col space-y-2 mt-4 w-full">
                  {promos.map(promo => promo.description ? (
                    <p key={promo.id} className="text-xs text-orange-600 bg-orange-50 px-3 py-2 rounded-xl text-center w-full leading-relaxed break-words" title={promo.description}>
                      {promo.description}
                    </p>
                  ) : null)}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Right Panel: Shopping Cart */}
      <div className="w-[400px] bg-white shadow-xl p-8 flex flex-col border-l border-gray-200 z-10">
        <h2 className="text-2xl font-bold mb-8 text-gray-900">Current Order</h2>
        
        <div className="flex-1 overflow-y-auto space-y-5 pr-2">
          {cart.map((item) => (
            <div key={item.productId} className="flex justify-between items-center border-b border-gray-100 pb-4">
              <div className="flex-1">
                <p className="font-medium text-gray-800">{item.name}</p>
                <p className="text-sm text-gray-400 mt-1">฿{item.unitPrice} x {item.quantity}</p>
              </div>
              <div className="flex items-center space-x-4">
                <p className="font-medium text-gray-900 text-lg">฿{item.unitPrice * item.quantity}</p>
                <button 
                  onClick={() => removeFromCart(item.productId)} 
                  className="text-red-400 hover:text-red-600 font-bold w-6 h-6 flex items-center justify-center rounded-full hover:bg-red-50 transition-colors"
                >
                  &times;
                </button>
              </div>
            </div>
          ))}
          {cart.length === 0 && (
            <div className="h-full flex items-center justify-center text-gray-400">
              <p>No items in cart</p>
            </div>
          )}
        </div>

        <div className="mt-8 pt-6 border-t border-gray-100">
           {/* Real-time Calculation Display */}
           <div className="space-y-3 mb-6 text-sm text-gray-600">
              <div className="flex justify-between"><p>Subtotal</p><p>฿{liveTotals.subTotal}</p></div>
              
              {/* Itemized Discounts */}
              {liveTotals.discountBreakdown.map((d, idx) => (
                <div key={idx} className="flex justify-between text-green-600">
                  <p>- {d.name}</p>
                  <p>-฿{d.amount}</p>
                </div>
              ))}

              {/* VAT Display */}
              {liveTotals.vatAmount > 0 && (
                <div className="flex justify-between text-gray-500 pt-2">
                  <p>VAT (Exclude)</p>
                  <p>+฿{liveTotals.vatAmount}</p>
                </div>
              )}

              <div className="flex justify-between font-bold text-xl pt-3 border-t border-gray-100 text-gray-900">
                <p>Total</p>
                <p>฿{liveTotals.grandTotal}</p>
              </div>
           </div>

           <label className="flex items-center space-x-3 mb-6 cursor-pointer group">
             <input 
               type="checkbox" 
               checked={isMember} 
               onChange={(e) => setIsMember(e.target.checked)}
               className="w-5 h-5 rounded border-gray-300 text-black focus:ring-black cursor-pointer"
             />
             <span className="text-base text-gray-600 group-hover:text-gray-900 transition-colors">Apply Member Card (10% Off)</span>
           </label>

           <button 
             onClick={handleCheckout}
             disabled={cart.length === 0}
             className="w-full bg-gray-900 text-white py-4 rounded-xl text-lg font-medium hover:bg-black disabled:bg-gray-200 disabled:text-gray-400 transition-colors shadow-sm"
           >
             Charge
           </button>
        </div>
      </div>
      
      {/* Receipt Modal */}
      {receipt && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 animate-in fade-in duration-200">
          <div className="bg-white p-10 rounded-3xl w-[400px] shadow-2xl">
             <div className="text-center mb-8">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-green-600 text-3xl">✓</span>
                </div>
                <h2 className="text-2xl font-bold text-gray-900">Payment Success</h2>
                <p className="text-gray-500 mt-2">Order ID: {receipt.orderId}</p>
             </div>
            
            <div className="space-y-4 mb-8 text-gray-600">
              <div className="flex justify-between"><p>Subtotal</p><p>฿{receipt.subTotal}</p></div>
              
              {/* Itemized Discounts */}
              {receipt.discountBreakdown && receipt.discountBreakdown.map((d: any, idx: number) => (
                <div key={idx} className="flex justify-between text-green-600">
                  <p>- {d.name}</p>
                  <p>-฿{d.amount}</p>
                </div>
              ))}

              {/* VAT Display */}
              {receipt.vatAmount > 0 && (
                <div className="flex justify-between text-gray-500 pt-2">
                  <p>VAT (Exclude)</p>
                  <p>+฿{receipt.vatAmount}</p>
                </div>
              )}

              <div className="flex justify-between font-bold text-2xl pt-4 border-t border-gray-100 mt-4 text-gray-900">
                <p>Total</p>
                <p>฿{receipt.grandTotal}</p>
              </div>
            </div>
            
            <button 
              onClick={() => { setCart([]); setReceipt(null); setIsMember(false); }} 
              className="w-full bg-gray-100 hover:bg-gray-200 text-gray-800 py-4 rounded-xl font-medium transition-colors"
            >
              Start New Order
            </button>
          </div>
        </div>
      )}
    </div>
  );
}