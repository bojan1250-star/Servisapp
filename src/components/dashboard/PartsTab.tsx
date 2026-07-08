import React, { useState } from 'react';
import type { Part, PurchaseOrder } from '@/types/types';

interface Props {
  parts: Part[];
  loading: boolean;
  purchaseOrders: PurchaseOrder[];
  isSuperAdmin: boolean;
  onChangeQty: (id: string, delta: number) => void;
  onDeletePart: (id: string) => void;
  onNewOrder: () => void;
}

const PartsTab: React.FC<Props> = ({ parts, loading, purchaseOrders, isSuperAdmin, onChangeQty, onDeletePart, onNewOrder }) => {
  const [showHistory, setShowHistory] = useState(false);

  return (
    <div className="space-y-6">
      {/* top action bar */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h2 className="text-base font-bold text-emerald-400">📦 Upravljanje Dijelovima</h2>
        <div className="flex gap-2">
          <button
            onClick={() => setShowHistory(h => !h)}
            className="px-3 py-1.5 bg-gray-700 hover:bg-gray-600 rounded text-xs font-semibold transition border border-gray-600"
          >
            {showHistory ? '⬆ Sakrij historiju' : '📋 Historija narudžbina'}
            {purchaseOrders.length > 0 && (
              <span className="ml-1.5 bg-indigo-600 text-white text-[10px] px-1.5 py-0.5 rounded-full">{purchaseOrders.length}</span>
            )}
          </button>
          <button
            onClick={onNewOrder}
            className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 rounded text-xs font-bold transition shadow-md"
          >
            📦 Dodaj Dio na Stanje
          </button>
        </div>
      </div>

      {/* purchase order history */}
      {showHistory && (
        <div className="bg-gray-800 border border-gray-700 rounded-xl p-4 shadow-md overflow-x-auto">
          <h3 className="text-sm font-bold text-indigo-300 mb-3">📋 Historija narudžbina od dobavljača</h3>
          {purchaseOrders.length === 0 ? (
            <p className="text-gray-500 text-sm text-center py-4">Nema narudžbina</p>
          ) : (
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-700 text-gray-500 uppercase text-[10px]">
                  <th className="p-2">Datum</th>
                  <th className="p-2">Dobavljač</th>
                  <th className="p-2">Dio</th>
                  <th className="p-2 text-right">Kom</th>
                  <th className="p-2 text-right">Faktura</th>
                  <th className="p-2 text-right">PDV</th>
                  <th className="p-2 text-right">Carina</th>
                  <th className="p-2 text-right">Cijena/kom</th>
                  <th className="p-2">Napomena</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-700/60">
                {purchaseOrders.map(o => (
                  <tr key={o.id} className="hover:bg-gray-700/30 transition">
                    <td className="p-2 whitespace-nowrap text-gray-400">{o.order_date}</td>
                    <td className="p-2 whitespace-nowrap text-gray-300">{o.supplier}</td>
                    <td className="p-2 text-gray-200">{o.part_description ?? (o.part_id ?? '—')}</td>
                    <td className="p-2 text-right font-bold text-indigo-300">{o.quantity}</td>
                    <td className="p-2 text-right text-gray-300">{Number(o.base_price).toFixed(2)} €</td>
                    <td className="p-2 text-right text-amber-400">{Number(o.vat_rate).toFixed(0)}%</td>
                    <td className="p-2 text-right text-amber-400">{Number(o.customs_amount).toFixed(2)} €</td>
                    <td className="p-2 text-right font-bold text-emerald-300">{Number(o.unit_cost).toFixed(4)} €</td>
                    <td className="p-2 text-gray-500 text-[10px]">{o.notes ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      <div className="bg-gray-800 p-5 rounded-xl border border-gray-700 overflow-x-auto shadow-md">
          <h2 className="text-lg font-semibold text-emerald-400 mb-4">📦 Magacin / Zalihe</h2>
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-700 text-gray-400 text-xs uppercase">
                <th className="p-3">ID</th>
                <th className="p-3">Dio / Modeli</th>
                <th className="p-3">Količina</th>
                <th className="p-3">Lokacija</th>
                <th className="p-3">Nabavna</th>
                <th className="p-3">Sa Ugradnjom</th>
                <th className="p-3 text-right">Akcija</th>
              </tr>
            </thead>
            <tbody className="text-sm divide-y divide-gray-700">
              {loading ? (
                <tr><td colSpan={7} className="p-4 text-center text-gray-500">Učitavanje...</td></tr>
              ) : parts.length === 0 ? (
                <tr><td colSpan={7} className="p-4 text-center text-gray-500">Magacin je prazan</td></tr>
              ) : parts.map(p => (
                <tr key={p.id} className="hover:bg-gray-700/50 transition">
                  <td className="p-3 font-mono text-xs text-emerald-400">{p.part_id}</td>
                  <td className="p-3">
                    <strong>{p.name}</strong><br />
                    <span className="text-xs text-gray-400">{p.platform_revision}</span>
                  </td>
                  <td className="p-3 font-bold">
                    <div className="flex items-center gap-2">
                      {isSuperAdmin ? (
                        <>
                          <button onClick={() => onChangeQty(p.id, -1)} className="bg-gray-700 hover:bg-gray-600 text-xs px-2 py-0.5 rounded text-red-400">-</button>
                          <span className={p.quantity <= 2 ? 'text-red-400 font-black' : ''}>{p.quantity} kom</span>
                          <button onClick={() => onChangeQty(p.id, 1)} className="bg-gray-700 hover:bg-gray-600 text-xs px-2 py-0.5 rounded text-green-400">+</button>
                        </>
                      ) : (
                        <span className={p.quantity <= 2 ? 'text-red-400 font-black' : ''}>{p.quantity} kom</span>
                      )}
                    </div>
                  </td>
                  <td className="p-3 text-gray-400">{p.shelf_location}</td>
                  <td className="p-3 text-gray-400">{Number(p.purchase_cost).toFixed(2)} €</td>
                  <td className="p-3 font-bold text-emerald-400">{Number(p.installation_price).toFixed(2)} €</td>
                  <td className="p-3 text-right">
                    {isSuperAdmin ? (
                      <button onClick={() => onDeletePart(p.id)} className="text-red-400 hover:text-red-500 text-xs">🗑️</button>
                    ) : (
                      <span className="text-gray-700 text-xs">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
    </div>
  );
};

export default PartsTab;
