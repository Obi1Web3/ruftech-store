const pool = require('../db/pool');

async function adjustStock({ productId, quantity, type = 'adjustment', note = '', userId = null }) {
  const amount = Number(quantity);
  if (!Number.isFinite(amount) || amount === 0) throw new Error('Stock movement must have a non-zero quantity.');
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [rows] = await conn.execute('SELECT stock_quantity FROM products WHERE id=? FOR UPDATE', [productId]);
    if (!rows.length) throw new Error('Product not found.');
    const next = Number(rows[0].stock_quantity) + amount;
    if (next < 0) throw new Error('Insufficient available stock.');
    await conn.execute('UPDATE products SET stock_quantity=? WHERE id=?', [next, productId]);
    await conn.execute('INSERT INTO stock_movements(product_id,movement_type,quantity,note,created_by) VALUES(?,?,?,?,?)', [productId,type,amount,note,userId]);
    await conn.commit();
    return { productId, stockQuantity: next };
  } catch (err) { await conn.rollback(); throw err; } finally { conn.release(); }
}
module.exports = { adjustStock };
