import { useState } from 'react';
import { api, money } from '../api.js';
import { Field, Table, useAction, useData } from '../ui.jsx';

export default function Billing() {
  const customers = useData('/customers');
  const products = useData('/products');
  const invoices = useData('/invoices');
  const [head, setHead] = useState({ customerId: '', type: 'retail', discount: '0' });
  const [line, setLine] = useState({ productId: '', quantity: '1' });
  const [cart, setCart] = useState([]);
  const [shown, setShown] = useState(null);
  const { run, note } = useAction();

  const add = (e) => {
    e.preventDefault();
    const p = products.data.find((x) => x.id === Number(line.productId));
    if (!p) return;
    setCart([...cart, { productId: p.id, name: p.name, price: p.price, quantity: Number(line.quantity) }]);
    setLine({ productId: '', quantity: '1' });
  };
  const create = async () => {
    const body = { customerId: Number(head.customerId), type: head.type, discount: Number(head.discount), items: cart.map(({ productId, quantity }) => ({ productId, quantity })) };
    const ok = await run(async () => setShown(await api('/invoices', { method: 'POST', body })), 'Invoice created');
    if (ok) { setCart([]); invoices.reload(); products.reload(); }
  };
  const view = (id) => run(async () => setShown(await api(`/invoices/${id}`)), '');
  const select = (id, label, value, onChange, children) => <label>{label}<select id={id} value={value} onChange={(e) => onChange(e.target.value)}>{children}</select></label>;

  return (
    <>
      <h2>Billing</h2>
      <div className="card row">
        {select('b-customer', 'Customer', head.customerId, (v) => setHead({ ...head, customerId: v }),
          <><option value="">Choose…</option>{customers.data.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</>)}
        {select('b-type', 'Invoice type', head.type, (v) => setHead({ ...head, type: v }),
          <><option value="retail">Retail (15% tax)</option><option value="wholesale">Wholesale (10% off, 15% tax)</option><option value="taxExempt">Tax exempt</option><option value="member">Member (5% off, 15% tax)</option></>)}
        <Field label="Extra discount %" id="b-discount" type="number" min="0" max="50" value={head.discount} onChange={(e) => setHead({ ...head, discount: e.target.value })} />
      </div>
      <form className="card row" onSubmit={add}>
        {select('b-product', 'Product', line.productId, (v) => setLine({ ...line, productId: v }),
          <><option value="">Choose…</option>{products.data.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.stock} in stock)</option>)}</>)}
        <Field label="Quantity" id="b-qty" type="number" min="1" value={line.quantity} onChange={(e) => setLine({ ...line, quantity: e.target.value })} required />
        <button id="b-add">Add item</button>
      </form>
      <Table empty="No items added." rows={cart.map((c, i) => ({ ...c, id: i }))} columns={[
        { title: 'Item', key: 'name' }, { title: 'Qty', key: 'quantity' }, { title: 'Amount', render: (c) => money(c.price * c.quantity) },
        { title: '', render: (c) => <button onClick={() => setCart(cart.filter((_, i) => i !== c.id))}>Remove</button> },
      ]} />
      <button id="b-create" className="primary" disabled={!cart.length || !head.customerId} onClick={create}>Create invoice</button>
      {note}
      {shown && (
        <section className="card" id="receipt">
          <h3>Invoice #{shown.id} · {shown.customer}</h3>
          <Table rows={shown.items} columns={[{ title: 'Item', key: 'name' }, { title: 'Qty', key: 'quantity' }, { title: 'Unit price', render: (i) => money(i.unit_price) }]} />
          <p>Subtotal {money(shown.subtotal)} · Discount {money(shown.discount)} · Tax {money(shown.tax)}</p>
          <p className="total" id="total">Total {money(shown.total)}</p>
          <button onClick={() => window.print()}>Print</button>
        </section>
      )}
      <h3>Past invoices</h3>
      <Table rows={invoices.data} columns={[
        { title: 'No.', key: 'id' }, { title: 'Customer', key: 'customer' }, { title: 'Type', key: 'type' },
        { title: 'Total', render: (i) => money(i.total) }, { title: '', render: (i) => <button onClick={() => view(i.id)}>View</button> },
      ]} />
    </>
  );
}
